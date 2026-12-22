// Encantaria Royale — Esqueleto 2D do Curupira e do Lobisomem (+ laboratório)
"use strict";
// =====================================================================
// ESQUELETO 2D (cut-out) — Curupira e Lobisomem
// Cada peça: imagem, pivô (px na própria imagem), pai, ponto de encaixe
// no pai (px na imagem do pai), z (ordem), giro de repouso.
// =====================================================================
const RIGSZ={
"cur_f_head": [
76,
93
],
"cur_f_flame": [
97,
102
],
"cur_f_torso": [
71,
130
],
"cur_f_armA": {
"w": 45,
"cut": 53.2,
"lo_y": 46.0,
"cx": 15.6,
"top": 32.2,
"bot": 133.6
},
"cur_f_armB": {
"w": 63,
"cut": 52.0,
"lo_y": 44.8,
"cx": 21.2,
"top": 10.8,
"bot": 130.0
},
"cur_f_legA": {
"w": 46,
"cut": 65.2,
"lo_y": 56.8,
"cx": 22.4,
"top": 29.2,
"bot": 145.6
},
"cur_f_legB": {
"w": 56,
"cut": 60.4,
"lo_y": 52.4,
"cx": 21.2,
"top": 17.2,
"bot": 134.8
},
"cur_b_head": [
87,
93
],
"cur_b_flame": [
98,
115
],
"cur_b_torso": [
74,
133
],
"cur_b_armA": {
"w": 45,
"cut": 53.2,
"lo_y": 46.0,
"cx": 15.6,
"top": 32.2,
"bot": 133.6
},
"cur_b_armB": {
"w": 64,
"cut": 52.0,
"lo_y": 44.8,
"cx": 22.0,
"top": 11.2,
"bot": 130.0
},
"cur_b_legA": {
"w": 44,
"cut": 66.4,
"lo_y": 58.0,
"cx": 19.4,
"top": 26.2,
"bot": 148.0
},
"cur_b_legB": {
"w": 52,
"cut": 56.0,
"lo_y": 48.0,
"cx": 20.8,
"top": 18.2,
"bot": 124.8
},
"lob_f_head": [
92,
90
],
"lob_f_torso": [
140,
138
],
"lob_f_tailA": [
96,
58
],
"lob_f_tailB": [
87,
58
],
"lob_f_earA": [
27,
41
],
"lob_f_earB": [
27,
41
],
"lob_f_jaw": [
56,
44
],
"lob_f_upA": [
41,
69
],
"lob_f_upB": [
40,
68
],
"lob_f_foreA": [
41,
95
],
"lob_f_foreB": [
57,
94
],
"lob_f_legA": {
"w": 62,
"cut": 67.2,
"lo_y": 54.8,
"cx": 26.4,
"top": 41.2,
"bot": 134.4
},
"lob_f_legB": {
"w": 66,
"cut": 65.6,
"lo_y": 52.8,
"cx": 35.6,
"top": 21.2,
"bot": 131.2
},
"lob_b_head": [
93,
96
],
"lob_b_torso": [
142,
136
],
"lob_b_tailA": [
96,
59
],
"lob_b_tailB": [
87,
58
],
"lob_b_earA": [
27,
41
],
"lob_b_earB": [
27,
41
],
"lob_b_jaw": [
59,
42
],
"lob_b_upA": [
42,
69
],
"lob_b_upB": [
41,
68
],
"lob_b_foreA": [
41,
95
],
"lob_b_foreB": [
40,
96
],
"lob_b_legA": {
"w": 63,
"cut": 64.8,
"lo_y": 52.0,
"cx": 27.2,
"top": 43.0,
"bot": 130.0
},
"lob_b_legB": {
"w": 63,
"cut": 64.8,
"lo_y": 52.0,
"cx": 35.8,
"top": 20.2,
"bot": 130.0
}
};
function limb(pre,name,base){ // gera as duas metades de um membro cortado
 const m=RIGSZ[pre+name];
 return [
  {id:name+"1",img:pre+name+"_1",piv:[m.top,8],...base},
  {id:name+"2",img:pre+name+"_2",piv:[m.cx,m.cut-m.lo_y],par:name+"1",at:[m.cx,m.cut],z:base.z+.1}
 ];
}
function rigCur(v){const p="cur_"+v+"_",back=v=="b";return{
 name:"Curupira",h:330,hip:132,parts:[
  {id:"torso",img:p+"torso",piv:[36,84],z:5},
  ...limb(p,"legA",{par:"torso",at:[25,86],z:back?4:3}),
  ...limb(p,"legB",{par:"torso",at:[47,86],z:back?4:3}),
  ...limb(p,"armA",{par:"torso",at:[11,31],z:back?2:6}),
  ...limb(p,"armB",{par:"torso",at:[61,31],z:back?2:6}),
  {id:"head",img:p+"head",piv:[v=="f"?40:43,86],par:"torso",at:[36,10],z:7},
  {id:"flame",img:p+"flame",piv:[v=="f"?56:50,back?100:92],par:"head",at:[v=="f"?40:43,back?52:46],z:back?8:6.5},
 ]}}
function rigLob(v){const p="lob_"+v+"_",back=v=="b";return{
 name:"Lobisomem",h:300,hip:114,parts:[
  {id:"torso",img:p+"torso",piv:[70,126],z:5},
  {id:"tail",img:p+(back?"tailB":"tailA"),piv:back?[6,30]:[90,30],par:"torso",at:back?[80,124]:[60,124],z:back?9:1},
  ...limb(p,"legA",{par:"torso",at:[50,126],z:back?3:4}),
  ...limb(p,"legB",{par:"torso",at:[90,126],z:back?3:4}),
  {id:"upA",img:p+"upA",piv:[22,10],par:"torso",at:[18,48],z:back?2:6},
  {id:"foreA",img:p+"foreA",piv:[24,8],par:"upA",at:[20,60],z:back?2.1:6.1},
  {id:"upB",img:p+"upB",piv:[19,10],par:"torso",at:[122,48],z:back?2:6},
  {id:"foreB",img:p+"foreB",piv:[back?18:17,8],par:"upB",at:[20,60],z:back?2.1:6.1},
  {id:"earA",img:p+"earA",piv:[16,38],par:"head",at:[22,14],z:back?7.5:6.8},
  {id:"earB",img:p+"earB",piv:[12,38],par:"head",at:[70,14],z:back?7.5:6.8},
  {id:"head",img:p+"head",piv:[46,back?86:80],par:"torso",at:[70,18],z:7},
 ]}}
const RIGS={"Curupira":{f:rigCur("f"),b:rigCur("b")},"Lobisomem":{f:rigLob("f"),b:rigLob("b")}};
const RIGIMG={};
function preloadRigs(){const ks=new Set();for(const n in RIGS)for(const v of["f","b"])for(const p of RIGS[n][v].parts)ks.add(p.img);
 return Promise.all([...ks].map(k=>new Promise(r=>{const i=new Image();i.onload=()=>{RIGIMG[k]=i;r()};i.onerror=r;i.src="img/rig/"+k+".webp"})))}

// ---------- poses ----------
const D=Math.PI/180,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
// st: {mode:'idle'|'walk'|'atk'|'hit'|'die', t (s no estado), ph (fase do passo), k (0..1 do golpe)}
function pose(name,st,back){
 const P={},R=(id,a)=>P[id]=Object.assign(P[id]||{},{r:(P[id]&&P[id].r||0)+a*D}),T=(id,x,y)=>P[id]=Object.assign(P[id]||{},{x,y}),S=(id,sx,sy)=>P[id]=Object.assign(P[id]||{},{sx,sy});
 const lob=name=="Lobisomem",sgn=back?-1:1;
 const tt=st.t||0;
 // respiração
 const br=Math.sin(tt*3);
 T("torso",0,br*1.2);R("head",br*1.5);R("armA1",3+br*2);R("armB1",-3-br*2);R("upA",8+br*2);R("upB",-8-br*2);R("foreA",-6);R("foreB",6);
 R("flame",Math.sin(tt*9)*2.5);S("flame",1+Math.sin(tt*11)*.03,1+Math.sin(tt*7)*.05);
 R("tail",Math.sin(tt*2.5)*8);R("earA",Math.sin(tt*1.7)*4);R("earB",-Math.sin(tt*1.9)*4);
 if(lob){R("legA1",6);R("legA2",-6);R("legB1",-6);R("legB2",6)}
 if(st.mode=="walk"){
  const ph=st.ph,s=Math.sin(ph),c=Math.cos(ph);
  const sw=lob?12:20,kn=lob?16:34;
  // pernas: a que avança dobra o joelho e sobe
  R("legA1",s*sw);R("legA2",-Math.max(0,c)*kn*(lob?-1:1));T("legA1",0,-Math.max(0,c)*6);
  R("legB1",-s*sw);R("legB2",-Math.max(0,-c)*kn*(lob?-1:1));T("legB1",0,-Math.max(0,-c)*6);
  // tronco sobe e desce duas vezes por ciclo, gira levemente
  T("torso",0,-Math.abs(c)*5+3);R("torso",s*3);R("head",-s*3);
  // braços balançam ao contrário das pernas
  R("armA1",-s*24);R("armA2",-12-Math.max(0,-s)*18);R("armB1",-s*24);R("armB2",12+Math.max(0,s)*18);
  R("upA",-s*22);R("foreA",-14-Math.max(0,s)*20);R("upB",-s*22);R("foreB",14+Math.max(0,-s)*20);
  R("tail",s*16);R("flame",-s*3);S("flame",1,1+Math.abs(c)*.04);
 }
 if(st.mode=="atk"){
  const k=st.k;const wind=cl(k/.38),hit=cl((k-.38)/.18),rec=cl((k-.56)/.44);
  const a=ease(wind)*(1-ease(rec)),b=hit*(1-ease(rec));
  if(!lob){ // Curupira: ergue o braço B e desce num golpe, corpo acompanha
   R("armB1",-150*a+165*b);R("armB2",-30*a+10*b);R("armA1",25*a-20*b);
   R("torso",-8*a+14*b);T("torso",0,-6*a+4*b);R("head",-6*a+8*b);
   R("legA1",-8*a+6*b);R("legB1",10*a-6*b);R("flame",-5*a+6*b);S("flame",1+.08*b,1+.12*b);
  }else{ // Lobisomem: arma as duas garras, abre o peito e corta em X; cabeça avança
   R("upA",70*a-110*b);R("foreA",40*a-30*b);R("upB",-70*a+110*b);R("foreB",-40*a+30*b);
   T("torso",0,6*a-8*b);R("head",-6*a);S("head",1-.05*a+.12*b,1-.05*a+.12*b);T("head",0,-4*a+8*b);
   R("earA",-20*a);R("earB",20*a);R("tail",30*a-20*b);R("legA1",-6*a);R("legB1",6*a);
  }
 }
 if(st.mode=="hit"){const h=Math.sin(cl(st.t/.25)*Math.PI);R("torso",-10*h*sgn);T("torso",0,4*h);R("head",-14*h);R("armA1",20*h);R("armB1",-20*h);R("upA",25*h);R("upB",-25*h)}
 if(st.mode=="die"){const d=ease(cl(st.t/.7));
  R("torso",-80*d);T("torso",-10*d,40*d);R("head",-30*d);R("legA1",40*d);R("legB1",10*d);R("legA2",-30*d);R("armA1",60*d);R("armB1",-70*d);R("upA",70*d);R("upB",-60*d);R("tail",-40*d);S("flame",1-d,1-d)}
 return P;
}
// ---------- desenho ----------
function drawRig(g,name,back,st,x,y,height,opt={}){
 const rig=RIGS[name][back?"b":"f"],P=pose(name,st,back),byId={};
 for(const p of rig.parts)byId[p.id]=p;
 const sc=height/rig.h;
 // matriz de cada peça
 const M={};
 const mat=p=>{if(M[p.id])return M[p.id];const q=P[p.id]||{};let m;
  if(!p.par){m=new DOMMatrix().translate(x,y).scale(opt.flip?-sc:sc,sc).translate(q.x||0,-rig.hip+(q.y||0))}
  else{const pp=byId[p.par];m=mat(pp).translate(-pp.piv[0],-pp.piv[1]).translate(p.at[0]+(q.x||0),p.at[1]+(q.y||0))}
  m=m.rotate((q.r||0)/D).scale(q.sx||1,q.sy||1);return M[p.id]=m};
 const order=[...rig.parts].sort((a,b)=>a.z-b.z);
 g.save();
 if(opt.filter)g.filter=opt.filter;if(opt.alpha!=null)g.globalAlpha=opt.alpha;
 for(const p of order){const im=RIGIMG[p.img];if(!im)continue;const m=mat(p);g.setTransform(opt.base.multiply(m));g.drawImage(im,-p.piv[0],-p.piv[1])}
 g.restore();
}

// =====================================================================
// v3.1 — personagens com esqueleto (Curupira, Lobisomem)
// =====================================================================
const RIGH={Curupira:1.32,Lobisomem:1.32};
const _drawEnt=drawEnt;
drawEnt=function(g,u){
 if(u.tower||!u.c||!RIGS[u.c.n])return _drawEnt(g,u);
 const mine=u.side=="p",c=u.c;
 // estado
 const lx=u._lx??u.x,ly=u._ly??u.y,mv=Math.hypot(u.x-lx,u.y-ly);u._lx=u.x;u._ly=u.y;
 u._ph=(u._ph||0)+mv*.22;if(mv>.05)u._walk=.12;else u._walk=Math.max(0,(u._walk||0)-1/60);
 if(Math.abs(u.x-lx)>.3)u._fl=u.x<lx;
 let st={mode:"idle",t:G.t+(u._seed||(u._seed=Math.random()*9))};
 if(u.atkT0!=null&&G.t-u.atkT0<.5)st={mode:"atk",t:G.t,k:(G.t-u.atkT0)/.5};
 else if(u.hit>0)st={mode:"hit",t:(.1-u.hit)*2.5};
 else if(u._walk>0&&u.stun<=0)st={mode:"walk",t:G.t,ph:u._ph};
 g.fillStyle="#0006";g.beginPath();g.ellipse(u.x,u.y+u.r*.55,u.r*1.1,u.r*.4,0,0,7);g.fill();
 g.strokeStyle=mine?"#3aa8ffcc":"#ff4040cc";g.lineWidth=2;g.beginPath();g.ellipse(u.x,u.y+u.r*.55,u.r*1.1,u.r*.4,0,0,7);g.stroke();
 let y=u.y+u.r*.55;if(u.dep>0)y-=u.dep*60;
 const h=c.sz*4.6*RIGH[c.n];
 drawRig(g,c.n,mine,st,u.x,y,h,{base:g.getTransform(),flip:!!u._fl,alpha:u.dep>0?Math.max(.3,1-u.dep):1,filter:u.hit>0?"brightness(1.9)":u.stun>0?"grayscale(.6)":"none"});
 u._h=h*1.05;
 const top=y-u._h;
 if(u.stun>0){g.fillStyle="#ffe14d";g.font="bold 12px sans-serif";g.textAlign="center";g.fillText("✦ ✦",u.x,top-8)}
 if(u.slow>0){g.strokeStyle="#7aff9a";g.lineWidth=2;g.beginPath();g.ellipse(u.x,u.y+u.r*.55,u.r*1.3,u.r*.5,0,0,7);g.stroke()}
 if(u.hp<u.max){const w=Math.max(22,u.r*2.6),by=top-6;g.fillStyle=OUT;g.fillRect(u.x-w/2-1,by-1,w+2,6);g.fillStyle=mine?"#3aa8ff":"#ff4040";g.fillRect(u.x-w/2,by,w*Math.max(0,u.hp/u.max),4);
  g.fillStyle=mine?"#1d5f8a":"#9a1a1a";g.beginPath();g.arc(u.x-w/2-5,by+2,5,0,7);g.fill();g.fillStyle="#fff";g.font="bold 7px sans-serif";g.textAlign="center";g.fillText(u.lv,u.x-w/2-5,by+4.5)}
};
// golpe corpo a corpo: animação começa agora, o dano cai no impacto (0,2 s)
const _fire=fire;
fire=function(u,t){
 if(!u.tower&&u.c&&RIGS[u.c.n]){u.atkT0=G.t;u.atk=0;(G.pending||(G.pending=[])).push({t:.2,fn:()=>{if(u.hp>0&&t.hp>0)hitTarget(u,t,u.dmg,u.c.aoe?u.c.aoe*TILE:0)}});return}
 return _fire(u,t);
};
// morte: o corpo cai e some
const _hurt=hurt;
hurt=function(e,d){_hurt(e,d);if(e.hp<=0&&!e._dead&&e.c&&RIGS[e.c.n]){e._dead=1;(G.corpses||(G.corpses=[])).push({n:e.c.n,side:e.side,x:e.x,y:e.y+e.r*.55,h:e.c.sz*4.6*RIGH[e.c.n],t:0,fl:!!e._fl})}};
const _render=render;
render=function(){_render();
 if(!G.corpses||!G.corpses.length)return;const g=ctx,dpr=window.devicePixelRatio||1;
 g.save();g.setTransform(dpr*scale,0,0,dpr*scale,dpr*offX,dpr*offY);
 for(const k of G.corpses)drawRig(g,k.n,k.side=="p",{mode:"die",t:k.t},k.x,k.y,k.h,{base:g.getTransform(),flip:k.fl,alpha:Math.max(0,1-Math.max(0,k.t-.9)*2.5)});
 g.restore();
};
loop=function(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(!G)return;update(dt);
 if(G.pending){for(const p of G.pending)p.t-=dt;const due=G.pending.filter(p=>p.t<=0);G.pending=G.pending.filter(p=>p.t>0);due.forEach(p=>p.fn())}
 if(G.corpses){for(const k of G.corpses)k.t+=dt;G.corpses=G.corpses.filter(k=>k.t<1.4)}
 render();hud();raf=requestAnimationFrame(loop)};

// ---------- laboratório de animação ----------
let labRaf=0,labState={mode:"idle",t0:0};
function openLab(){
 $("mCardBox").innerHTML=`<h3>Animações</h3><div style="font-size:12px">Curupira e Lobisomem, de frente (bot) e de costas (você)</div>
 <canvas id="labc" width="640" height="300" style="width:100%;background:#4f7f3c;border-radius:8px;border:3px solid #2a170a;margin-top:8px"></canvas>
 <div class="mrow">${[["idle","Parado"],["walk","Andar"],["atk","Atacar"],["hit","Dano"],["die","Morrer"]].map(([k,l])=>`<button class="btn ${k=="atk"?"y":k=="die"?"":"g"}" data-m="${k}">${l}</button>`).join("")}</div>
 <div class="mrow"><button class="btn p" id="labBattle">Testar na batalha</button><button class="btn" id="labX">Fechar</button></div>
 <div style="font-size:11px;margin-top:6px">Os outros personagens seguem com a imagem inteira até chegarem as peças deles.</div>`;
 $("mCard").classList.add("on");labState={mode:"walk",t0:performance.now()};
 $("mCardBox").querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{labState={mode:b.dataset.m,t0:performance.now()}});
 $("labX").onclick=()=>{cancelAnimationFrame(labRaf);$("mCard").classList.remove("on")};
 $("labBattle").onclick=()=>{cancelAnimationFrame(labRaf);$("mCard").classList.remove("on");window.LABTEST=1;startBattle()};
 const g=$("labc").getContext("2d");
 const fr=now=>{const s=(now-labState.t0)/1000;g.setTransform(1,0,0,1,0,0);g.fillStyle="#4f7f3c";g.fillRect(0,0,640,300);
  let st;const m=labState.mode;
  if(m=="atk")st={mode:"atk",t:s,k:(s%1.1)/.75>1?1:(s%1.1)/.75};
  else if(m=="hit")st={mode:"hit",t:s%.6};
  else if(m=="die")st={mode:"die",t:Math.min(s,1.6)%2};
  else if(m=="walk")st={mode:"walk",t:s,ph:s*9};
  else st={mode:"idle",t:s};
  const base=g.getTransform();
  [["Curupira",0],["Curupira",1],["Lobisomem",0],["Lobisomem",1]].forEach(([n,b],i)=>{const x=85+i*157;g.fillStyle="#0005";g.beginPath();g.ellipse(x,270,38,9,0,0,7);g.fill();drawRig(g,n,!!b,st,x,270,215,{base})});
  labRaf=requestAnimationFrame(fr)};
 labRaf=requestAnimationFrame(fr);
}
// desbloqueio de todas as cartas: opção "Desbloquear todas as cartas" nas Configurações (S.unlockAll)
unlocked=function(c){return !!S.unlockAll||c.a<=arenaOf(S.tro)+1};
const _preload=preload;
preload=function(){return Promise.all([_preload(),preloadRigs()])};
