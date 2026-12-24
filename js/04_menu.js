// Encantaria Royale — Menu: navegação, cartas, baús e Pajé
"use strict";
// =====================================================================
// MENU
// =====================================================================
let navPage="pgBattle";
document.querySelectorAll("#nav button").forEach(b=>b.onclick=()=>{navPage=b.dataset.p;document.querySelectorAll("#nav button").forEach(x=>x.classList.toggle("on",x==b));document.querySelectorAll(".page").forEach(p=>p.classList.toggle("on",p.id==navPage));renderPage()});
function renderPage(){topbar();if(navPage=="pgBattle")renderLobby();if(navPage=="pgCards")renderCards();if(navPage=="pgPaje")renderPaje()}
function fmt(ms){if(ms<=0)return"Pronto";const s=Math.ceil(ms/1000),h=s/3600|0,m=(s%3600)/60|0,ss=s%60;return h?`${h}h ${m}m`:m?`${m}m ${ss}s`:`${ss}s`}
const chestMs=k=>CHESTS[k].h*3600*1000/(S.fast?360:1);
function speedCost(sl){const left=sl.t+chestMs(sl.k)-Date.now();const hrs=Math.ceil(left/(chestMs(sl.k))*CHESTS[sl.k].h-1e-9);return Math.max(0,hrs)*3}
function chestModal(i){
 const sl=S.slots[i],ch=CHESTS[sl.k],left=sl.t+chestMs(sl.k)-Date.now();
 if(left<=0)return openChest(i);
 const cost=speedCost(sl);
 const rng=ch.c.map(([r,n,p])=>`${n}× ${r}${p<1?" ("+Math.round(p*100)+"%)":""}`).join(" · ");
 $("mChestBox").innerHTML=`<h3>${ch.n}</h3><canvas id="mcv" width="160" height="110" style="width:160px"></canvas><div style="font-size:13px;margin:6px 0">${ch.gold} ouro · ${rng}</div><div style="font-weight:800">Abre em ${fmt(left)}</div>
 <div class="mrow"><button class="btn p" id="spd" ${S.mui<cost?"disabled":""}>Abrir agora · 💚 ${cost}</button><button class="btn" id="mcx">Fechar</button></div><div class="note">3 Muiraquitãs por hora restante.</div>`;
 chestDraw($("mcv").getContext("2d"),sl.k,80,65,40);
 $("mChest").classList.add("on");
 $("mcx").onclick=()=>$("mChest").classList.remove("on");
 $("spd").onclick=()=>{S.mui-=cost;save();$("mChest").classList.remove("on");openChest(i)};
}
function rollCards(rar,n,ai){
 // só cartas desbloqueadas; se não houver da raridade, cai para a de baixo
 const order=["Lendária","Épica","Rara","Comum"];let r=rar;
 if(r=="Lendária"&&ai<2)r="Épica";
 let pool=[];for(let k=order.indexOf(r);k<order.length;k++){pool=CARDS.filter(c=>c.r==order[k]&&c.a<=ai+1);if(pool.length)break}
 const out={};for(let i=0;i<n;i++){const c=pool[Math.random()*pool.length|0];out[c.n]=(out[c.n]||0)+1}return out;
}
function openChest(i){
 const sl=S.slots[i],ch=CHESTS[sl.k],ai=arenaOf(S.tro);S.slots[i]=null;
 const got={};for(const [r,n,p] of ch.c){if(Math.random()<p){const o=rollCards(r,n,ai);for(const k in o)got[k]=(got[k]||0)+o[k]}}
 const list=Object.entries(got).sort((a,b)=>["Comum","Rara","Épica","Lendária"].indexOf(C(a[0]).r)-["Comum","Rara","Épica","Lendária"].indexOf(C(b[0]).r));
 S.gold+=ch.gold;
 let muiG=0;const reveal=[];
 for(const [n,q] of list){const c=C(n),st=S.col[n];
  if(st.lv>=RAR[c.r].max){muiG+=q*RAR[c.r].conv;reveal.push([n,q,"conv"])}else{st.cp+=q;reveal.push([n,q])}}
 S.mui+=muiG;save();$("mChest").classList.remove("on");
 // animação de revelação
 const co=$("chestOpen");co.classList.add("on");let step=-1;
 const show=()=>{step++;
  if(step==0){$("coTitle").textContent=ch.n;$("coCard").innerHTML="<canvas width='240' height='200' id='coc'></canvas>";const g=$("coc").getContext("2d");let o=0;const an=()=>{g.clearRect(0,0,240,200);chestDraw(g,sl.k,120,120,60,o);o=Math.min(1,o+.08);if(o<1)requestAnimationFrame(an)};an();$("coInfo").innerHTML=`🪙 +${ch.gold} ouro`;return}
  if(step<=reveal.length){const [n,q,cv]=reveal[step-1],c=C(n);$("coTitle").innerHTML=`<span style="color:${RAR[c.r].col}">${c.r}</span>`;$("coCard").innerHTML="";const cc=cardCanvas(c,S.col[n].lv);const cl=document.createElement("canvas");cl.width=160;cl.height=200;cl.getContext("2d").drawImage(cc,0,0);$("coCard").appendChild(cl);
   $("coInfo").innerHTML=`${n} <span style="color:#ffd45a">×${q}</span>${cv?`<br><small>nível máximo → 💚 +${q*RAR[c.r].conv}</small>`:""}`;return}
  co.classList.remove("on");co.onclick=null;renderPage();};
 co.onclick=show;show();
}

// ---------- cartas ----------
let selDeckSlot=-1;
function statsOf(c,lv){const m=lvMult(c,lv),o=[];
 if(c.hp)o.push(["Vida",Math.round(c.hp*m)]);if(c.dmg)o.push([c.t=="s"?"Dano em área":"Dano",Math.round(c.dmg*m)+(c.aoe?" (área)":"")]);if(c.heal)o.push(["Cura",Math.round(c.heal*m)]);
 if(c.hs&&c.dmg)o.push(["Velocidade de ataque",c.hs+" s"]);if(c.rg)o.push(["Alcance",c.rg<1.5?"Corpo a corpo":c.rg]);if(c.sp)o.push(["Movimento",{slow:"Lenta",med:"Média",fast:"Rápida",vfast:"Muito rápida"}[c.sp]]);
 if(c.tg)o.push(["Alvos",{g:"Terrestres",a:"Ar e terra",B:"Construções"}[c.tg]]);if(c.ct>1)o.push(["Quantidade","×"+c.ct]);if(c.life)o.push(["Duração",c.life+" s"]);if(c.rad)o.push(["Raio",c.rad]);return o}
function cardModal(c,inDeck){
 const st=S.col[c.n],R=RAR[c.r],mx=st.lv>=R.max,ul=unlocked(c);const up=mx?null:UPG[c.r][st.lv-1];
 const can=ul&&!mx&&st.cp>=up[0]&&S.gold>=up[1];
 $("mCardBox").innerHTML=`<h3 style="color:${R.col}">${c.n}</h3><div style="font-size:12px;opacity:.8">${c.r} · Nível ${st.lv}/${R.max}</div><canvas id="mcc" width="160" height="200" style="width:120px;margin:8px auto;display:block"></canvas>
 <div style="font-size:13px">${c.d}</div><div class="stats">${statsOf(c,st.lv).map(([a,b])=>`<div><b>${a}</b>${b}</div>`).join("")}</div>
 ${ul?(mx?"<div>Nível máximo</div>":`<div style="font-size:12px">Próximo nível: ${st.cp}/${up[0]} cópias · 🪙 ${up[1]}</div>`):`<div>🔒 Desbloqueia na Arena ${c.a}</div>`}
 <div class="mrow">${ul&&!mx?`<button class="btn g" id="mUp" ${can?"":"disabled"}>Evoluir · 🪙 ${up?up[1]:0}</button>`:""}
 ${ul?(inDeck?`<button class="btn y" id="mSw">Trocar</button>`:(selDeckSlot>=0?`<button class="btn y" id="mUse">Colocar no deck</button>`:`<button class="btn y" id="mUse">Usar</button>`)):""}<button class="btn" id="mX">Fechar</button></div>`;
 $("mcc").getContext("2d").drawImage(cardCanvas(c,st.lv),0,0);
 $("mCard").classList.add("on");$("mX").onclick=()=>$("mCard").classList.remove("on");
 if($("mUp"))$("mUp").onclick=()=>{st.cp-=up[0];S.gold-=up[1];st.lv++;save();toast(`${c.n} subiu para o nível ${st.lv}!`);$("mCard").classList.remove("on");renderPage()};
 if($("mSw"))$("mSw").onclick=()=>{selDeckSlot=S.deck.indexOf(c.n);$("mCard").classList.remove("on");renderCards();toast("Escolha na coleção a carta que entra")};
 if($("mUse"))$("mUse").onclick=()=>{if(selDeckSlot<0){toast("Escolha no deck a carta que sai");$("mCard").classList.remove("on");pendingIn=c.n;return}
  S.deck[selDeckSlot]=c.n;selDeckSlot=-1;save();$("mCard").classList.remove("on");renderCards()};
}
let pendingIn=null;
$("pgCards").addEventListener("click",e=>{if(!pendingIn)return;const dg=$("dg");if(!dg||!dg.contains(e.target))return;const i=[...dg.children].indexOf(e.target.closest(".cc"));if(i<0)return;e.stopPropagation();S.deck[i]=pendingIn;pendingIn=null;save();$("mCard").classList.remove("on");renderCards()},true);
// ---------- pajé ----------
// dia local do aparelho (antes era UTC: no Brasil o dia "virava" às 21h)
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
