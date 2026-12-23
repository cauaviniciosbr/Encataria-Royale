// Encantaria Royale — Feira do Pajé: loja diária de cartas (ouro e Muiraquitãs)
"use strict";
// Preços calibrados na simulação de economia (ferramentas/balanco/econ.py, cfg "limitado").
// Ouro: o preço sobe a cada cópia comprada no dia (base × n). Muiraquitã: preço fixo.
const FEIRA={
 gift:5,                                  // presente grátis: cópias de uma carta Comum
 ouro:{Comum:[25,6],Rara:[250,3],"Épica":[2500,1]},   // [preço base, máximo por dia]
 mui:{Rara:[40,3],"Épica":[200,1],"Lendária":[800,1]},
 lendP:.25                                // chance de a oferta de Muiraquitã ser Lendária (a partir da Arena 3)
};
const SVG_FEIRA=`<svg viewBox="0 0 48 48"><path d="M6 20h36v22H6z" fill="#8a5a2a" stroke="#2a170a" stroke-width="2.5"/><path d="M11 27h26v15H11z" fill="#4a2c12"/>
<path d="M4 8h40l3 12H1z" fill="#f3e2bd" stroke="#2a170a" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M10 8l-3 12h6.6l2.4-12zM22 8l-1 12h6.6L27 8zM34 8l1 12h6.6L38 8z" fill="#d8402a"/>
<path d="M1 20a3.3 3.3 0 0 0 6.6 0 3.3 3.3 0 0 0 6.6 0 3.3 3.3 0 0 0 6.6 0 3.3 3.3 0 0 0 6.6 0 3.3 3.3 0 0 0 6.6 0 3.3 3.3 0 0 0 6.6 0 3.3 3.3 0 0 0 6.6 0" fill="#f3e2bd" stroke="#2a170a" stroke-width="2"/>
<circle cx="17" cy="33" r="4" fill="#ffd45a" stroke="#2a170a" stroke-width="1.5"/><circle cx="29" cy="35" r="4" fill="#3fd08a" stroke="#2a170a" stroke-width="1.5"/></svg>`;

function feiraRng(seed){let h=2166136261;for(const ch of seed)h=Math.imul(h^ch.charCodeAt(0),16777619);
 return()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function feiraPool(r,usados){return CARDS.filter(c=>c.r==r&&unlocked(c)&&S.col[c.n].lv<RAR[c.r].max&&!usados.includes(c.n))}
function feiraNova(){
 const dia=today();if(!S.feiraId)S.feiraId=Math.random().toString(36).slice(2,8);
 const rnd=feiraRng(dia+S.feiraId),pick=a=>a[Math.floor(rnd()*a.length)],usados=[],ofertas=[];
 const add=(r,moeda)=>{const p=feiraPool(r,usados);if(!p.length)return false;const c=pick(p);usados.push(c.n);ofertas.push({n:c.n,m:moeda,k:0});return true};
 add("Comum","ouro");add("Comum","ouro");add("Rara","ouro");add("Rara","ouro");add("Épica","ouro")||add("Rara","ouro");
 // oferta de Muiraquitã: Lendária (às vezes) → Épica → Rara, conforme o que já estiver liberado
 const lend=arenaOf(S.tro)>=2&&rnd()<FEIRA.lendP;(lend&&add("Lendária","mui"))||add("Épica","mui")||add("Rara","mui");
 const g=feiraPool("Comum",[]);
 S.feira={dia,ofertas,gift:g.length?pick(g).n:null,giftOk:false};save();
}
function feiraOk(){if(!S.feira||S.feira.dia!=today())feiraNova();return S.feira}
const cardBy=n=>CARDS.find(c=>c.n==n);
function feiraPreco(o){const c=cardBy(o.n);return o.m=="ouro"?FEIRA.ouro[c.r][0]*(o.k+1):FEIRA.mui[c.r][0]}
function feiraMax(o){const c=cardBy(o.n);return(o.m=="ouro"?FEIRA.ouro:FEIRA.mui)[c.r][1]}
function feiraBadge(){const f=feiraOk();return f.gift&&!f.giftOk}
function feiraNav(){const b=document.querySelector('#nav button[data-p="pgFeira"]');if(!b)return;
 let d=b.querySelector(".bdg");if(feiraBadge()){if(!d)b.insertAdjacentHTML("beforeend",`<div class="bdg g">!</div>`)}else if(d)d.remove()}
function feiraFalta(){const n=new Date(),a=new Date(Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate()+1)),m=Math.max(0,Math.round((a-n)/60000));
 return m>=60?`${Math.floor(m/60)}h ${m%60}min`:`${m}min`}
function feiraTile(c,extra,botao){
 const st=S.col[c.n],R=RAR[c.r],mx=st.lv>=R.max,need=mx?0:UPG[c.r][st.lv-1][0];
 return`<div class="fo"><div class="fart"><canvas width="160" height="200" data-c="${c.n}"></canvas>${extra||""}</div>
 <div class="pb ${mx||st.cp>=need?"full":""}"><div style="width:${mx?100:Math.min(100,st.cp/need*100)}%"></div><span>${mx?"MÁX":st.cp+"/"+need}</span></div>${botao}</div>`}
function renderFeira(){
 const f=feiraOk(),el=$("pgFeira");
 let h=`<div class="ttl">FEIRA DO PAJÉ</div><div class="fsub">Novas ofertas em <b>${feiraFalta()}</b></div>`;
 if(f.gift){const c=cardBy(f.gift);
  h+=`<div class="parch fgift">${feiraTile(c,`<div class="fqt">×${FEIRA.gift}</div>`,"")}<div class="fgtx"><div class="disp" style="font-size:20px;color:#3a2414;text-shadow:none">Presente do dia</div>
  <div style="font-weight:800">${FEIRA.gift} cópias de ${c.n}</div>
  <button class="btn g" id="fGift" ${f.giftOk?"disabled":""}>${f.giftOk?"Volte amanhã":"Pegar grátis"}</button></div></div>`}
 h+=`<div class="fsec">Cartas por ouro</div><div class="fgrid">`;
 f.ofertas.forEach((o,i)=>{if(o.m!="ouro")return;h+=feiraOffer(o,i)});
 h+=`</div><div class="fsec">Oferta do Encantado</div><div class="fgrid">`;
 f.ofertas.forEach((o,i)=>{if(o.m!="mui")return;h+=feiraOffer(o,i)});
 h+=`</div><div class="note">Cartas por ouro ficam mais caras a cada cópia comprada no dia. Só aparecem cartas já liberadas que ainda podem evoluir. As ofertas mudam todo dia às 21h (horário de Brasília).</div>`;
 el.innerHTML=h;
 el.querySelectorAll("canvas[data-c]").forEach(cv=>{const c=cardBy(cv.dataset.c);cv.getContext("2d").drawImage(cardCanvas(c,S.col[c.n].lv),0,0);
  cv.parentElement.onclick=()=>cardModal(c,S.deck.includes(c.n))});
 if($("fGift"))$("fGift").onclick=()=>{if(f.giftOk)return;S.col[f.gift].cp+=FEIRA.gift;f.giftOk=true;save();sfx("up");toast(`+${FEIRA.gift} cópias de ${f.gift}`);renderPage()};
 el.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>feiraCompra(+b.dataset.buy));
 feiraNav();
}
function feiraOffer(o,i){
 const c=cardBy(o.n),mx=feiraMax(o),fim=o.k>=mx,p=feiraPreco(o),moeda=o.m=="ouro"?"i_ouro":"i_mui",tem=o.m=="ouro"?S.gold:S.mui;
 const bt=fim?`<button class="btn" disabled>Esgotado</button>`:`<button class="btn ${o.m=="ouro"?"y":"p"} fbuy" data-buy="${i}" ${tem>=p?"":"disabled"}><img class="ico" src="img/${moeda}.webp"> ${p.toLocaleString("pt-BR")}</button>`;
 return feiraTile(c,`<div class="fqt">${mx-o.k}/${mx}</div>`,bt)}
function feiraCompra(i){
 const f=feiraOk(),o=f.ofertas[i];if(!o||o.k>=feiraMax(o))return;
 const p=feiraPreco(o),key=o.m=="ouro"?"gold":"mui";
 if(S[key]<p){sfx("err");toast(o.m=="ouro"?"Ouro insuficiente":"Muiraquitãs insuficientes");return}
 S[key]-=p;S.col[o.n].cp++;o.k++;save();sfx("chest");toast(`+1 ${o.n}`);renderPage();
}
// ---------- integração com o menu ----------
(function(){
 const b=document.querySelector('#nav button[data-p="pgFeira"]');
 if(b){b.querySelector(".ni").innerHTML=SVG_FEIRA;
  b.onclick=()=>{navPage="pgFeira";document.querySelectorAll("#nav button").forEach(x=>x.classList.toggle("on",x==b));document.querySelectorAll(".page").forEach(p=>p.classList.toggle("on",p.id==navPage));renderPage()}}
})();
const _renderPageF=renderPage;
renderPage=function(){_renderPageF();if(navPage=="pgFeira")renderFeira();feiraNav()};
