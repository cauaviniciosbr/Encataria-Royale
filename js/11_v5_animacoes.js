// Encantaria Royale — v5: animação dos personagens sem esqueleto + ajustes de esqueleto
"use strict";
// Personagens desenhados numa peça só ganham movimento por deformação em fatias:
// a imagem é cortada em tiras e cada tira se desloca, como uma ondulação.
const ANIM5={"Surucucu":"cobra","Cobra-Norato":"cobra","Boitatá":"boitata","Assombração":"fantasma","Enxame de Anhangás":"fantasma","Mandacaru":"cacto","Encruzilhada":"altar"};

// tiras horizontais (fn recebe v: 0 no topo, 1 na base; devolve deslocamento x)
function rows5(g,im,w,h,N,fn){const ih=im.height/N;for(let i=0;i<N;i++){const v=(i+.5)/N;g.drawImage(im,0,i*ih,im.width,ih+1,-w/2+fn(v),-h+i*h/N,w,h/N+.7)}}
// tiras verticais (fn recebe v: 0 à esquerda, 1 à direita; devolve deslocamento y)
function cols5(g,im,w,h,N,fn){const iw=im.width/N;for(let i=0;i<N;i++){const v=(i+.5)/N;g.drawImage(im,i*iw,0,iw+1,im.height,-w/2+i*w/N,-h+fn(v),w/N+.7,h)}}
function sizeOf5(u,im){const c=u.c;let h=u.bld?(c.n=="Encruzilhada"?34:48):c.sz*4.6,w=h*im.width/im.height;if(w>h*1.5){w=h*1.5;h=w*im.height/im.width}return[w,h]}

function drawBody5(g,kind,im,w,h,T,ak,moving,alpha){
 const s=ak>=0?Math.sin(ak*Math.PI):0;
 switch(kind){
  case"cobra":{ // a cabeça balança, o enrolado fica no chão; no bote a parte de cima avança
   const A=w*.07,sp=moving?7:3;g.scale(1,1+Math.sin(T*2)*.025-s*.04);
   rows5(g,im,w,h,26,v=>{const up=Math.pow(1-v,1.6);return A*up*Math.sin(T*sp-v*4)+(moving?A*.5*v*Math.sin(T*9+v*7):0)+s*w*.3*up*up});break}
  case"boitata":{ // onda de fogo correndo pelo corpo
   g.translate(s*10,0);cols5(g,im,w,h,28,v=>h*.07*Math.sin(v*7-T*6));
   g.globalCompositeOperation="lighter";g.globalAlpha=alpha*(.18+.12*Math.sin(T*13));cols5(g,im,w*1.04,h*1.04,14,v=>h*.07*Math.sin(v*7-T*6));
   g.globalCompositeOperation="source-over";g.globalAlpha=alpha;break}
  case"fantasma":{ // flutua; o pano tremula da cintura para baixo
   g.translate(s*12,Math.sin(T*2.2)*3);g.scale(1+s*.22,1-s*.08);g.globalAlpha=alpha*(.86+.14*Math.sin(T*3));
   rows5(g,im,w,h,22,v=>w*.06*v*v*Math.sin(T*4-v*5));g.globalAlpha=alpha;break}
  case"cacto":{ // balança preso pela base; ao atirar dá um tranco
   g.scale(1+s*.08,1-s*.07);rows5(g,im,w,h,20,v=>w*.05*Math.pow(1-v,2)*Math.sin(T*1.6));break}
  case"altar":{ // pulsa e as velas tremulam
   const p=1+Math.max(0,s)*.06;g.scale(p,p);g.drawImage(im,-w/2,-h,w,h);
   g.globalCompositeOperation="lighter";
   for(const [fx,fy,ph] of [[-.3,-.62,0],[-.08,-.86,1.7],[.24,-.66,3.1],[.38,-.5,4.4]]){const f=.55+.45*Math.sin(T*11+ph)*Math.sin(T*7.3+ph*2);
    const gr=g.createRadialGradient(fx*w,fy*h,0,fx*w,fy*h,9);gr.addColorStop(0,`rgba(255,200,90,${.55*f})`);gr.addColorStop(1,"rgba(255,140,40,0)");g.fillStyle=gr;g.fillRect(fx*w-9,fy*h-9,18,18)}
   g.globalCompositeOperation="source-over";break}
 }
}
const _drawEnt5b=drawEnt;
drawEnt=function(g,u){
 const kind=!u.tower&&u.c&&ANIM5[u.c.n];if(!kind)return _drawEnt5b(g,u);
 const mine=u.side=="p",c=u.c,air=u.air?18:0,T=G.t+(u._seed5??(u._seed5=Math.random()*9)),im=spriteOf(c,u.side);
 const lx=u._lx5??u.x,ly=u._ly5??u.y,moving=Math.hypot(u.x-lx,u.y-ly)>.05;u._lx5=u.x;u._ly5=u.y;
 g.fillStyle="#0006";g.beginPath();g.ellipse(u.x,u.y+u.r*.55,u.r*1.05,u.r*.38,0,0,7);g.fill();
 g.strokeStyle=mine?"#3aa8ffcc":"#ff4040cc";g.lineWidth=2;g.beginPath();g.ellipse(u.x,u.y+u.r*.55,u.r*1.05,u.r*.38,0,0,7);g.stroke();
 if(!im)return;
 let y=u.y+u.r*.55-air,alpha=1;if(u.dep>0){y-=u.dep*60;alpha=Math.max(.3,1-u.dep)}
 const [w,h]=sizeOf5(u,im);
 if(u.bld&&u.cd>(u._pcd5??0)+.5)u.atkT0=G.t;u._pcd5=u.cd;
 const ak=u.atkT0!=null&&G.t-u.atkT0<.45?(G.t-u.atkT0)/.45:-1;
 g.save();g.globalAlpha=alpha;g.translate(u.x,y);
 let fl=!u.bld&&u.face<0;if(ak>=0&&u.tgt&&!u.bld)fl=u.tgt.x<u.x;if(fl)g.scale(-1,1);
 if(u.hit>0)g.filter="brightness(2.2)";else if(u.stun>0)g.filter="grayscale(.6)";
 drawBody5(g,kind,im,w,h,T,ak,moving,alpha);
 g.restore();u._h=h+air;
 if(kind=="boitata"&&Math.random()<.35)G.parts.push({x:u.x+(Math.random()-.5)*w*.8,y:y-h*(.2+Math.random()*.6),vx:(Math.random()-.5)*20,vy:-25-Math.random()*20,t:.5,col:Math.random()<.5?"#ffd04a":"#ff7a1a",r:1.8});
 if(kind=="altar"&&Math.random()<.05)G.parts.push({x:u.x+(Math.random()-.5)*w*.6,y:y-h*.7,vx:0,vy:-18,t:.8,col:"#ffcf6a",r:1.6});
 // vida, atordoamento e lentidão, como nas outras unidades
 const top=u.y+u.r*.55-u._h;
 if(u.stun>0){g.fillStyle="#ffe14d";g.font="bold 12px sans-serif";g.textAlign="center";g.fillText("✦ ✦",u.x,top-8)}
 if(u.slow>0){g.strokeStyle="#7aff9a";g.lineWidth=2;g.beginPath();g.ellipse(u.x,u.y+u.r*.55,u.r*1.3,u.r*.5,0,0,7);g.stroke()}
 if(u.hp<u.max||u.bld){const bw=Math.max(22,u.r*2.6),by=top-6;g.fillStyle=OUT;g.fillRect(u.x-bw/2-1,by-1,bw+2,6);g.fillStyle=mine?"#3aa8ff":"#ff4040";g.fillRect(u.x-bw/2,by,bw*Math.max(0,u.hp/u.max),4);
  g.fillStyle=mine?"#1d5f8a":"#9a1a1a";g.beginPath();g.arc(u.x-bw/2-5,by+2,5,0,7);g.fill();g.strokeStyle=OUT;g.lineWidth=1;g.stroke();g.fillStyle="#fff";g.font="bold 7px sans-serif";g.textAlign="center";g.fillText(u.lv,u.x-bw/2-5,by+4.5)}
 if(u.dep>0&&u.dep<1){g.strokeStyle="#fff";g.lineWidth=2;g.beginPath();g.arc(u.x,u.y,u.r+4,-Math.PI/2,-Math.PI/2+(1-u.dep)*Math.PI*2);g.stroke()}
};
// o ataque começa a animação no mesmo instante do disparo
const _fire5b=fire;
fire=function(u,t){if(!u.tower&&u.c&&ANIM5[u.c.n])u.atkT0=G.t;return _fire5b(u,t)};
// morte: a cobra desaba, o fantasma se desfaz, o fogo apaga, a construção afunda
const _hurt5b=hurt;
hurt=function(e,d){_hurt5b(e,d);
 if(e.hp<=0&&!e._dead5&&!e.tower&&e.c&&ANIM5[e.c.n]&&G){e._dead5=1;const im=spriteOf(e.c,e.side);if(!im)return;const [w,h]=sizeOf5(e,im);
  (G.corpses5||(G.corpses5=[])).push({kind:ANIM5[e.c.n],im,w,h,x:e.x,y:e.y+e.r*.55-(e.air?18:0),fl:!e.bld&&e.face<0,t:0})}};
const _render5b=render;
render=function(){_render5b();if(!G||!G.corpses5||!G.corpses5.length)return;
 const g=ctx,dpr=window.devicePixelRatio||1;g.save();g.setTransform(dpr*scale,0,0,dpr*scale,dpr*offX,dpr*offY);
 for(const k of G.corpses5){const p=Math.min(1,k.t/.9);g.save();g.translate(k.x,k.y);if(k.fl)g.scale(-1,1);
  if(k.kind=="cobra"){g.globalAlpha=1-p*p;g.scale(1+p*.2,1-p*.8)}
  else if(k.kind=="fantasma"){g.globalAlpha=1-p;g.translate(0,-p*30);g.scale(1+p*.7,1+p*.3)}
  else if(k.kind=="boitata"){g.globalAlpha=(1-p)*(.6+.4*Math.sin(k.t*40));g.scale(1-p*.3,1-p*.5)}
  else{g.globalAlpha=1-p;g.translate((Math.random()-.5)*3*(1-p),p*k.h*.4);g.scale(1,1-p*.4)}
  g.drawImage(k.im,-k.w/2,-k.h,k.w,k.h);g.restore()}
 g.restore()};
const _loop5b=loop;
loop=function(now){if(G&&G.corpses5){const dt=Math.min(.05,(now-last)/1000);for(const k of G.corpses5)k.t+=dt;G.corpses5=G.corpses5.filter(k=>k.t<.9)}_loop5b(now)};

// ---------- ajustes de esqueleto ----------
// peças a reduzir depois de carregadas: [personagem, lado, peça, escala, ângulo de repouso]
const RIG5_SHRINK=[];
(function fixRigs(){
 // Bumba de costas: a cabeça desce e encosta no corpo
 const bb=RIGS2["Bumba-meu-boi"].b.parts.find(p=>p.id=="head");if(bb)bb.at=[134,58];
 // Boto de costas: ganha a cauda de golfinho (a mesma peça da frente), saindo da cintura
 const bo=RIGS2["Boto-cor-de-rosa"].b.parts;if(!bo.some(p=>p.id=="tail0"))bo.push({id:"tail0",img:"boto_cor_de_rosa_f_tail0",piv:[102,22.4],par:"torso",at:[33,96],z:6,rest:-8});
 // Cuca e Ipupiara de frente: caudas menores e mais recolhidas atrás das pernas
 RIG5_SHRINK.push(["Cuca","f","tail0",.68,38],["Ipupiara","f","tail0",.7,-22]);
})();
const _preload5b=preload;
preload=function(){return _preload5b().then(()=>{
 for(const [n,v,id,k,rest] of RIG5_SHRINK){const rig=RIGS2[n][v],p=rig.parts.find(q=>q.id==id),im=p&&RIGIMG[p.img];if(!im||p._k5)continue;
  const cv2=document.createElement("canvas");cv2.width=Math.round(im.width*k);cv2.height=Math.round(im.height*k);cv2.getContext("2d").drawImage(im,0,0,cv2.width,cv2.height);
  const key=p.img+"_k5";RIGIMG[key]=cv2;p.img=key;p.piv=[p.piv[0]*k,p.piv[1]*k];p.rest=rest;p._k5=1;delete rig._b}
 for(const n in RIGS2)for(const v of["f","b"])delete RIGS2[n][v]._b})};
