// Encantaria Royale — v5: mecânica própria de cada lenda
"use strict";
// Cada lenda ganha um efeito ligado à sua história. Tudo entra por embrulhos
// (hitTarget, hurt, update, spawnCard, moveTo, fire, drawEnt) sem mexer nos esqueletos.
const LENDA={
 "Curupira":"Pés virados: o alvo fica confuso e anda para trás por 1,2 s (no máximo a cada 3,5 s).",
 "Saci-Pererê":"Redemoinho: a cada 6 s some e reaparece ao lado do alvo; o 1º golpe dá dano dobrado.",
 "Iara":"Canto: a cada 3 ataques, encanta a tropa atingida por 1,5 s.",
 "Boto-cor-de-rosa":"Encanto: ao chegar, encanta a tropa inimiga mais próxima por 2 s.",
 "Mapinguari":"Urro: ao chegar, atordoa as tropas inimigas em volta por 1 s.",
 "Cuca":"Poção: tudo o que a poção atinge fica lento por 1,5 s.",
 "Mula-sem-Cabeça":"Brasa: o alvo queima por 3 s e fica lento.",
 "Boitatá":"Fogo-fátuo: o que ele atinge queima por 3 s.",
 "Cobra-Norato":"Troca de pele: uma vez, ao chegar à metade da vida, recupera 25%.",
 "Corpo-Seco":"A terra rejeita: na primeira vez que cai, levanta de novo com 40% da vida.",
 "Matinta Pereira":"Assobio: o alvo atingido fica lento por 1 s.",
 "Benzedeira":"Benzeção: além de curar, tira lentidão, atordoamento, queimadura e confusão dos aliados.",
 "Bumba-meu-boi":"Festa: ao chegar, anima os aliados próximos (+25% de velocidade e de ataque por 4 s).",
 "Lobisomem":"Fúria: com menos da metade da vida, ataca 40% mais rápido.",
 "Surucucu":"Veneno: o alvo perde vida por 2 s.",
 "Ipupiara":"Arrasto: a cada golpe puxa o alvo para perto.",
 "Mandacaru":"Espinhos: quem o ataca corpo a corpo leva dano de volta.",
 "Assombração":"Susto: o primeiro toque empurra o alvo para trás.",
 "Enxame de Anhangás":"Revoada: espíritos rápidos, ótimos para distrair.",
 "Encruzilhada":"Ponto de encontro: chama Assombrações a cada 7 s."
};
// ---------- equilíbrio (simulação de 4.000 partidas bot × bot, decks sorteados) ----------
// [carta, campo, valor novo]: só as cartas que ficaram fora da faixa de 45% a 55% de vitória
const BALANCO5=[
 ["Assombração","hp",320],["Assombração","dmg",50],["Cobra-Norato","hp",1050],["Benzedeira","heal",50],["Vitória-Régia","heal",420],["Mandacaru","hp",570],["Enxame de Anhangás","hp",78],["Enxame de Anhangás","dmg",40],["Enxame de Anhangás","ct",4],["Enxame de Anhangás","d","Quatro espíritos voadores rápidos."],["Boitatá","hp",640],["Boitatá","dmg",106],
 ["Matinta Pereira","hp",280],["Matinta Pereira","dmg",68],["Cuca","dmg",140],["Cuca","hs",1.9],["Cuca","aoe",1.5],["Cuca","rg",4],
 ["Mapinguari","c",6],["Mapinguari","hp",3100],["Mapinguari","dmg",240],["Saci-Pererê","hp",480],["Saci-Pererê","dmg",100],
 ["Caldeirão da Cuca","dmg",320],["Caldeirão da Cuca","rad",2.8],["Boto-cor-de-rosa","hp",800],["Boto-cor-de-rosa","dmg",135],["Pisadeira","dmg",235],["Mandacaru","tg","a"],["Ipupiara","tg","a"],["Ipupiara","dmg",110],["Ipupiara","rg",3],["Mula-sem-Cabeça","dmg",192],["Curupira","hp",690],["Vitória-Régia","heal",540],["Mãe-d'Água","dmg",470]];
for(const [n,k,v] of BALANCO5){const c=C(n);if(c)c[k]=v}

for(const c of CARDS)if(LENDA[c.n]){c.base5=c.d;c.lenda=LENDA[c.n];c.d=c.d+" "+LENDA[c.n]}

const pend5=(t,fn)=>{(G.pending||(G.pending=[])).push({t,fn})};
const troopsOf=(side,x,y,r)=>G.ents.filter(e=>e.side==side&&!e.tower&&!e.bld&&e.hp>0&&!(e.dep>0)&&Math.hypot(e.x-x,e.y-y)<r+e.r);
function setStatus(e,k,t){if(!e||e.tower||e.bld||e.hp<=0)return;e[k]=Math.max(e[k]||0,t)}
function burn5(e,dps,dur,kind){if(!e||e.hp<=0)return;e.burnT=Math.max(e.burnT||0,dur);e.burnD=Math.max(e.burnD||0,dps);e.burnK=kind}
function txt5(x,y,t,col){G.fx.push({k:"cost",x,y,t:.9,txt:t,col:col||"#fff"})}

// ---------- efeitos ao acertar ----------
const _hitTarget5=hitTarget;
hitTarget=function(u,t,d,aoe){
 const c=u&&u.c;
 if(c&&u.dbl){d*=2;u.dbl=0;txt5(t.x,t.y-20,"×2","#ffd45a")}
 if(t&&t.c&&t.c.n=="Mandacaru"&&u&&!u.tower&&c&&c.rg<=1.6&&u.hp>0)hurt(u,22*lvMult(t.c,t.lv));
 _hitTarget5(u,t,d,aoe);
 if(!c||!t||!G)return;
 const all=aoe?G.ents.filter(e=>e.side!=u.side&&e.hp>0&&Math.hypot(e.x-t.x,e.y-t.y)<aoe+e.r):[t];
 switch(c.n){
  case"Curupira":if(!(t.confCd>G.t)&&!t.tower&&!t.bld){setStatus(t,"conf",1.2);t.confCd=G.t+3.5}break;
  case"Iara":u.k5=(u.k5||0)+1;if(u.k5%3==0&&!t.tower&&!t.bld){setStatus(t,"charm",1.5);txt5(t.x,t.y-16,"♪","#8fe0ff")}break;
  case"Cuca":for(const e of all)if(!e.tower)e.slow=Math.max(e.slow||0,1.5);break;
  case"Mula-sem-Cabeça":case"Boitatá":for(const e of all)burn5(e,u.dmg*.15,3,"fogo");break;
  case"Matinta Pereira":if(!t.tower)t.slow=Math.max(t.slow||0,1);break;
  case"Surucucu":burn5(t,u.dmg*.25,2,"veneno");break;
  case"Ipupiara":if(!t.tower&&!t.bld&&u.hp>0){const dd=Math.hypot(u.x-t.x,u.y-t.y)||1;const k=Math.min(14,dd-u.r-t.r);if(k>0){t.x+=(u.x-t.x)/dd*k;t.y+=(u.y-t.y)/dd*k}}break;
  case"Assombração":if(!u.sc5&&!t.tower&&!t.bld){u.sc5=1;const dd=Math.hypot(t.x-u.x,t.y-u.y)||1;t.x+=(t.x-u.x)/dd*24;t.y+=(t.y-u.y)/dd*24;txt5(t.x,t.y-16,"!","#dfe8f2")}break;
 }
};
// ---------- Benzedeira limpa os aliados ----------
const _fire5a=fire;
fire=function(u,t){
 if(!u.tower&&u.c&&u.c.heal)for(const a of G.ents)if(a.side==u.side&&!a.tower&&!a.bld&&Math.hypot(a.x-u.x,a.y-u.y)<3*TILE){if(a.slow>0||a.burnT>0||a.conf>0||a.stun>0)txt5(a.x,a.y-14,"✚","#fff2a0");a.slow=0;a.burnT=0;a.conf=0;a.charm=0;if(a.stun>0)a.stun=0}
 return _fire5a(u,t);
};
// ---------- Corpo-Seco levanta uma vez ----------
const _hurt5=hurt;
hurt=function(e,d){
 _hurt5(e,d);
 if(e.hp<=0&&e.c&&e.c.n=="Corpo-Seco"&&!e.rev5&&!e._rev5){e._rev5=1;const s=e.side,x=e.x,y=e.y,lv=e.lv;
  pend5(1.1,()=>{if(!G||G.over)return;spawnUnit(s,C("Corpo-Seco"),x,y,lv,.35);const n=G.ents[G.ents.length-1];n.hp=n.max*.4;n.rev5=1;txt5(x,y-20,"Levantou!","#c8f5a0")})}
};
// ---------- efeitos ao chegar no campo ----------
const _spawnCard5=spawnCard;
spawnCard=function(side,c,x,y,lv){
 _spawnCard5(side,c,x,y,lv);
 const u=G.ents[G.ents.length-1],foe=side=="p"?"e":"p";
 if(c.n=="Boto-cor-de-rosa")pend5(1,()=>{if(u.hp<=0)return;const t=troopsOf(foe,u.x,u.y,4.5*TILE).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];
  if(t){setStatus(t,"charm",2);txt5(t.x,t.y-18,"♥","#ff9ac4");G.fx.push({k:"ring",x:t.x,y:t.y,r:18,col:"#ff9ac4",t:.5,T:.5})}});
 if(c.n=="Mapinguari")pend5(1,()=>{if(u.hp<=0)return;for(const t of troopsOf(foe,u.x,u.y,3*TILE))t.stun=Math.max(t.stun||0,1);
  G.fx.push({k:"ring",x:u.x,y:u.y,r:3*TILE,col:"#e0e0a0",t:.5,T:.5});G.shake=Math.max(G.shake,.2);if(typeof sfx=="function")sfx("boom")});
 if(c.n=="Bumba-meu-boi")pend5(1,()=>{if(u.hp<=0)return;for(const a of troopsOf(side,u.x,u.y,4*TILE))setStatus(a,"fest",4);
  G.fx.push({k:"ring",x:u.x,y:u.y,r:4*TILE,col:"#ffd000",t:.6,T:.6})});
};
// ---------- Festa acelera o passo ----------
const _moveTo5=moveTo;
moveTo=function(u,tx,ty,dt){return _moveTo5(u,tx,ty,u.fest>0?dt*1.25:dt)};

// ---------- estados contínuos ----------
const _update5a=update;
update=function(dt){
 if(!G||G.over)return _update5a(dt);
 // confuso ou encantado: a IA da unidade para neste quadro
 for(const u of G.ents)if(!u.tower&&!u.bld&&(u.conf>0||u.charm>0)&&!(u.dep>0))u.stun=Math.max(u.stun||0,1e-4);
 _update5a(dt);if(!G||G.over)return;
 for(const u of G.ents){if(u.tower||u.hp<=0)continue;const c=u.c;if(!c)continue;
  if(u.conf>0){u.conf-=dt;const back=u.side=="p"?1:-1,ny=u.y+back*SPD[c.sp]*.5*dt;
   const nearBr=Math.abs(u.x-BRX[0])<20||Math.abs(u.x-BRX[1])<20;if(u.air||nearBr||Math.abs(ny-RIVER)>=14)u.y=Math.max(10,Math.min(H-10,ny))}
  if(u.charm>0)u.charm-=dt;
  if(u.fest>0){u.fest-=dt;if(!(u.stun>0))u.cd-=dt*.25}
  if(c.n=="Lobisomem"&&u.hp<u.max*.5&&!(u.stun>0))u.cd-=dt*.4;
  if(u.burnT>0){u.burnT-=dt;u.burnAcc=(u.burnAcc||0)+u.burnD*dt;
   if(Math.random()<dt*14)G.parts.push({x:u.x+(Math.random()-.5)*u.r,y:u.y-u.r*.6,vx:0,vy:-30,t:.4,col:u.burnK=="veneno"?"#7aff6a":(Math.random()<.5?"#ffb02a":"#ff5a1a"),r:2.5});
   if(u.burnAcc>=12||u.burnT<=0){const d=u.burnAcc;u.burnAcc=0;if(d>=1)hurt(u,d)}}
  if(c.n=="Cobra-Norato"&&!u.shed&&u.hp>0&&u.hp<u.max*.5){u.shed=1;u.hp=Math.min(u.max,u.hp+u.max*.25);txt5(u.x,u.y-24,"Troca de pele!","#c8e05a");
   for(let i=0;i<14;i++)G.parts.push({x:u.x,y:u.y,vx:(Math.random()-.5)*90,vy:(Math.random()-.5)*90,t:.6,col:"#c8e05a",r:3})}
  if(c.n=="Saci-Pererê"&&!(u.dep>0)&&!(u.stun>0)){u.tp=(u.tp??2.5)-dt;
   if(u.tp<=0){const t=(u.tgt&&u.tgt.hp>0)?u.tgt:laneTarget(u);
    if(t){const dd=Math.hypot(t.x-u.x,t.y-u.y);
     if(dd>2.5*TILE&&dd<7*TILE){G.fx.push({k:"vfx",img:"v_redemoinho",x:u.x,y:u.y,r:16,t:.5,T:.5});
      const k=(t.r+u.r+4)/dd;u.x=t.x+(u.x-t.x)*k;u.y=t.y+(u.y-t.y)*k;u._lx=u.x;u._ly=u.y;
      G.fx.push({k:"vfx",img:"v_redemoinho",x:u.x,y:u.y,r:16,t:.5,T:.5});u.dbl=1;u.tp=6;u.cd=Math.min(u.cd,.15);u.tgt=t;u.locked=true}else u.tp=.4}else u.tp=.4}}
 }
};
// ---------- marcadores sobre as unidades ----------
const _drawEnt5a=drawEnt;
drawEnt=function(g,u){
 _drawEnt5a(g,u);
 if(u.tower||u.hp<=0)return;
 const top=u.y+u.r*.55-(u._h||30)-10,ic=[];
 if(u.conf>0)ic.push(["↺","#ffb05a"]);if(u.charm>0)ic.push(["♥","#ff7ac0"]);if(u.fest>0)ic.push(["♪","#ffd45a"]);
 if(u.burnT>0)ic.push([u.burnK=="veneno"?"☠":"🔥",u.burnK=="veneno"?"#7aff6a":"#ffb02a"]);
 if(!ic.length)return;g.save();g.font="bold 11px sans-serif";g.textAlign="center";g.lineWidth=3;g.strokeStyle=OUT;
 ic.forEach(([s,col],i)=>{const x=u.x+(i-(ic.length-1)/2)*12,y=top-4+Math.sin(G.t*6+i)*1.5;g.strokeText(s,x,y);g.fillStyle=col;g.fillText(s,x,y)});g.restore();
};
