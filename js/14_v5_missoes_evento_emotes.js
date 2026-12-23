// Encantaria Royale — v5: missões diárias, evento Arraial da Encantaria e emotes
"use strict";
// ===================== MISSÕES DIÁRIAS =====================
const TAG5={agua:["Iara","Boto-cor-de-rosa","Ipupiara","Mãe-d'Água","Vitória-Régia","Cobra-Norato"],
 fogo:["Boitatá","Mula-sem-Cabeça","Curupira"],espirito:["Assombração","Enxame de Anhangás","Encruzilhada","Corpo-Seco","Matinta Pereira"]};
const MISSOES=[
 {id:"win2",t:"Vença 2 batalhas",n:2,ev:"win",r:{gold:80}},
 {id:"play12",t:"Jogue 12 cartas",n:12,ev:"play",r:{gold:50}},
 {id:"tow3",t:"Derrube 3 torres",n:3,ev:"tower",r:{gold:70}},
 {id:"spell4",t:"Lance 4 feitiços",n:4,ev:"spell",r:{mui:2}},
 {id:"agua",t:"Vença com 3 cartas de água no deck",n:1,ev:"winAgua",r:{mui:3}},
 {id:"fogo",t:"Jogue 5 cartas de fogo",n:5,ev:"fogo",r:{gold:60}},
 {id:"dmg",t:"Cause 6.000 de dano",n:6000,ev:"dmg",r:{gold:90}},
 {id:"anc",t:"Jogue a carta Âncora 3 vezes",n:3,ev:"anchor",r:{mui:2}},
 {id:"esp",t:"Jogue 6 cartas de espírito",n:6,ev:"espirito",r:{gold:60}}];
const MIS=id=>MISSOES.find(m=>m.id==id);
function hash5(s){let h=2166136261;for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function ensureMissions(){
 if(S.mis&&S.mis.day==today()&&Array.isArray(S.mis.list))return;
 const ids=MISSOES.map(m=>m.id).sort((a,b)=>hash5(today()+a)-hash5(today()+b)).slice(0,3);
 S.mis={day:today(),list:ids.map(id=>({id,p:0,c:0})),bonus:0};save();
}
function misEv(ev,k=1){ensureMissions();let ch=false;
 for(const m of S.mis.list){const d=MIS(m.id);if(d.ev!=ev||m.c||m.p>=d.n)continue;m.p=Math.min(d.n,m.p+k);ch=true;
  if(m.p>=d.n&&G&&!G.over)banner(`<small>📜 Missão completa: ${d.t}</small>`,1400)}
 if(ch)save()}
const misReady=()=>{ensureMissions();return S.mis.list.filter(m=>!m.c&&m.p>=MIS(m.id).n).length+(S.mis.list.every(m=>m.c)&&!S.mis.bonus?1:0)};
function giveChest5(k){const f=S.slots.indexOf(null);if(f>=0){S.slots[f]={k,t:Date.now()};return CHESTS[k].n}S.gold+=150;return"150 ouro (baús cheios)"}
function openMissions(){ensureMissions();
 const rw=r=>r.gold?`🪙 ${r.gold}`:`<img src="img/i_mui.webp" style="height:16px;vertical-align:-3px"> ${r.mui}`;
 $("mRoadBox").innerHTML=`<h3>Missões do dia</h3><div style="text-align:center;font-size:12px;font-weight:800">Novas missões todo dia à meia-noite</div>`+
 S.mis.list.map((m,i)=>{const d=MIS(m.id),pc=Math.min(100,m.p/d.n*100),ok=m.p>=d.n;
  return`<div class="mis ${m.c?"done":""}"><div class="mt"><b>${d.t}</b><span>${rw(d.r)}</span></div>
  <div class="mb"><div style="width:${pc}%"></div><span>${d.n>=1000?Math.floor(m.p).toLocaleString("pt-BR")+" / "+d.n.toLocaleString("pt-BR"):m.p+" / "+d.n}</span></div>
  ${m.c?`<div class="mc">✔ Recebida</div>`:`<button class="btn g" data-mi="${i}" ${ok?"":"disabled"}>${ok?"Receber":"Em andamento"}</button>`}</div>`}).join("")+
 `<div class="mis bonus ${S.mis.bonus?"done":""}"><div class="mt"><b>Bônus: complete as 3</b><span>🎁 Baú de Barro</span></div>
  ${S.mis.bonus?`<div class="mc">✔ Recebido</div>`:`<button class="btn y" id="misBonus" ${S.mis.list.every(m=>m.c)?"":"disabled"}>Receber</button>`}</div>
  <div class="mrow"><button class="btn" id="roadX">Fechar</button></div>`;
 $("mRoad").classList.add("on");$("roadX").onclick=()=>{$("mRoad").classList.remove("on");renderPage()};
 $("mRoadBox").querySelectorAll("[data-mi]").forEach(b=>b.onclick=()=>{const m=S.mis.list[+b.dataset.mi],d=MIS(m.id);if(m.c||m.p<d.n)return;
  m.c=1;if(d.r.gold)S.gold+=d.r.gold;if(d.r.mui)S.mui+=d.r.mui;save();sfx("up");topbar();openMissions()});
 const bb=$("misBonus");if(bb)bb.onclick=()=>{if(S.mis.bonus||!S.mis.list.every(m=>m.c))return;S.mis.bonus=1;const n=giveChest5("barro");save();sfx("chest");toast("Bônus: "+n);openMissions()};
}
// eventos de jogo que contam para as missões
const _play5d=play;
play=function(side,i,x,y){const n=nameAt(G[side],i),c=C(n);_play5d(side,i,x,y);
 if(side!="p")return;misEv("play");if(c.t=="s")misEv("spell");if(i==="A")misEv("anchor");
 if(TAG5.fogo.includes(n))misEv("fogo");if(TAG5.espirito.includes(n))misEv("espirito")};
const _hurt5d=hurt;
hurt=function(e,d){const before=e.hp;_hurt5d(e,d);if(G&&e.side=="e")G.dmg5=(G.dmg5||0)+Math.max(0,Math.min(before,d))};
const _update5d=update;
update=function(dt){if(!G||G.over)return _update5d(dt);const tw=G.ents.filter(e=>e.tower&&e.side=="e");_update5d(dt);
 if(G)for(const t of tw)if((t.hp<=0||!G.ents.includes(t))&&!t._m5){t._m5=1;misEv("tower");
  if(Math.random()<.5)setTimeout(()=>botEmote(["curupira","ops"][Math.random()*2|0]),700)}};

// ===================== EVENTO: ARRAIAL DA ENCANTARIA =====================
const EV5={nome:"Arraial da Encantaria",deck:["Bumba-meu-boi","Boitatá","Saci-Pererê","Curupira","Mula-sem-Cabeça","Iara","Boto-cor-de-rosa","Vitória-Régia"]};
function ensureEvent(){if(!S.ev||typeof S.ev!="object")S.ev={fitas:0,arca:0,emote:0,jogos:0}}
function openEvent(){ensureEvent();const f=S.ev.fitas;
 $("mRoadBox").innerHTML=`<h3>🎉 ${EV5.nome}</h3>
 <div class="evBanner"><svg viewBox="0 0 300 40">${flags5svg()}</svg></div>
 <div style="font-size:13px;font-weight:700;line-height:1.45;margin:6px 2px">Festa junina na mata! Nas partidas do Arraial o <b>Axé corre em dobro a partida inteira</b> e a arena ganha bandeirinhas e fogueira. O bot joga com o deck da festa: Bumba-meu-boi, Boitatá, Saci e companhia.<br>Não vale troféus. <b>Cada vitória dá 1 fita.</b></div>
 <div class="mis"><div class="mt"><b>3 fitas</b><span>🎁 Arca Bandeirante</span></div><div class="mb"><div style="width:${Math.min(100,f/3*100)}%"></div><span>${Math.min(f,3)} / 3</span></div>${S.ev.arca?`<div class="mc">✔ Recebida</div>`:""}</div>
 <div class="mis"><div class="mt"><b>5 fitas</b><span>💃 Emote Quadrilha</span></div><div class="mb"><div style="width:${Math.min(100,f/5*100)}%"></div><span>${Math.min(f,5)} / 5</span></div>${S.ev.emote?`<div class="mc">✔ Liberado</div>`:""}</div>
 <div class="mrow"><button class="btn" id="roadX">Fechar</button><button class="btn y" id="evGo">Jogar Arraial</button></div>`;
 $("mRoad").classList.add("on");$("roadX").onclick=()=>$("mRoad").classList.remove("on");
 $("evGo").onclick=()=>{$("mRoad").classList.remove("on");startEvent()}}
function flags5svg(){const cols=["#e03a3a","#ffd000","#2f8fff","#3aa82a","#ff7ac0","#ff8a1a"];let s=`<path d="M0 6 Q150 30 300 6" stroke="#5a3818" stroke-width="1.5" fill="none"/>`;
 for(let i=0;i<15;i++){const x=10+i*19.5,t=x/300,y=6+(1-(2*t-1)**2)*12;s+=`<path d="M${x-6} ${y} L${x+6} ${y} L${x} ${y+14}Z" fill="${cols[i%6]}" stroke="#2a170a" stroke-width=".8"/>`}return s}
function startEvent(){ensureEvent();window._evNext=true;try{startBattle()}finally{window._evNext=false}
 if(!G)return;G.event=true;G.x2=true;
 // o bot da festa acompanha o seu deck: cartas um nível abaixo da média e torres no nível 1 (simulado: médio vence 58% a 88%)
 const avg=S.deck.reduce((a,n)=>a+S.col[n].lv,0)/8,lv=n=>Math.max(1,Math.min(RAR[C(n).r].max,Math.round(avg-1)));
 G.ents=G.ents.filter(t=>!(t.tower&&t.side=="e"));G.ents.push(mkTower("e","side",BRX[0],TY.eS,1),mkTower("e","side",BRX[1],TY.eS,1),mkTower("e","king",180,TY.eK,1));G.e.queue=shuffle([...EV5.deck]);G.e.hand=G.e.queue.splice(0,4);G.e.lv=lv;
 banner("ARRAIAL!<small>Axé em dobro a partida toda</small>",1900)}
// Axé em dobro também antes do último minuto
const _update5e=update;
update=function(dt){if(G&&G.event&&!G.over&&G.phase=="normal"&&G.clock>60)for(const s of["p","e"])G[s].axe=Math.min(10,G[s].axe+(1/1.4-1/2.8)*dt);_update5e(dt)};
// arena enfeitada (desenhada por baixo das unidades)
const _drawField5=drawField;
drawField=function(g,A){_drawField5(g,A);if(!G||!G.event)return;
 g.save();g.fillStyle="rgba(40,10,60,.22)";g.fillRect(0,0,W,H);
 const cols=["#e03a3a","#ffd000","#2f8fff","#3aa82a","#ff7ac0","#ff8a1a"];
 for(const [y0,sag] of [[34,26],[RIVER-58,18],[RIVER+60,18],[H-60,26]]){g.strokeStyle="#3a2414";g.lineWidth=1.2;g.beginPath();
  for(let x=0;x<=W;x+=6){const t=x/W,y=y0+(1-(2*t-1)**2)*sag;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
  for(let i=0;i<18;i++){const x=10+i*20,t=x/W,y=y0+(1-(2*t-1)**2)*sag,sw=Math.sin(G.t*3+i)*1.5;g.fillStyle=cols[i%6];g.beginPath();g.moveTo(x-6,y);g.lineTo(x+6,y);g.lineTo(x+sw,y+13);g.closePath();g.fill();g.strokeStyle="#2a170a88";g.lineWidth=.8;g.stroke()}}
 // fogueiras nos cantos do rio
 for(const fx of [22,W-22]){const fy=RIVER,fl=.7+.3*Math.sin(G.t*14+fx);const gr=g.createRadialGradient(fx,fy,2,fx,fy,40);gr.addColorStop(0,`rgba(255,190,80,${.45*fl})`);gr.addColorStop(1,"rgba(255,120,30,0)");g.fillStyle=gr;g.fillRect(fx-40,fy-40,80,80);
  g.fillStyle="#5a3818";g.fillRect(fx-9,fy+4,18,4);g.fillStyle="#ff8a1a";g.beginPath();g.moveTo(fx-7,fy+5);g.quadraticCurveTo(fx,fy-16*fl,fx+7,fy+5);g.fill();g.fillStyle="#ffe04a";g.beginPath();g.moveTo(fx-3,fy+5);g.quadraticCurveTo(fx,fy-8*fl,fx+3,fy+5);g.fill()}
 g.restore()};
// resultado do evento: sem troféus, ganha fitas
const _finish5e=finish;
finish=function(win,why="",tie=false){
 if(!G||!G.event)return _finish5e(win,why,tie);
 if(G.over)return;G.over=true;ensureEvent();const A=ARENAS[G.ai],lines=[];S.ev.jogos++;
 if(tie)lines.push("Empate");
 else if(win){S.ev.fitas++;S.gold+=A.gold;S.wins++;lines.push("🎀 +1 fita do Arraial",`🪙 +${A.gold} ouro`);
  if(S.ev.fitas>=3&&!S.ev.arca){S.ev.arca=1;lines.push("🎁 "+giveChest5("arca"))}
  if(S.ev.fitas>=5&&!S.ev.emote){S.ev.emote=1;lines.push('<span style="color:#ffd45a">💃 Emote Quadrilha liberado!</span>')}
  misEv("win");if(S.deck.filter(n=>TAG5.agua.includes(n)).length>=3)misEv("winAgua")}
 else lines.push("Sem perda de troféus no Arraial");
 if(G.dmg5)misEv("dmg",G.dmg5);save();
 setTimeout(()=>sfx(tie?"lose":win?"win":"lose"),900);
 setTimeout(()=>{$("rTitle").textContent=tie?"Empate":win?"Vitória!":"Derrota";$("rTitle").style.color=win?"#ffd45a":"#ff7a7a";
  $("rInfo").innerHTML=`<div style="opacity:.75;font-size:13px">${EV5.nome}${why?" · "+why:""}</div>Você ${G.p.crowns} × ${G.e.crowns} Bot<br>`+lines.join("<br>");
  const cr=[...$("rCrowns").children];cr.forEach(s=>s.classList.remove("got"));cr.forEach((s,i)=>{if(i<G.p.crowns)setTimeout(()=>s.classList.add("got"),400+i*350)});
  $("result").classList.add("on")},900)};
// missões contam vitórias e dano das partidas normais
const _finish5f=finish;
finish=function(win,why,tie){const live=G&&!G.over&&!G.event;const r=_finish5f(win,why,tie);
 if(live){if(win&&!tie){misEv("win");if(S.deck.filter(n=>TAG5.agua.includes(n)).length>=3)misEv("winAgua")}if(G.dmg5)misEv("dmg",G.dmg5)}return r};

// ===================== EMOTES =====================
const EMOTES=[{k:"saci",img:"rig/saci_perere_f_head",txt:"Hahaha!"},{k:"curupira",img:"rig/cur_f_head",txt:"Grrr!"},{k:"iara",img:"rig/iara_f_head",txt:"♪ Lá-lá-lá"},
 {k:"boa",e:"👍",txt:"Boa!"},{k:"ops",e:"😅",txt:"Ops!"},{k:"uau",e:"😮",txt:"Uau!"},{k:"quadrilha",e:"💃",txt:"Olha a cobra!",ev:1}];
function emoteHTML(m){return(m.img?`<img src="img/${m.img}.webp" alt="">`:`<em>${m.e}</em>`)+`<span>${m.txt}</span>`}
function showEmote(side,k){if(!G||!$("bv"))return;const m=EMOTES.find(e=>e.k==k);if(!m)return;
 const b=document.createElement("div");b.className="emo "+side;b.innerHTML=emoteHTML(m);
 const r=cv.getBoundingClientRect(),v=$("bv").getBoundingClientRect(),x=side=="p"?180:180,y=side=="p"?TY.pK-80:TY.eK+40;
 b.style.left=(r.left-v.left+offX+x*scale)+"px";b.style.top=(r.top-v.top+offY+y*scale)+"px";$("bv").appendChild(b);sfx("pick");setTimeout(()=>b.remove(),2300)}
function botEmote(k){if(G&&!G.over)showEmote("e",k)}
(function emoteUI(){
 $("bv").insertAdjacentHTML("beforeend",`<button id="emoBtn" aria-label="Emotes">💬</button><div id="emoPanel"></div>`);
 $("emoBtn").onclick=e=>{e.stopPropagation();ensureEvent();const p=$("emoPanel");
  p.innerHTML=EMOTES.filter(m=>!m.ev||S.ev.emote).map(m=>`<button data-k="${m.k}">${emoteHTML(m)}</button>`).join("");
  p.classList.toggle("on");p.querySelectorAll("[data-k]").forEach(b=>b.onclick=ev=>{ev.stopPropagation();p.classList.remove("on");
   const now=performance.now();if(now-(window._emoT||0)<2500)return;window._emoT=now;showEmote("p",b.dataset.k);
   if(Math.random()<.4)setTimeout(()=>botEmote(["saci","uau","boa","iara"][Math.random()*4|0]),1200)})};
 document.addEventListener("pointerdown",e=>{if(!e.target.closest("#emoPanel,#emoBtn"))$("emoPanel").classList.remove("on")});
})();

// ===================== LOBBY: botões de Missões e Arraial =====================
const _renderLobby5=renderLobby;
renderLobby=function(){_renderLobby5();ensureMissions();ensureEvent();const n=misReady();
 const b=$("goBattle");b.insertAdjacentHTML("beforebegin",`<div class="lobRow"><button class="sideBtn" id="goMis">📜<span>Missões</span>${n?`<i class="bdg g">${n}</i>`:""}</button><div id="btnSlot"></div><button class="sideBtn ev" id="goEv">🎉<span>Arraial</span><i class="fita">${Math.min(S.ev.fitas,5)}/5</i></button></div>`);
 $("btnSlot").appendChild(b);$("goMis").onclick=openMissions;$("goEv").onclick=openEvent};
