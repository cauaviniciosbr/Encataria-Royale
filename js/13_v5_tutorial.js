// Encantaria Royale — v5: tutorial guiado na primeira partida
"use strict";
if(typeof S.tutDone!="boolean"){S.tutDone=S.wins>0||S.tro>0;save()}
const TUT=[
 {txt:"Bem-vindo à Encantaria! <b>Arraste uma carta</b> da mão até a <b>área verde</b>.",tgt:"drag",done:T=>T.plays>=1},
 {txt:"Cada carta gasta <b>Axé</b>. A barra enche sozinha: espere ela encher para jogar de novo.",tgt:"axe",enter:()=>{G.p.axe=Math.min(G.p.axe,1.2)},done:T=>T.st>3.5&&G.p.axe>=3},
 {txt:"Lá vem um inimigo! <b>Defenda</b> jogando uma carta perto da sua torre.",tgt:"defend",
  enter:T=>{G.p.axe=Math.max(G.p.axe,6);spawnUnit("e",C("Surucucu"),BRX[0],TY.eS+60,1,.6);T.foe=G.ents[G.ents.length-1]},
  done:T=>!T.foe||T.foe.hp<=0||!G.ents.includes(T.foe)},
 {txt:"<b>Âncora</b>: toque numa carta e depois no <b>cadeado</b>. Essa carta fica sempre na sua mão.",tgt:"anchor",done:()=>!!G.p.anchor},
 {txt:"Hora de atacar! Mande tropas pela <b>ponte</b> e derrube uma torre.",tgt:"bridge",
  enter:()=>{G.p.axe=Math.max(G.p.axe,7);for(const t of G.ents)if(t.tower&&t.side=="e"&&t.kind=="side")t.hp=Math.min(t.hp,650)},
  done:()=>G.ents.filter(t=>t.tower&&t.side=="e"&&t.kind=="side").length<2},
 {txt:"<b>Sua área cresceu!</b> Agora você também pode jogar onde a torre caiu.",tgt:"zone",done:T=>T.st>6||T.zonePlay},
 {txt:"Derrube a <b>torre do rei</b> para vencer! Agora o inimigo vai reagir.",tgt:null,enter:()=>{G.clock=Math.min(G.clock,120)},done:()=>false}
];
const TUT_LAST=TUT.length-1;
function tutUI(){
 if(!$("tut")){$("bv").insertAdjacentHTML("beforeend",`<div id="tut"><div id="tutTxt"></div><div class="tutRow"><span id="tutDots"></span><button class="btn" id="tutSkip">Pular tutorial</button></div></div>`);
  $("app").insertAdjacentHTML("beforeend",`<div id="tutHand">👆</div>`);
  $("tutSkip").onclick=()=>tutEnd(true)}
 $("tut").style.display="block";
}
function tutGo(k){const T=G.tut;T.step=k;T.st=0;const s=TUT[k];if(s.enter)s.enter(T);
 $("tutTxt").innerHTML=s.txt;$("tutDots").innerHTML=TUT.map((_,i)=>`<i class="${i<k?"ok":i==k?"on":""}"></i>`).join("");
 const t=$("tut");t.classList.remove("pop");void t.offsetWidth;t.classList.add("pop");if(typeof sfx=="function"&&k)sfx("pick")}
function tutEnd(skipped){if(G)G.tut=null;S.tutDone=true;save();if($("tut"))$("tut").style.display="none";if($("tutHand"))$("tutHand").style.display="none";if(skipped)banner("<small>Tutorial pulado · bom jogo!</small>",1200)}
// posição de um ponto do campo (coordenadas do jogo) dentro do #app
function w2app(x,y){const r=cv.getBoundingClientRect(),a=$("app").getBoundingClientRect();return[r.left-a.left+offX+x*scale,r.top-a.top+offY+y*scale]}
function elApp(el){const r=el.getBoundingClientRect(),a=$("app").getBoundingClientRect();return[r.left-a.left+r.width/2,r.top-a.top+r.height/2]}
function tutPointer(){const T=G&&G.tut,h=$("tutHand");if(!h)return;if(!T||G.over){h.style.display="none";return}
 const s=TUT[T.step];let p=null,mv=null;
 if(s.tgt=="drag"){const c=$("hand").children[1];if(c){const a=elApp(c),b=w2app(BRX[0],440);const k=(T.st%1.8)/1.8,e=k<.15?0:k>.8?1:(k-.15)/.65;p=[a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e]}}
 else if(s.tgt=="axe")p=elApp($("exbar"));
 else if(s.tgt=="defend")p=w2app(BRX[0],452);
 else if(s.tgt=="anchor")p=elApp($("hand").children[0]);
 else if(s.tgt=="bridge")p=w2app(BRX[0],RIVER+30);
 else if(s.tgt=="zone")p=w2app(BRX[0],RIVER-70);
 if(!p){h.style.display="none";return}
 h.style.display="block";h.style.left=p[0]+"px";h.style.top=(p[1]+(s.tgt=="drag"?0:Math.abs(Math.sin(T.st*5))*-8))+"px";
}
const _startBattle5b=startBattle;
startBattle=function(){
 _startBattle5b();if(!G)return;
 if(S.tutDone||window._evNext){if($("tut"))$("tut").style.display="none";if($("tutHand"))$("tutHand").style.display="none";return}
 G.tut={step:0,st:0,plays:0,zonePlay:false};
 // mão inicial com tropas baratas para o primeiro arraste
 const P=G.p,all=[...P.hand,...P.queue],cheap=all.filter(n=>C(n).t=="u"&&C(n).c<=4),rest=all.filter(n=>!cheap.includes(n));
 const order=[...cheap,...rest];P.hand=order.slice(0,4);P.queue=order.slice(4);P.axe=7;G.e.axe=0;
 handKey="";renderHand(true);tutUI();tutGo(0);
 setTimeout(()=>{if(G&&G.tut)banner("<small>Primeira partida: vamos aprender juntos</small>",1600)},200);
};
const _play5c=play;
play=function(side,i,x,y){const c=C(nameAt(G[side],i));_play5c(side,i,x,y);
 if(side=="p"&&G.tut){G.tut.plays++;if(c.t!="s"&&y<RIVER)G.tut.zonePlay=true}};
function tutBot(dt){const T=G.tut;if(T.step==TUT_LAST)smartBot("e",dt,BOT_TUT);else G.e.axe=Math.min(G.e.axe,4)}
const _update5c=update;
update=function(dt){
 const T=G&&!G.over&&G.tut;if(T&&T.step<TUT_LAST)G.clock+=dt;
 _update5c(dt);
 if(T&&G&&G.tut){T.st+=dt;if(T.step<TUT_LAST&&TUT[T.step].done(T))tutGo(T.step+1)}
};
const _loop5c=loop;
loop=function(now){_loop5c(now);tutPointer()};
const _finish5c=finish;
finish=function(win,why,tie){const tut=G&&G.tut&&!G.over;const r=_finish5c(win,why,tie);
 if(tut){S.gold+=100;tutEnd(false);setTimeout(()=>{$("rInfo").insertAdjacentHTML("beforeend",`<br><span style="color:#7aff6a">Tutorial concluído · +100 ouro</span>`)},950)}
 return r};
