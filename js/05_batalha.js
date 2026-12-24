// Encantaria Royale — Núcleo da batalha: unidades, torres, Axé, bot e resultado
"use strict";
// =====================================================================
// BATALHA
// =====================================================================
const W=360,H=640,RIVER=320,BRX=[90,270];
const cv=$("cv"),ctx=cv.getContext("2d");
let G=null,raf=0,last=0,scale=1,offX=0,offY=0;
function fit(){const r=$("bv").getBoundingClientRect(),dpr=window.devicePixelRatio||1;cv.width=r.width*dpr;cv.height=r.height*dpr;scale=Math.min(r.width/W,r.height/H);offX=(r.width-W*scale)/2;offY=(r.height-H*scale)/2;ctx.setTransform(dpr*scale,0,0,dpr*scale,dpr*offX,dpr*offY)}
window.addEventListener("resize",()=>{if(G)fit()});
function toWorld(cx,cy){const r=cv.getBoundingClientRect();return[(cx-r.left-offX)/scale,(cy-r.top-offY)/scale]}
function banner(t,ms=1500){const b=$("banner");b.innerHTML=t;b.style.opacity=1;clearTimeout(banner.t);banner.t=setTimeout(()=>b.style.opacity=0,ms)}
function mkTower(side,kind,x,y,lv){const king=kind=="king",m=Math.pow(1.04,lv-1);return{side,kind,x,y,hp:(king?3600:2100)*m,max:(king?3600:2100)*m,dmg:(king?62:50)*m,hs:king?1:.8,rg:(king?7:7.5)*TILE,cd:0,r:king?24:18,tower:1,active:!king,air:0,hit:0,lv}}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
// ---------- mão ----------
let handKey="";
$("ancBtn").onclick=()=>{const P=G.p;if(P.anchor){P.anchor=null}else if(G.sel>=0){P.anchor=P.hand[G.sel];banner("⚓ "+P.anchor+"<small>fica sempre na mão</small>",1200)}else banner("<small>Selecione uma carta e toque em ⚓</small>",1200);renderHand(true)};
window.addEventListener("pointermove",e=>{const D=G&&G.drag;if(!D)return;if(Math.hypot(e.clientX-D.x,e.clientY-D.y)>8)D.moved=true;
 const r=cv.getBoundingClientRect(),inC=e.clientY<r.bottom-4&&e.clientY>r.top;
 const [wx,wy]=toWorld(e.clientX,e.clientY);D.wx=wx;D.wy=wy;D.over=inC&&D.moved;
 const f=$("fly"),ar=$("app").getBoundingClientRect();f.style.display=D.moved&&!inC?"block":"none";f.style.left=(e.clientX-ar.left)+"px";f.style.top=(e.clientY-ar.top)+"px"});
window.addEventListener("pointerup",e=>{const D=G&&G.drag;if(!D)return;G.drag=null;$("fly").style.display="none";
 if(D.over){tryDeploy(D.i,D.wx,D.wy)}});
cv.addEventListener("pointerdown",e=>{if(!G||G.over||G.sel<0||G.drag)return;const [x,y]=toWorld(e.clientX,e.clientY);tryDeploy(G.sel,x,y)});
cv.addEventListener("pointermove",e=>{if(!G||G.drag||G.sel<0)return;const [x,y]=toWorld(e.clientX,e.clientY);G.hover=[x,y]});
function zoneOK(side,x,y,c){
 if(c.t=="s")return y>4&&y<H-4&&x>0&&x<W;
 const foe=side=="p"?"e":"p",gone=L=>!G.ents.some(e=>e.tower&&e.side==foe&&e.kind=="side"&&e.x==BRX[L]);
 if(side=="p"){if(y>=RIVER+16&&y<H-8)return true;return y>RIVER-7*TILE&&y<RIVER-14&&((x<W/2&&gone(0))||(x>=W/2&&gone(1)))}
 if(y<=RIVER-16&&y>8)return true;return y<RIVER+7*TILE&&y>RIVER+14&&((x<W/2&&gone(0))||(x>=W/2&&gone(1)))
}
function spawnUnit(side,c,x,y,lv,dep=1){const m=lvMult(c,lv);G.ents.push({side,c,lv,x,y,hp:c.hp*m,max:c.hp*m,dmg:(c.dmg||0)*m,cd:.5,r:c.sz,air:!!c.air,slow:0,stun:0,t:Math.random()*6,hit:0,atk:0,dep,tgt:null})}
function spawnCard(side,c,x,y,lv){
 if(c.t=="u"){for(let k=0;k<c.ct;k++){const a=k/c.ct*Math.PI*2+.3,d=c.ct>1?(c.ct>3?16:12):0;spawnUnit(side,c,x+Math.cos(a)*d,y+Math.sin(a)*d,lv)}}
 else{const m=lvMult(c,lv);G.ents.push({side,c,lv,x,y,hp:c.hp*m,max:c.hp*m,dmg:(c.dmg||0)*m,cd:c.every?2:.5,r:15,bld:1,life:c.life,air:0,hit:0,slow:0,stun:0,t:0,atk:0,dep:1})}
 for(let i=0;i<10;i++)G.parts.push({x,y,vx:(Math.random()-.5)*80,vy:(Math.random()-.5)*80,t:.5,col:side=="p"?"#9fd3ff":"#ffb0a0",r:3})
}
function hurt(e,d){e.hp-=d;e.hit=.1;if(e.tower&&e.kind=="king")e.active=true;
 if(d>=1)G.fx.push({k:"dmg",x:e.x+(Math.random()-.5)*10,y:e.y-e.r,t:.6,txt:Math.round(d)})}
const enemiesOf=s=>G.ents.filter(e=>e.side!=s&&e.hp>0&&!(e.dep>0));
function canHit(u,e){const tg=u.c?u.c.tg:"a";if(tg=="B")return!!(e.tower||e.bld);if(e.air&&tg=="g")return false;return true}
function nearest(u,list,maxd){let b=null,bd=maxd;for(const e of list){if(!canHit(u,e))continue;const d=Math.hypot(e.x-u.x,e.y-u.y)-e.r;if(d<bd){bd=d;b=e}}return b}
function laneTarget(u){const lane=u.x<W/2?0:1,foe=u.side=="p"?"e":"p";
 return G.ents.find(e=>e.tower&&e.side==foe&&e.kind=="side"&&e.x==BRX[lane]&&e.hp>0)||G.ents.find(e=>e.tower&&e.side==foe&&e.kind=="king")}
function moveTo(u,tx,ty,dt){
 let gx=tx,gy=ty;const myS=u.y>RIVER,tS=ty>RIVER;
 if(!u.air&&myS!=tS&&Math.abs(u.y-RIVER)<200){const bx=Math.abs(u.x-BRX[0])<Math.abs(u.x-BRX[1])?BRX[0]:BRX[1];
  if(Math.abs(u.x-bx)>10){gx=bx;gy=RIVER+(myS?28:-28);if(Math.abs(u.y-RIVER)<28){gy=u.y;}}else{gx=bx;gy=RIVER+(myS?-30:30)}}
 const dx=gx-u.x,dy=gy-u.y,d=Math.hypot(dx,dy)||1;
 let sp=SPD[u.c.sp]*(u.slow>0?.55:1);if(G.envOn>0&&G.arena.fx=="rain"&&!u.air)sp*=.8;
 const st=Math.min(d,sp*dt);u.x+=dx/d*st;u.y+=dy/d*st;u.t+=dt*(sp/40);u.face=dx<0?-1:1;
}
function hitTarget(u,t,d,aoe){
 if(aoe){for(const e of enemiesOf(u.side))if(Math.hypot(e.x-t.x,e.y-t.y)<aoe+e.r&&canHit(u,e))hurt(e,d);G.fx.push({k:"ring",x:t.x,y:t.y,r:aoe,col:u.c?u.c.col:"#fff",t:.3,T:.3})}
 else{hurt(t,d);for(let i=0;i<4;i++)G.parts.push({x:t.x,y:t.y,vx:(Math.random()-.5)*90,vy:(Math.random()-.5)*90,t:.25,col:"#fff",r:2})}
 if(u.c&&u.c.burn)t.slow=Math.max(t.slow||0,1.2);
}
function update(dt){
 if(G.over)return;
 G.t+=dt;G.clock-=dt;G.shake=Math.max(0,G.shake-dt);
 if(!G.x2&&G.phase=="normal"&&G.clock<=60){G.x2=true;banner("Axé acelerado!<small>último minuto</small>",1600)}
 if(G.clock<=0){
  if(G.phase=="normal"){if(G.p.crowns!=G.e.crowns)return finish(G.p.crowns>G.e.crowns);G.phase="sudden";G.clock=60;banner("Morte súbita!<small>a primeira torre derrubada vence</small>",2200)}
  else{const pct=s=>G.ents.filter(e=>e.tower&&e.side==s).reduce((a,e)=>a+Math.max(0,e.hp)/e.max,0);const a=pct("p"),b=pct("e");return finish(a>b,"Desempate pela vida das torres",a==b)}}
 const rate=G.phase=="sudden"?1/.93:G.clock<=60?1/1.4:1/2.8;
 for(const s of["p","e"])G[s].axe=Math.min(10,G[s].axe+rate*dt);
 if(G.p.anchorCd>0)G.p.anchorCd-=dt;
 // mecânica da arena
 const A=G.arena,per={dust:60,potion:45,rain:90,fog:90}[A.fx];
 if(per){G.envT+=dt;if(G.envT>=per){G.envT=0;G.envOn=A.fx=="potion"?.1:8;banner(A.fxN+"!",1200);
   if(A.fx=="potion"){castSpell({c:{n:"Poção da Cuca",r:"Comum",c:0,t:"s",rad:2.6,col:"#3fd08a",dmg:150,fx:"slow",dur:2},side:"x",x:180,y:RIVER,lv:1})}}
  if(G.envOn>0){G.envOn-=dt;if(A.fx=="dust")for(const e of G.ents)if(!e.tower&&!e.bld&&e.dep<=0)e.x+=10*dt}}
 // projéteis de feitiço
 for(const f of G.fx)if(f.k=="spellfly"){f.t-=dt;if(f.t<=0&&!f.done){f.done=1;castSpell(f)}}
 for(const f of G.fx)if(f.k=="proj"){const t=f.tgt;f.t+=dt;const dx=t.x-f.x,dy=t.y-f.y,d=Math.hypot(dx,dy);if(d<8||t.hp<=0){if(t.hp>0||f.aoe)hitTarget(f.src,t,f.dmg,f.aoe);f.dead=1}else{f.x+=dx/d*f.spd*dt;f.y+=dy/d*f.spd*dt}}
 // entidades
 for(const u of G.ents){
  if(u.hp<=0)continue;u.hit=Math.max(0,u.hit-dt);u.atk=Math.max(0,(u.atk||0)-dt);
  if(u.dep>0){u.dep-=dt;continue}
  if(u.stun>0){u.stun-=dt;continue}if(u.slow>0)u.slow-=dt;u.cd-=dt*(u.slow>0?.65:1);
  if(u.tower){if(!u.active)continue;const t=nearest(u,enemiesOf(u.side),u.rg);if(t&&u.cd<=0){fire(u,t);u.cd=u.hs}continue}
  if(u.bld){u.life-=dt;u.hp-=u.max/u.c.life*dt;u.t+=dt;if(u.life<=0){u.hp=0;continue}
   if(u.c.spawn){if(u.cd<=0){spawnUnit(u.side,C(u.c.spawn),u.x,u.y+(u.side=="p"?-18:18),u.lv,.3);u.cd=u.c.every}continue}
   const t=nearest(u,enemiesOf(u.side),u.c.rg*TILE);if(t&&u.cd<=0){fire(u,t);u.cd=u.c.hs}continue}
  const c=u.c;const rng=c.rg*TILE*(G.envOn>0&&A.fx=="fog"&&c.rg>2?.7:1);
  if(c.heal){const hurtA=G.ents.find(e=>e.side==u.side&&!e.tower&&!e.bld&&e!=u&&e.hp<e.max&&Math.hypot(e.x-u.x,e.y-u.y)<3*TILE);
   if(hurtA&&u.cd<=0){fire(u,hurtA);u.cd=c.hs}
   const ally=G.ents.filter(e=>e.side==u.side&&!e.tower&&!e.bld&&e!=u&&e.c&&!e.c.heal&&e.dep<=0).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];
   if(ally){if(Math.hypot(ally.x-u.x,ally.y-u.y)>30)moveTo(u,ally.x,ally.y+(u.side=="p"?20:-20),dt)}else{const lt=laneTarget(u);if(lt&&Math.hypot(lt.x-u.x,lt.y-u.y)>rng+60)moveTo(u,lt.x,lt.y,dt)}continue}
  // mantém o alvo; troca se morreu ou saiu muito do alcance de perseguição
  if(u.tgt&&(u.tgt.hp<=0||Math.hypot(u.tgt.x-u.x,u.tgt.y-u.y)>9*TILE))u.tgt=null;
  if(!u.tgt||(!u.locked)){const t=nearest(u,enemiesOf(u.side),c.tg=="B"?99*TILE:5.5*TILE);if(t)u.tgt=t;else u.tgt=null}
  const t=u.tgt||laneTarget(u);if(!t)continue;
  const dist=Math.hypot(t.x-u.x,t.y-u.y)-t.r-u.r;
  if(dist<=rng){u.locked=true;if(u.cd<=0){fire(u,t);u.cd=c.hs}}
  else{u.locked=false;moveTo(u,t.x,t.y,dt)}
 }
 // separação
 // contorna obstáculos fixos (torres e construções): sem isto a unidade que nasce
 // exatamente atrás de uma torre ou construção fica empurrando-a para sempre
 function slideAround(u,o,dt){if(u.dep>0||u.stun>0||!u.c)return;const g=u.tgt&&u.tgt!=o?u.tgt:laneTarget(u);if(!g||g==o)return;
  const nx=(u.x-o.x),ny=(u.y-o.y),nd=Math.hypot(nx,ny)||.01,gx=g.x-u.x,gy=g.y-u.y;
  if((gx*nx+gy*ny)/nd>=0)return;   // o alvo não está atrás do obstáculo
  let tx=-ny/nd,ty=nx/nd,dot=gx*tx+gy*ty;if(Math.abs(dot)<1e-3)dot=(o.x<W/2?-1:1)*tx||1;
  const k=Math.sign(dot)*SPD[u.c.sp]*.9*dt;u.x+=tx*k;u.y+=ty*k}
 const mob=G.ents.filter(e=>!e.tower&&e.hp>0);
 for(let i=0;i<mob.length;i++)for(let j=i+1;j<mob.length;j++){const a=mob[i],b=mob[j];if(a.air!=b.air)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,m=(a.r+b.r)*.85;if(d<m){const p=(m-d)/2,wa=a.bld?0:b.bld?1:a.r>b.r*1.5?.2:b.r>a.r*1.5?.8:.5;a.x-=dx/d*p*2*(1-wa)*(a.bld?0:1);a.y-=dy/d*p*2*(1-wa)*(a.bld?0:1);b.x+=dx/d*p*2*wa*(b.bld?0:1);b.y+=dy/d*p*2*wa*(b.bld?0:1);if(a.bld&&!b.bld)slideAround(b,a,dt);else if(b.bld&&!a.bld)slideAround(a,b,dt)}}
 // não entra nas torres nem no rio
 for(const u of mob){if(u.bld)continue;for(const t of G.ents){if(!t.tower||t.hp<=0)continue;const dx=u.x-t.x,dy=u.y-t.y,d=Math.hypot(dx,dy)||.01,m=t.r+u.r*.8;if(d<m&&!u.air){u.x=t.x+dx/d*m;u.y=t.y+dy/d*m;slideAround(u,t,dt)}}
  if(!u.air&&Math.abs(u.y-RIVER)<14&&Math.abs(u.x-BRX[0])>20&&Math.abs(u.x-BRX[1])>20){u.y=u.y>RIVER?RIVER+14:RIVER-14}
  u.x=Math.max(8,Math.min(W-8,u.x));u.y=Math.max(10,Math.min(H-10,u.y))}
 // mortes
 for(const e of G.ents){if(e.hp>0||e.dead)continue;e.dead=1;
  for(let i=0;i<(e.tower?40:12);i++)G.parts.push({x:e.x,y:e.y,vx:(Math.random()-.5)*(e.tower?220:120),vy:(Math.random()-.5)*(e.tower?220:120)-20,t:e.tower?1:.5,col:e.tower?(Math.random()<.5?"#8a6a4a":"#555"):(e.c?e.c.col:"#888"),r:e.tower?5:3});
  if(e.tower){const s=e.side=="p"?"e":"p";G.shake=.4;G.rubble=(G.rubble||[]).concat([{x:e.x,y:e.y,k:e.kind}]);
   if(e.kind=="king"){G[s].crowns=3;return finish(s=="p")}
   G[s].crowns++;const k=G.ents.find(t=>t.tower&&t.side==e.side&&t.kind=="king");if(k)k.active=true;
   banner(s=="p"?"👑 Torre derrubada!<small>sua área de deploy cresceu</small>":"Você perdeu uma torre",1500);
   if(G.phase=="sudden")return finish(s=="p")}}
 G.ents=G.ents.filter(e=>!e.dead);
 for(const f of G.fx)if(f.k!="proj"&&f.k!="spellfly")f.t-=dt;G.fx=G.fx.filter(f=>!f.dead&&(f.k=="proj"||(f.k=="spellfly"?!f.done:f.t>0)));
 for(const p of G.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.92;p.vy*=.92;p.t-=dt}G.parts=G.parts.filter(p=>p.t>0);
 bot(dt);
}
function bot(dt){
 const E=G.e;E.think-=dt;if(E.think>0)return;E.think=.6+Math.random()*(1.4-G.ai*.15);
 const ok=E.hand.map((n,i)=>({c:C(n),i})).filter(o=>o.c.c<=E.axe);if(!ok.length)return;
 const threat=G.ents.filter(e=>e.side=="p"&&!e.tower&&!e.bld&&e.dep<=0&&e.y<RIVER+60);
 if(threat.length){
  // melhor alvo para feitiço: maior soma de Axé na área
  const sp=ok.filter(o=>o.c.t=="s"&&o.c.dmg>0);
  for(const s of sp){let best=null,bv=0;for(const t of threat){const v=threat.filter(o=>Math.hypot(o.x-t.x,o.y-t.y)<s.c.rad*TILE).reduce((a,o)=>a+o.c.c/o.c.ct,0);if(v>bv){bv=v;best=t}}if(best&&bv>=s.c.c*.9)return play("e",s.i,best.x,best.y-8)}
  const th=threat.sort((a,b)=>a.y-b.y)[0];
  const air=th.air;const cand=ok.filter(o=>o.c.t!="s"&&(!air||o.c.tg=="a"||o.c.t=="b")).sort((a,b)=>b.c.c-a.c.c);
  if(cand.length){const o=cand[0];const x=o.c.t=="b"?180+(th.x<180?-30:30):th.x+(Math.random()*30-15);return play("e",o.i,Math.max(20,Math.min(W-20,x)),Math.max(40,Math.min(RIVER-24,o.c.t=="b"?RIVER-90:th.y-60)))}
 }
 const push=E.axe>=(G.phase!="normal"||G.clock<=60?6:8+Math.random()*2);
 if(push){const u=ok.filter(o=>o.c.t=="u").sort((a,b)=>b.c.c-a.c.c);if(!u.length)return;
  // ataca a pista com a torre mais fraca do jogador
  const tw=G.ents.filter(e=>e.tower&&e.side=="p"&&e.kind=="side");let lane=Math.random()<.5?0:1;if(tw.length==1)lane=tw[0].x<W/2?0:1;else if(tw.length==2)lane=tw[0].hp<tw[1].hp?(tw[0].x<W/2?0:1):(tw[1].x<W/2?0:1);
  const tank=u[0];play("e",tank.i,BRX[lane]+(Math.random()*20-10),tank.c.tg=="B"?RIVER-30:30+Math.random()*60);
  const sup=G.e.hand.map((n,i)=>({c:C(n),i})).filter(o=>o.c.t=="u"&&o.c.c<=G.e.axe&&o.c.rg>2)[0];
  if(sup)setTimeout(()=>{if(G&&!G.over&&G.e.hand[sup.i]==sup.c.n&&G.e.axe>=sup.c.c)play("e",sup.i,BRX[lane],RIVER-80)},900)}
}
function finish(win,why="",tie=false){
 if(G.over)return;G.over=true;
 const ai=G.ai,A=ARENAS[ai];let lines=[];
 if(tie){lines.push("Empate")}
 else if(win){S.tro+=30;S.wins++;S.gold+=A.gold;lines.push(`🏆 +30 troféus`,`🪙 +${A.gold} ouro`);
  let k;if(S.wins%100==0)k="reliquia";else{const r=Math.random();let acc=0;for(const [kk,p] of DRAW[ai]){acc+=p;if(r<=acc){k=kk;break}}k=k||DRAW[ai][0][0]}
  const free=S.slots.indexOf(null);if(free>=0){S.slots[free]={k,t:Date.now()};lines.push(`🎁 ${CHESTS[k].n}`)}else lines.push("Espaços de baú cheios: sem baú desta vez")}
 else{const floor=A.min;const before=S.tro;S.tro=Math.max(floor,S.tro-A.lose);lines.push(`🏆 −${before-S.tro} troféus`)}
 const na=arenaOf(S.tro);if(na>ai)lines.push(`<span style="color:#ffd45a">Nova arena: ${ARENAS[na].n}! Cartas novas desbloqueadas.</span>`);
 save();
 setTimeout(()=>{$("rTitle").textContent=tie?"Empate":win?"Vitória!":"Derrota";$("rTitle").style.color=win?"#ffd45a":"#ff7a7a";
  $("rInfo").innerHTML=(why?`<div style="opacity:.75;font-size:13px">${why}</div>`:"")+`Você ${G.p.crowns} × ${G.e.crowns} Bot<br>`+lines.join("<br>");
  const cr=[...$("rCrowns").children];cr.forEach(s=>s.classList.remove("got"));cr.forEach((s,i)=>{if(i<G.p.crowns)setTimeout(()=>s.classList.add("got"),400+i*350)});
  $("result").classList.add("on")},900);
}
$("rOk").onclick=()=>{$("result").classList.remove("on");$("battle").classList.remove("on");$("menu").classList.add("on");cancelAnimationFrame(raf);G=null;renderPage()};

// ---------- desenho do campo ----------
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(!G)return;update(dt);render();hud();raf=requestAnimationFrame(loop)}
