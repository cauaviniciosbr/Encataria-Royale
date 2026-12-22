// Encantaria Royale — v4: zona de deploy, feedback, áudio, configurações, lobby
"use strict";
// =====================================================================
// v4 — POLIMENTO FINAL
// Camada final: só embrulha funções (mesma técnica da v3.1/v3.2), sem
// mexer nos esqueletos RIGS/RIGS2, em G.corpses ou G.corpses2.
// =====================================================================

// ---------- salvamento: campos novos com valores seguros ----------
const _fresh4=fresh;
fresh=function(){return Object.assign(_fresh4(),{name:"Encantado",sfx:true,bgm:true,unlockAll:false,v4:1})};
(function migrate(){
 if(typeof S.name!="string"||!S.name.trim())S.name="Encantado";
 S.name=S.name.slice(0,18);
 if(typeof S.sfx!="boolean")S.sfx=true;
 if(typeof S.bgm!="boolean")S.bgm=true;
 if(typeof S.fast!="boolean")S.fast=true;
 if(!Array.isArray(S.slots))S.slots=[null,null,null,null,null];
 while(S.slots.length<5)S.slots.push(null);
 // saves da v3 tinham Curupira e Lobisomem forçados no deck: mantém o modo de teste ligado para eles
 if(typeof S.unlockAll!="boolean")S.unlockAll=!!S.testeRig;
 delete S.testeRig;
 if(!Array.isArray(S.deck)||S.deck.length!=8||S.deck.some(n=>!C(n)))S.deck=[...STARTER];
 S.v4=1;save();
})();
const escH=t=>String(t).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
// cartas fora da arena saem do deck quando o modo de teste é desligado
function sanitizeDeck(){
 if(S.unlockAll)return;
 const pool=[...STARTER,...CARDS.filter(c=>unlocked(c)).sort((a,b)=>a.c-b.c).map(c=>c.n)];
 S.deck=S.deck.map(n=>unlocked(C(n))?n:null);
 for(let i=0;i<8;i++)if(!S.deck[i]){const n=pool.find(p=>!S.deck.includes(p)&&unlocked(C(p)));S.deck[i]=n}
 if(G0.anchorDeck&&!S.deck.includes(G0.anchorDeck))G0.anchorDeck=null;
 save();
}

// =====================================================================
// ÁUDIO PROCEDURAL (Web Audio API, sem arquivos)
// =====================================================================
const AU={ctx:null,sfx:null,bgm:null,noise:null,timer:0,next:0,step:0,note:3};
function auInit(){
 if(AU.ctx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
 try{AU.ctx=new AC()}catch(e){return}
 const c=AU.ctx,m=c.createGain();m.gain.value=.9;m.connect(c.destination);
 const comp=c.createDynamicsCompressor();comp.connect(m);
 AU.sfx=c.createGain();AU.sfx.gain.value=.55;AU.sfx.connect(comp);
 AU.bgm=c.createGain();AU.bgm.gain.value=0;AU.bgm.connect(comp);
 const b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.noise=b;
 if(S.bgm)bgmStart();
}
function auWake(){auInit();if(AU.ctx&&AU.ctx.state=="suspended"&&!document.hidden)AU.ctx.resume().catch(()=>{})}
document.addEventListener("pointerdown",auWake,true);
document.addEventListener("keydown",auWake,true);
document.addEventListener("visibilitychange",()=>{if(!AU.ctx)return;if(document.hidden)AU.ctx.suspend().catch(()=>{});else AU.ctx.resume().catch(()=>{})});
function tone(f,o={}){
 const c=AU.ctx;if(!c)return;const t=c.currentTime+(o.t||0),d=o.d||.25,v=o.v==null?.25:o.v;
 const os=c.createOscillator(),gn=c.createGain();os.type=o.type||"triangle";os.frequency.setValueAtTime(f,t);
 if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);
 gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(v,t+(o.a||.006));gn.gain.exponentialRampToValueAtTime(.0001,t+d);
 let node=os;if(o.lp){const f2=c.createBiquadFilter();f2.type="lowpass";f2.frequency.value=o.lp;os.connect(f2);node=f2}
 node.connect(gn).connect(o.dest||AU.sfx);os.start(t);os.stop(t+d+.05);
}
function noiseHit(o={}){
 const c=AU.ctx;if(!c)return;const t=c.currentTime+(o.t||0),d=o.d||.2;
 const s=c.createBufferSource();s.buffer=AU.noise;const f=c.createBiquadFilter();f.type=o.ft||"lowpass";f.frequency.value=o.f||1200;f.Q.value=o.q||.8;
 const gn=c.createGain();gn.gain.setValueAtTime(o.v||.3,t);gn.gain.exponentialRampToValueAtTime(.0001,t+d);
 s.connect(f).connect(gn).connect(o.dest||AU.sfx);s.start(t,Math.random()*.5);s.stop(t+d+.05);
}
const NOTE=n=>440*Math.pow(2,(n-69)/12);
function sfx(k){
 if(!S.sfx||!AU.ctx)return;
 switch(k){
  case"click":noiseHit({d:.05,v:.25,f:2400,ft:"bandpass",q:3});tone(520,{d:.07,v:.12,type:"triangle"});break;
  case"pick":tone(880,{d:.08,v:.1,type:"sine"});tone(1320,{d:.06,v:.05,t:.03,type:"sine"});break;
  case"summon":[76,79,83,88].forEach((n,i)=>tone(NOTE(n),{d:.35,v:.13,t:i*.045,type:"triangle"}));noiseHit({d:.18,v:.12,f:3000,ft:"highpass"});break;
  case"err":tone(150,{d:.2,v:.28,type:"square",to:105,lp:700});tone(110,{d:.22,v:.18,t:.09,type:"square",lp:500});break;
  case"boom":noiseHit({d:.75,v:.7,f:420});tone(90,{d:.6,v:.45,type:"sine",to:38});tone(60,{d:.8,v:.3,t:.05,type:"triangle",to:30});break;
  case"spell":noiseHit({d:.35,v:.35,f:900});tone(220,{d:.3,v:.15,type:"sawtooth",to:110,lp:900});break;
  case"up":[72,76,79,84,88].forEach((n,i)=>tone(NOTE(n),{d:.4,v:.14,t:i*.07,type:"triangle"}));tone(NOTE(96),{d:.6,v:.05,t:.36,type:"sine"});break;
  case"chest":[67,72,76].forEach((n,i)=>tone(NOTE(n),{d:.25,v:.16,t:i*.11,type:"square",lp:2400}));[72,76,79,84].forEach(n=>tone(NOTE(n),{d:.9,v:.09,t:.36,type:"triangle"}));noiseHit({d:.4,v:.15,t:.34,f:5000,ft:"highpass"});break;
  case"reveal":tone(NOTE(84),{d:.25,v:.1,type:"sine"});tone(NOTE(91),{d:.3,v:.07,t:.06,type:"sine"});break;
  case"win":[72,76,79,84].forEach((n,i)=>tone(NOTE(n),{d:.22,v:.17,t:i*.12,type:"square",lp:2600}));[79,84,88,91].forEach(n=>tone(NOTE(n),{d:1.3,v:.08,t:.5,type:"triangle"}));[0,.25,.5].forEach(t=>noiseHit({d:.08,v:.2,t:.5+t,f:4000,ft:"highpass"}));break;
  case"lose":[76,74,72,69].forEach((n,i)=>tone(NOTE(n),{d:.55,v:.14,t:i*.28,type:"triangle"}));tone(NOTE(57),{d:1.4,v:.1,t:1.1,type:"sine"});break;
  case"horn":tone(NOTE(57),{d:.5,v:.18,type:"sawtooth",lp:1100});tone(NOTE(64),{d:.7,v:.18,t:.22,type:"sawtooth",lp:1300});tone(NOTE(69),{d:.9,v:.14,t:.22,type:"triangle"});break;
 }
}
// música ambiente: pentatônica menor de Lá, dedilhado suave + baixo
const PENTA=[57,60,62,64,67,69,72,74,76];
function bgmTick(){
 const c=AU.ctx;if(!c||c.state!="running")return;
 if(AU.next<c.currentTime)AU.next=c.currentTime+.05;
 while(AU.next<c.currentTime+.8){
  const t=AU.next-c.currentTime,st=AU.step++;
  if(st%8==0)tone(NOTE([45,41,43,40][(st/8|0)%4]),{d:3.2,v:.16,t,type:"sine",a:.2,dest:AU.bgm});
  if(Math.random()<.58){AU.note=Math.max(0,Math.min(PENTA.length-1,AU.note+[-2,-1,-1,1,1,2][Math.random()*6|0]));
   tone(NOTE(PENTA[AU.note]),{d:1.4,v:.085,t,type:"triangle",a:.01,dest:AU.bgm});
   if(Math.random()<.25)tone(NOTE(PENTA[AU.note]+12),{d:.9,v:.03,t:t+.21,type:"sine",dest:AU.bgm})}
  if(st%16==12&&Math.random()<.5){const b=2400+Math.random()*900;tone(b,{d:.09,v:.025,t,type:"sine",to:b*1.3,dest:AU.bgm});tone(b*1.1,{d:.08,v:.02,t:t+.12,type:"sine",to:b*1.4,dest:AU.bgm})}
  AU.next+=.42}
}
function bgmStart(){const c=AU.ctx;if(!c)return;AU.bgm.gain.cancelScheduledValues(c.currentTime);AU.bgm.gain.setTargetAtTime(.38,c.currentTime,.6);if(!AU.timer)AU.timer=setInterval(bgmTick,200)}
function bgmStop(){const c=AU.ctx;if(!c)return;AU.bgm.gain.cancelScheduledValues(c.currentTime);AU.bgm.gain.setTargetAtTime(0,c.currentTime,.25);clearInterval(AU.timer);AU.timer=0}
// clique de madeira em botões e itens tocáveis
document.addEventListener("click",e=>{const el=e.target.closest("button,.slot:not(.emp),.balaioBtn,.trophyBar,.cc,.chip,.lockbox,.sw");if(el&&!el.disabled)sfx("click");
 if(e.target.closest("#chestOpen"))sfx("reveal")},true);

// =====================================================================
// COMBATE — zona de deploy, prévia e feedback
// =====================================================================
const goneLane=L=>!G.ents.some(e=>e.tower&&e.side=="e"&&e.kind=="side"&&e.x==BRX[L]);
function glowZone(g,x,y,w,h,alpha){
 const P=PAL5();g.save();g.globalAlpha=alpha==null?1:alpha;
 g.fillStyle=P.ok;g.fillRect(x,y,w,h);
 g.beginPath();for(let gx=Math.ceil((x+.1)/TILE)*TILE;gx<x+w;gx+=TILE){g.moveTo(gx,y);g.lineTo(gx,y+h)}
 for(let gy=Math.ceil((y+.1)/TILE)*TILE;gy<y+h;gy+=TILE){g.moveTo(x,gy);g.lineTo(x+w,gy)}
 g.strokeStyle=P.okGrid;g.lineWidth=1;g.stroke();
 g.setLineDash([9,6]);g.lineDashOffset=-G.t*26;g.strokeStyle=P.okLine;g.lineWidth=2.5;g.shadowColor=P.okGlow;g.shadowBlur=9;g.strokeRect(x+1.5,y+1.5,w-3,h-3);
 g.restore();
}
// chamada pela render() da v3 no lugar do destaque antigo (fica abaixo das unidades)
function drawDeployZone(g){
 if(!G||G.over)return;
 const sn=selName(),c=sn?C(sn):null,zf=G.zoneFlash||[0,0];
 if(c&&c.t!="s"){
  const bad=[[0,0,W,RIVER-7*TILE],[0,H-8,W,8]];
  for(const L of[0,1]){const x0=L?W/2:0;bad.push(goneLane(L)?[x0,RIVER-14,W/2,30]:[x0,RIVER-7*TILE,W/2,7*TILE+16])}
  g.fillStyle=PAL5().bad;for(const r of bad)g.fillRect(...r);g.fillStyle=stripes5(g);for(const r of bad)g.fillRect(...r);
  glowZone(g,0,RIVER+16,W,H-8-(RIVER+16));
  for(const L of[0,1])if(goneLane(L))glowZone(g,L?W/2:0,RIVER-7*TILE,W/2,7*TILE-14);
 }else if(!c){for(const L of[0,1])if(zf[L]>0&&goneLane(L))glowZone(g,L?W/2:0,RIVER-7*TILE,W/2,7*TILE-14,Math.min(1,zf[L])*(.55+.45*Math.sin(G.t*8)))}
 if(!c)return;
 const pos=G.drag?(G.drag.over?[G.drag.wx,G.drag.wy]:null):(G.hover||null);if(!pos)return;
 const [x,y]=pos,ok=zoneOK("p",x,y,c);
 if(c.t=="s"){const R=c.rad*TILE;g.save();
  g.fillStyle=ok?"rgba(150,255,205,.24)":"rgba(255,60,60,.26)";g.beginPath();g.arc(x,y,R,0,7);g.fill();
  g.lineWidth=3;g.strokeStyle=ok?"#effff6":"#ff5a5a";g.shadowColor=ok?"#2effb0":"#ff2a2a";g.shadowBlur=10;g.stroke();g.shadowBlur=0;
  g.setLineDash([5,5]);g.lineDashOffset=G.t*20;g.lineWidth=1.5;g.strokeStyle=ok?"#ffffffaa":"#ffb0b0aa";g.beginPath();g.arc(x,y,R*.6,0,7);g.stroke();g.setLineDash([]);
  g.fillStyle=ok?"#fff":"#ff5a5a";g.beginPath();g.arc(x,y,3,0,7);g.fill();g.restore();return}
 const xc=Math.max(10,Math.min(W-10,x)),n=c.ct||1,r0=c.t=="b"?15:(c.sz||10);
 g.save();
 if(c.rg>2||(c.t=="b"&&c.rg)){g.strokeStyle=ok?"#ffffffb0":"#ff9a9ab0";g.setLineDash([4,4]);g.lineDashOffset=-G.t*12;g.lineWidth=1.5;g.beginPath();g.arc(xc,y,c.rg*TILE,0,7);g.stroke();g.setLineDash([])}
 const im=spriteOf(c,"p"),hh=c.t=="b"?44:(c.sz||12)*4.6,ww=im?hh*im.width/im.height:0;
 const spots=[];for(let k=0;k<n;k++){const a=k/n*Math.PI*2+.3,d=n>1?(n>3?16:12):0;spots.push([xc+Math.cos(a)*d,y+Math.sin(a)*d])}
 for(const [px,py] of spots){g.beginPath();g.ellipse(px,py+r0*.55,r0*1.15,r0*.42,0,0,7);const P5=PAL5();g.fillStyle=ok?P5.okRing:P5.badRing;g.fill();g.lineWidth=2;g.strokeStyle=ok?P5.okStroke:P5.badStroke;g.stroke()}
 if(im){g.globalAlpha=.62;for(const [px,py] of spots)g.drawImage(im,px-ww/2,py+r0*.55-hh,ww,hh);g.globalAlpha=1}
 if(!ok){g.strokeStyle=PAL5().badStroke;g.lineWidth=4;g.shadowColor="#000";g.shadowBlur=4;g.beginPath();g.moveTo(xc-11,y-11);g.lineTo(xc+11,y+11);g.moveTo(xc+11,y-11);g.lineTo(xc-11,y+11);g.stroke()}
 g.restore();
}
// prévia também ao selecionar a carta e mover o cursor sobre a arena
cv.addEventListener("pointermove",e=>{if(!G||G.drag||G.sel===-1){if(G)G.hover=null;return}G.hover=toWorld(e.clientX,e.clientY)});
cv.addEventListener("pointerleave",()=>{if(G&&!G.drag)G.hover=null});

function v4fx(o){if(!G)return;(G.v4fx||(G.v4fx=[])).push(Object.assign({t0:performance.now()},o))}
function flagErr(el,cls="err"){if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);clearTimeout(el._et);el._et=setTimeout(()=>el.classList.remove(cls),480)}
function handEl(i){const h=$("hand");if(!h)return null;return i==="A"?h.children[0]:h.children[1+i]}
tryDeploy=function(i,x,y){
 if(!G||G.over)return;const P=G.p,n=nameAt(P,i);if(!n)return;const c=C(n);
 if(i==="A"&&P.anchorCd>0){sfx("err");flagErr(handEl("A"));banner(`<small>⚓ Âncora recarregando · ${Math.ceil(P.anchorCd)} s</small>`,900);return}
 if(P.axe<c.c){const f=c.c-P.axe;sfx("err");flagErr($("exbar"));flagErr(handEl(i));banner(`<small>Falta${f>1?"m":""} ${f<1?f.toFixed(1).replace(".",","):Math.ceil(f)} de Axé</small>`,900);return}
 if(!zoneOK("p",x,y,c)){sfx("err");v4fx({k:"bad",x,y,d:450});banner("<small>Jogue na área destacada em verde</small>",1000);return}
 x=Math.max(10,Math.min(W-10,x));play("p",i,x,y);G.sel=-1;G.hover=null;renderHand(true);sfx("summon");
};
// tocar de novo na carta selecionada tira a seleção
const _startDrag4=startDrag;
startDrag=function(e,i){if(!G||G.over)return;const prev=G.sel;_startDrag4(e,i);G._tap={d:G.drag,i,was:prev===i};sfx("pick")};
window.addEventListener("pointerup",()=>{if(!G||!G._tap)return;const T=G._tap;G._tap=null;if(T.was&&T.d&&!T.d.moved&&G.sel===T.i){G.sel=-1;G.hover=null;renderHand(true)}});
// impacto: feitiços de dano tremem a tela e soam
const _castSpell4=castSpell;
castSpell=function(F){_castSpell4(F);if(F.c.fx!="heal"&&F.side!="x"){G.shake=Math.max(G.shake,.25);sfx("spell")}};
// transições: torre caindo, Axé ×2 e Morte Súbita
const _update4=update;
update=function(dt){
 if(!G)return _update4(dt);
 const x2=G.x2,ph=G.phase,towers=G.ents.filter(e=>e.tower);
 _update4(dt);if(!G)return;
 G.zoneFlash=G.zoneFlash||[0,0];for(const L of[0,1])G.zoneFlash[L]=Math.max(0,G.zoneFlash[L]-dt);
 for(const t of towers)if(t.hp<=0||!G.ents.includes(t)){if(t._v4)continue;t._v4=1;sfx("boom");G.shake=Math.max(G.shake,.5);v4fx({k:"flash",col:"255,230,180",d:260,a:.35});
  if(t.side=="e"&&t.kind=="side")G.zoneFlash[t.x<W/2?0:1]=3}
 if(!x2&&G.x2){sfx("horn");v4fx({k:"flash",col:"255,80,220",d:700,a:.3})}
 if(ph!="sudden"&&G.phase=="sudden"){sfx("horn");G.shake=Math.max(G.shake,.3);v4fx({k:"flash",col:"255,40,40",d:900,a:.38})}
};
// camada de efeitos da v4 (anel de erro, flashes), por cima de tudo
const _render4=render;
render=function(){_render4();if(!G||!G.v4fx||!G.v4fx.length)return;
 const g=ctx,dpr=window.devicePixelRatio||1,now=performance.now();
 g.save();g.setTransform(dpr*scale,0,0,dpr*scale,dpr*offX,dpr*offY);
 for(const f of G.v4fx){const p=Math.min(1,(now-f.t0)/f.d);
  if(f.k=="bad"){g.globalAlpha=1-p;g.strokeStyle="#ff3a3a";g.lineWidth=4*(1-p)+1;g.shadowColor="#ff0000";g.shadowBlur=8;g.beginPath();g.arc(f.x,f.y,8+p*26,0,7);g.stroke();
   g.lineWidth=3;g.beginPath();g.moveTo(f.x-7,f.y-7);g.lineTo(f.x+7,f.y+7);g.moveTo(f.x+7,f.y-7);g.lineTo(f.x-7,f.y+7);g.stroke();g.shadowBlur=0}
  else if(f.k=="flash"){g.globalAlpha=1;const gr=g.createRadialGradient(W/2,H/2,40,W/2,H/2,H*.7);gr.addColorStop(0,`rgba(${f.col},0)`);gr.addColorStop(1,`rgba(${f.col},${f.a*(1-p)})`);g.fillStyle=gr;g.fillRect(0,0,W,H)}
 }
 g.restore();G.v4fx=G.v4fx.filter(f=>now-f.t0<f.d);
};
const _finish4=finish;
finish=function(win,why,tie){const was=G&&G.over;const r=_finish4(win,why,tie);if(G&&!was&&G.over)setTimeout(()=>sfx(tie?"lose":win?"win":"lose"),900);return r};

// =====================================================================
// INTERFACE
// =====================================================================
const SVG_CARDS=`<svg viewBox="0 0 48 48" aria-hidden="true"><defs>
<linearGradient id="v4w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8743e"/><stop offset="1" stop-color="#5a3818"/></linearGradient>
<linearGradient id="v4o" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".5" stop-color="#f0b832"/><stop offset="1" stop-color="#b07414"/></linearGradient>
<radialGradient id="v4v" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#7ee05a"/><stop offset="1" stop-color="#1d5a22"/></radialGradient></defs>
<g transform="rotate(-16 18 26)"><rect x="6" y="10" width="22" height="30" rx="4" fill="url(#v4w)" stroke="#2a170a" stroke-width="2"/><rect x="9" y="13" width="16" height="24" rx="2.5" fill="none" stroke="#e8c27a" stroke-width="1.5"/><path d="M17 19l3 6-3 6-3-6z" fill="#e8c27a" opacity=".8"/></g>
<g transform="rotate(10 30 26)"><rect x="18" y="8" width="23" height="31" rx="4" fill="url(#v4o)" stroke="#2a170a" stroke-width="2"/><rect x="21" y="11" width="17" height="25" rx="2.5" fill="url(#v4v)" stroke="#7a4a14" stroke-width="1.2"/>
<path d="M29.5 14c5 3 5 12 0 18-5-6-5-15 0-18z" fill="#c8f5a0" stroke="#1d5a22" stroke-width="1"/><path d="M29.5 15v16" stroke="#1d5a22" stroke-width="1"/></g>
<path d="M41 5l1.4 3.6L46 10l-3.6 1.4L41 15l-1.4-3.6L36 10l3.6-1.4z" fill="#fff6c0" stroke="#c88a10" stroke-width=".8"/></svg>`;
const SVG_GEAR=`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#f3e2bd" stroke="#120a04" stroke-width="1" d="M10.3 2h3.4l.5 2.6a7.5 7.5 0 0 1 1.9 1.1l2.5-.9 1.7 2.9-2 1.8a7.6 7.6 0 0 1 0 2.2l2 1.8-1.7 2.9-2.5-.9a7.5 7.5 0 0 1-1.9 1.1l-.5 2.6h-3.4l-.5-2.6a7.5 7.5 0 0 1-1.9-1.1l-2.5.9-1.7-2.9 2-1.8a7.6 7.6 0 0 1 0-2.2l-2-1.8 1.7-2.9 2.5.9a7.5 7.5 0 0 1 1.9-1.1z"/><circle cx="12" cy="12" r="3.2" fill="#3c2a1a" stroke="#120a04"/></svg>`;
const SVG_CHEST=`<svg viewBox="0 0 64 48" aria-hidden="true"><path d="M8 20c0-9 7-14 24-14s24 5 24 14v4H8z" fill="#2a170a"/><rect x="6" y="24" width="52" height="20" rx="3" fill="#2a170a"/><rect x="6" y="22" width="52" height="4" fill="#e8c99a" opacity=".55"/><rect x="28" y="20" width="8" height="10" rx="2" fill="#e8c99a" opacity=".7"/><path d="M14 8v36M50 8v36" stroke="#e8c99a" stroke-width="2" opacity=".35"/></svg>`;
(function chrome(){
 document.title="Encantaria Royale";
 const ni=document.querySelector('#nav button[data-p="pgCards"] .ni');if(ni)ni.innerHTML=SVG_CARDS;
 const gb=document.createElement("button");gb.className="gear";gb.id="gearBtn";gb.title="Configurações";gb.setAttribute("aria-label","Configurações");gb.innerHTML=SVG_GEAR;gb.onclick=openSettings;$("top").appendChild(gb);
 $("app").insertAdjacentHTML("beforeend",`<div class="modal" id="mSet"><div class="mbox tall" id="mSetBox"></div></div><div class="modal" id="mRoad"><div class="mbox tall" id="mRoadBox"></div></div>`);
 for(const id of["mSet","mRoad","mCard","mChest"])$(id).addEventListener("click",e=>{if(e.target.id==id){if(id=="mCard"&&labRaf)cancelAnimationFrame(labRaf);$(id).classList.remove("on")}});
})();

// ---------- configurações ----------
function openSettings(){
 const row=(id,t,s,on)=>`<div class="setRow"><div>${t}<small>${s}</small></div><div class="sw ${on?"on":""}" id="${id}" role="switch" aria-checked="${on}"></div></div>`;
 $("mSetBox").innerHTML=`<h3>Configurações</h3>
 <div class="setRow"><div>Nome</div><input type="text" id="setName" maxlength="18" value="${escH(S.name)}" autocomplete="off" spellcheck="false"></div>
 ${row("swSfx","Efeitos sonoros","toques, invocações, torres",S.sfx)}
 ${row("swBgm","Música ambiente","melodia suave da mata",S.bgm)}
 ${row("swFast","Modo teste dos baús","tempos ÷ 360 (3 h = 30 s)",S.fast)}
 ${row("swAll","Desbloquear todas as cartas","para testar; desligado segue a progressão por arena",S.unlockAll)}
 <div class="setRow"><div>Laboratório de animações<small>os 13 esqueletos 2D, de frente e de costas</small></div><button class="btn g" id="setLab">Abrir</button></div>
 <div class="setRow" style="border:none"><div>Apagar todo o progresso<small>troféus, cartas, baús e ouro</small></div><button class="btn r" id="setReset">Apagar</button></div>
 <div class="mrow"><button class="btn" id="setX">Fechar</button></div>`;
 $("mSet").classList.add("on");
 const nm=$("setName");nm.oninput=()=>{const v=nm.value.replace(/[<>]/g,"").slice(0,18);S.name=v.trim()||"Encantado";save();if(navPage=="pgBattle")renderWho()};
 nm.onblur=()=>{nm.value=S.name};
 const tog=(id,fn)=>$(id).onclick=()=>{const el=$(id),v=!el.classList.contains("on");el.classList.toggle("on",v);el.setAttribute("aria-checked",v);fn(v);save()};
 tog("swSfx",v=>{S.sfx=v;if(v)sfx("pick")});
 tog("swBgm",v=>{S.bgm=v;auWake();if(v)bgmStart();else bgmStop()});
 tog("swFast",v=>{S.fast=v;if(navPage=="pgBattle")renderSlots()});
 tog("swAll",v=>{S.unlockAll=v;sanitizeDeck();for(const k in cardCache)delete cardCache[k];renderPage()});
 $("setLab").onclick=()=>{$("mSet").classList.remove("on");openLab()};
 const rb=$("setReset");rb.onclick=()=>{if(!rb.dataset.c){rb.dataset.c=1;rb.textContent="Tocar de novo";sfx("err");setTimeout(()=>{if(rb.isConnected){delete rb.dataset.c;rb.textContent="Apagar"}},3000);return}
  const keep={sfx:S.sfx,bgm:S.bgm};S=Object.assign(fresh(),keep);G0.anchorDeck=null;save();$("mSet").classList.remove("on");toast("Progresso apagado");renderPage()};
 $("setX").onclick=()=>$("mSet").classList.remove("on");
}

// ---------- lobby ----------
function renderWho(){const w=document.querySelector("#pgBattle .who");if(w)w.innerHTML=`<b>${escH(S.name)}</b> · ${S.wins} vitória${S.wins==1?"":"s"}`}
function pajeBadge(){if(S.pajeDay!=today())return`<div class="bdg g" title="Balaio disponível">!</div>`;if(S.paje<10&&S.gold>=PAJE_GOLD[S.paje])return`<div class="bdg y" title="Pajé pode evoluir">▲</div>`;return""}
function towerMinis(ai){const set=TOWERSET[ai],side=set[0],king=set[1];
 const t=(src,cls,x,y)=>`<img class="tw ${cls}" src="img/${src}.webp" style="left:${x}%;top:${y}%" alt="">`;
 return t(king,"k",50,25)+t(side+"_f","s",25,34)+t(side+"_f","s",75,34)+t(side+"_b","s",25,77)+t(side+"_b","s",75,77)+t(king,"k",50,86)}
renderLobby=function(){
 const ai=arenaOf(S.tro),A=ARENAS[ai],nx=ARENAS[ai+1];
 $("pgBattle").innerHTML=`
 <div class="parch">
  <div class="who"></div>
  <div class="balaioBtn" id="goPaje">${pajeBadge()}<img src="img/i_balaio.webp" alt=""><span>NV. ${S.paje}</span></div>
  <div class="arenaFrame"><img src="img/arena_${ai+1}.webp" alt="">${towerMinis(ai)}<div class="plaque">ARENA ${ai+1}</div></div>
  <div class="arName">${A.n}${A.fx?" · "+A.fxN:""}</div>
  <div class="trophyBar" id="goRoad" role="button" aria-label="Caminho de Troféus"><div style="width:${nx?Math.min(100,(S.tro-A.min)/(nx.min-A.min)*100):100}%"></div><span>🏆 ${S.tro}${nx?" / "+nx.min+" · Arena "+(ai+2):" · arena máxima"}</span><i class="tba">▸</i></div>
  <button class="bigBtn" id="goBattle">BATALHAR</button>
 </div>
 <div class="shelf"><div class="slots" id="slots"></div></div>`;
 renderWho();
 $("goBattle").onclick=startBattle;
 $("goPaje").onclick=()=>document.querySelector('#nav button[data-p="pgPaje"]').click();
 $("goRoad").onclick=openRoad;
 renderSlots();
};
renderSlots=function(){
 const el=$("slots");if(!el)return;el.innerHTML="";
 S.slots.forEach((s,i)=>{const d=document.createElement("div");
  if(!s){d.className="slot emp";d.innerHTML=SVG_CHEST+"<div class='empty'>VAZIO</div>"}
  else{d.className="slot";const left=s.t+chestMs(s.k)-Date.now();if(left<=0)d.classList.add("ready");
   d.innerHTML=`<div class="cn">${CHESTS[s.k].n.toUpperCase()}</div><img src="img/${CHESTIMG[s.k]}.webp" alt=""><div class="tm">${left<=0?"PRONTO!":fmt(left)}</div>`;
   d.onclick=()=>chestModal(i)}
  el.appendChild(d)});
};
// ---------- Caminho de Troféus ----------
function openRoad(){
 const ai=arenaOf(S.tro);
 $("mRoadBox").innerHTML=`<h3>Caminho de Troféus</h3><div style="text-align:center;font-weight:800;font-size:13px">🏆 ${S.tro} troféus</div>`+ARENAS.map((A,i)=>{
  const nx=ARENAS[i+1],done=nx&&S.tro>=nx.min,cur=i==ai,lock=i>ai;
  const st=done?`<span class="st ok">Concluída</span>`:cur?`<span class="st now">Atual</span>`:`<span class="st lk">🏆 ${A.min}</span>`;
  const cards=CARDS.filter(c=>c.a==i+1).map(c=>`<span class="chip ${lock&&!S.unlockAll?"lk":""}"><img src="img/card_${sl(c.n)}.webp" alt="">${c.n}</span>`).join("");
  return`<div class="road ${cur?"cur":""}" id="road${i}"><div class="rh"><img src="img/arena_${i+1}.webp" alt=""><div><b>Arena ${i+1}</b><small>${A.n}</small></div>${st}</div>
  <div class="ri">🪙 ${A.gold} ouro por vitória · ${A.fx?"Clima: "+A.fxN:"Sem clima especial"}${lock?` · faltam ${A.min-S.tro} troféus`:""}<div class="chips">${cards}</div></div></div>`}).join("")+
 `<div class="mrow"><button class="btn" id="roadX">Fechar</button></div>`;
 $("mRoad").classList.add("on");$("roadX").onclick=()=>$("mRoad").classList.remove("on");
 const c=$("road"+ai);if(c)c.scrollIntoView({block:"center"});
}
// ---------- sons de evolução, Balaio e baús ----------
const _cardModal4=cardModal;
cardModal=function(c,inDeck){_cardModal4(c,inDeck);const b=$("mUp");if(b){const f=b.onclick;b.onclick=()=>{f();sfx("up");topbar()}}};
const _renderPaje4=renderPaje;
renderPaje=function(){_renderPaje4();
 const cl=$("pjClaim");if(cl&&!cl.disabled){const f=cl.onclick;cl.onclick=()=>{f();sfx("up")}}
 const up=$("pjUp");if(up&&!up.disabled){const f=up.onclick;up.onclick=()=>{f();sfx("up");toast(`Pajé subiu para o nível ${S.paje}!`)}}};
const _openChest4=openChest;
openChest=function(i){sfx("chest");return _openChest4(i)};

// ---------- laboratório: os 13 personagens com esqueleto ----------
const LABCHARS=["Curupira","Lobisomem",...Object.keys(RIGS2)];
openLab=function(){
 let cur=LABCHARS[0];
 $("mCardBox").innerHTML=`<h3>Laboratório de Animações</h3><div style="font-size:12px">De frente (como o bot vê) e de costas (como você vê)</div>
 <div class="labChips" id="labChips">${LABCHARS.map(n=>`<button class="btn ${n==cur?"on":""}" data-n="${n}">${n}</button>`).join("")}</div>
 <canvas id="labc" width="640" height="300" style="width:100%;background:#4f7f3c;border-radius:8px;border:3px solid #2a170a"></canvas>
 <div class="mrow">${[["idle","Parado"],["walk","Andar"],["atk","Atacar"],["hit","Dano"],["die","Morrer"]].map(([k,l])=>`<button class="btn ${k=="atk"?"y":k=="die"?"r":"g"}" data-m="${k}">${l}</button>`).join("")}</div>
 <div class="mrow"><button class="btn" id="labX">Fechar</button></div>`;
 $("mCard").classList.add("on");labState={mode:"walk",t0:performance.now()};
 $("mCardBox").querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{labState={mode:b.dataset.m,t0:performance.now()}});
 $("labChips").querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{cur=b.dataset.n;$("labChips").querySelectorAll("[data-n]").forEach(x=>x.classList.toggle("on",x==b))});
 $("labX").onclick=()=>{cancelAnimationFrame(labRaf);labRaf=0;$("mCard").classList.remove("on")};
 const g=$("labc").getContext("2d");cancelAnimationFrame(labRaf);
 const fr=now=>{if(!$("labc")){labRaf=0;return}const s=(now-labState.t0)/1000,m=labState.mode;
  g.setTransform(1,0,0,1,0,0);g.fillStyle="#4f7f3c";g.fillRect(0,0,640,300);
  let st;if(m=="atk")st={mode:"atk",t:s,k:Math.min(1,(s%1.1)/.75)};else if(m=="hit")st={mode:"hit",t:s%.6};else if(m=="die")st={mode:"die",t:Math.min(s%2.2,1.6)};else if(m=="walk")st={mode:"walk",t:s,ph:s*9};else st={mode:"idle",t:s};
  const base=g.getTransform(),r2=!!RIGS2[cur];
  [0,1].forEach(b=>{const x=b?460:180;g.fillStyle="#0005";g.beginPath();g.ellipse(x,272,60,12,0,0,7);g.fill();
   if(r2)drawRig2(g,cur,!!b,st,x,272,RIGS2[cur].f.kind=="quad"||RIGS2[cur].f.kind=="quadstatic"?190:225,{base});else drawRig(g,cur,!!b,st,x,272,225,{base});
   g.setTransform(1,0,0,1,0,0);g.font="bold 13px Nunito,sans-serif";g.fillStyle="#fff";g.textAlign="center";g.fillText(b?"costas":"frente",x,294)});
  labRaf=requestAnimationFrame(fr)};
 labRaf=requestAnimationFrame(fr);
};
