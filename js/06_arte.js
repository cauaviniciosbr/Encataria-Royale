// Encantaria Royale — Arte do pacote: imagens, telas e desenho do campo
"use strict";
// =====================================================================
// v3 — ARTE DO PACOTE "Encantaria_Royale_Assets"
// (estas funções substituem as da base: a última declaração vale)
// =====================================================================
const sl=n=>n.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"");
const IM={};
const BACKS=new Set(["curupira","corpo_seco","iara","matinta_pereira","cobra_norato","surucucu","enxame_de_anhangas","lobisomem","benzedeira","saci_perere","cuca","ipupiara","boto_cor_de_rosa","mapinguari","mula_sem_cabeca","bumba_meu_boi"]);
const UNITIMG=["curupira","corpo_seco","iara","matinta_pereira","cobra_norato","surucucu","enxame_de_anhangas","mandacaru","lobisomem","assombracao","benzedeira","encruzilhada","saci_perere","cuca","ipupiara","boto_cor_de_rosa","boitata","mapinguari","mula_sem_cabeca","bumba_meu_boi"];
function preload(){
 const list=[];
 for(const c of CARDS)list.push("card_"+sl(c.n));
 for(const u of UNITIMG){list.push("u_"+u+"_f");if(BACKS.has(u))list.push("u_"+u+"_b")}
 list.push("t_totem_f","t_totem_b","t_oca","t_cuca_f","t_cuca_b","t_boto_f","t_boto_b","t_oca_ancestral",
  "c_palha","c_barro","c_arca","c_reliquia","i_balaio","i_ouro","i_mui",
  "v_onda","v_fogo","v_pe","v_fantasma","v_cura","v_redemoinho","p_raio","p_pocao","p_agua","p_espirito","p_rajada",
  "arena_1","arena_2","arena_3","arena_4","arena_5");
 return Promise.all(list.map(k=>new Promise(r=>{const i=new Image();i.onload=()=>{IM[k]=i;r()};i.onerror=()=>r();i.src="img/"+k+".webp"})));
}
const CHESTIMG={palha:"c_palha",barro:"c_barro",arca:"c_arca",reliquia:"c_reliquia"};
const SPELLVFX={"Pisadeira":"v_pe","Caldeirão da Cuca":"v_cura","Vitória-Régia":"v_cura","Mãe-d'Água":"v_onda"};
const UNITPROJ={"Iara":"p_agua","Ipupiara":"p_agua","Cuca":"p_pocao","Boitatá":"v_fogo","Matinta Pereira":"p_espirito","Mandacaru":"p_raio"};
const TOWERSET=[["t_totem","t_oca","p_raio"],["t_totem","t_oca","p_raio"],["t_cuca","t_oca","p_pocao"],["t_boto","t_oca","p_agua"],["t_boto","t_oca_ancestral","p_rajada"]];
const RFRAME={Comum:["#b9b4a6","#6d6a62"],Rara:["#4fb3e8","#1d5f8a"],"Épica":["#c66bf0","#5e2384"],"Lendária":["#ffd45a","#9a6a10"]};

// ---------- cartas ----------
function cardCanvas(c,lv,small){
 const k=c.n+"|"+lv+"|"+!!small;if(cardCache[k])return cardCache[k];
 const W=160,H=200,cv=document.createElement("canvas");cv.width=W;cv.height=H;const g=cv.getContext("2d");
 const [lt,dk]=RFRAME[c.r];
 rr(g,3,3,W-6,H-6,16);g.fillStyle=dk;g.fill();g.lineWidth=5;g.strokeStyle=OUT;g.stroke();
 rr(g,9,9,W-18,H-18,12);g.fillStyle=lt;g.fill();
 // arte
 const spr=IM["u_"+sl(c.n)+"_f"],im=spr||IM["card_"+sl(c.n)];
 g.save();rr(g,14,34,W-28,H-70,10);g.clip();
 const bg=g.createRadialGradient(W/2,H/2-10,10,W/2,H/2-10,90);bg.addColorStop(0,lt);bg.addColorStop(1,dk);g.fillStyle=bg;g.fillRect(14,34,W-28,H-70);
 if(im){const bw=W-28,bh=H-70,pad=spr?10:0;const s=spr?Math.min((bw-pad*2)/im.width,(bh-pad*2)/im.height):Math.max(bw/im.width,bh/im.height);const iw=im.width*s,ih=im.height*s;
  if(spr){g.shadowColor="#0008";g.shadowBlur=6;g.shadowOffsetY=3}
  g.drawImage(im,14+(bw-iw)/2,34+(bh-ih)/2+(spr?4:0),iw,ih)}
 g.restore();rr(g,14,34,W-28,H-70,10);g.lineWidth=3;g.strokeStyle=OUT;g.stroke();
 // nome
 g.textAlign="center";g.font="15px 'Lilita One',sans-serif";g.lineJoin="round";
 let nm=c.n.toUpperCase();let fs=15;while(fs>9){g.font=fs+"px 'Lilita One',sans-serif";if(g.measureText(nm).width<W-24)break;fs--}
 g.lineWidth=4;g.strokeStyle=OUT;g.strokeText(nm,W/2,27);g.fillStyle="#fff7e0";g.fillText(nm,W/2,27);
 // custo
 g.save();g.translate(W-26,50);g.beginPath();g.arc(0,0,15,0,7);g.fillStyle="#2a1a10";g.fill();g.lineWidth=3;g.strokeStyle="#e8c27a";g.stroke();
 g.font="20px 'Lilita One',sans-serif";g.fillStyle="#fff";g.lineWidth=3;g.strokeStyle=OUT;g.strokeText(c.c,0,7);g.fillText(c.c,0,7);g.restore();
 // placa de nível
 g.fillStyle="#ecd6a6";rr(g,W/2-34,H-34,68,24,6);g.fill();g.lineWidth=2.5;g.strokeStyle=OUT;g.stroke();
 g.font="15px 'Lilita One',sans-serif";g.fillStyle="#3a2414";g.fillText("NV. "+(lv||1),W/2,H-16);
 cardCache[k]=cv;return cv;
}
function cardTile(c,inDeck){
 const st=S.col[c.n],R=RAR[c.r],ul=unlocked(c),mx=st.lv>=R.max,need=mx?0:UPG[c.r][st.lv-1][0];
 const d=document.createElement("div");d.className="cc"+(ul?"":" locked")+(ul&&!mx&&st.cp>=need&&S.gold>=UPG[c.r][st.lv-1][1]?" up":"");
 const cv=document.createElement("canvas");cv.width=160;cv.height=200;cv.getContext("2d").drawImage(cardCanvas(c,st.lv),0,0);d.appendChild(cv);
 if(!ul)d.insertAdjacentHTML("beforeend",`<div class="lk"><span>🔒</span>Arena ${c.a}</div>`);
 else d.insertAdjacentHTML("beforeend",`<div class="pb ${mx||st.cp>=need?"full":""}"><div style="width:${mx?100:Math.min(100,st.cp/need*100)}%"></div><span>${mx?"MÁX":st.cp+"/"+need}</span></div>`);
 if(inDeck&&G0.anchorDeck==c.n)d.insertAdjacentHTML("beforeend",`<div class="anctag">⚓</div>`);
 d.onclick=()=>cardModal(c,inDeck);return d;
}
const G0={anchorDeck:null};
function chestDraw(g,k,x,y,s,open=0){const im=IM[CHESTIMG[k]];if(!im)return;const w=s*2.4,h=w*im.height/im.width;g.save();g.translate(x,y);if(open)g.rotate(Math.sin(open*20)*.05*(1-open));g.drawImage(im,-w/2,-h/2-open*10,w,h);g.restore();
 if(open>.6){g.globalAlpha=(open-.6)*2.5;const gr=g.createRadialGradient(x,y,4,x,y,s*2);gr.addColorStop(0,"#fff6c0");gr.addColorStop(1,"#fff6c000");g.fillStyle=gr;g.fillRect(x-s*2,y-s*2,s*4,s*4);g.globalAlpha=1}}
function topbar(){$("tTro").textContent=S.tro;$("tGold").textContent=S.gold.toLocaleString("pt-BR");$("tMui").textContent=S.mui;$("tLv").textContent=S.paje}

// ---------- telas ----------
function renderLobby(){
 const ai=arenaOf(S.tro),A=ARENAS[ai],nx=ARENAS[ai+1];
 $("pgBattle").innerHTML=`
 <div class="parch">
  <div class="balaioBtn" id="goPaje"><img src="img/i_balaio.webp"><span>NV. ${S.paje}</span></div>
  <div class="arenaFrame"><img src="img/arena_${ai+1}.webp"><div class="plaque">ARENA ${ai+1}</div></div>
  <div class="arName">${A.n}${A.fx?" · "+A.fxN:""}</div>
  <div class="trophyBar"><div style="width:${nx?Math.min(100,(S.tro-A.min)/(nx.min-A.min)*100):100}%"></div><span>🏆 ${S.tro}${nx?" / "+nx.min+" · Arena "+(ai+2):" · arena máxima"}</span></div>
  <button class="bigBtn" id="goBattle">BATALHAR</button>
 </div>
 <div class="shelf"><div class="slots" id="slots"></div></div>
 <div class="opts"><label><input type="checkbox" id="fastT" ${S.fast?"checked":""}> Modo teste: baús ÷ 360 (3 h = 30 s)</label>
 <div>Vitórias: ${S.wins} · Relíquia na vitória ${Math.floor(S.wins/100)*100+100} · <span id="resetAll" style="text-decoration:underline;cursor:pointer">apagar progresso</span></div></div>`;
 $("goBattle").onclick=startBattle;$("goPaje").onclick=()=>document.querySelector('#nav button[data-p="pgPaje"]').click();
 $("fastT").onchange=e=>{S.fast=e.target.checked;save();renderLobby()};
 $("resetAll").onclick=()=>{if($("resetAll").dataset.c){S=fresh();save();renderPage()}else{$("resetAll").dataset.c=1;$("resetAll").textContent="toque de novo para confirmar"}};
 renderSlots();
}
function renderSlots(){
 const el=$("slots");if(!el)return;el.innerHTML="";
 S.slots.forEach((s,i)=>{const d=document.createElement("div");d.className="slot";
  if(!s){d.innerHTML="<div class='empty'>vazio</div>"}
  else{const left=s.t+chestMs(s.k)-Date.now();if(left<=0)d.classList.add("ready");
   d.innerHTML=`<div class="cn">${CHESTS[s.k].n.replace("Baú de ","Baú de ").toUpperCase()}</div><img src="img/${CHESTIMG[s.k]}.webp"><div class="tm">${left<=0?"PRONTO!":fmt(left)}</div>`;
   d.onclick=()=>chestModal(i)}
  el.appendChild(d)});
}
function renderCards(){
 const p=$("pgCards");p.innerHTML="";
 const avg=(S.deck.reduce((s,n)=>s+C(n).c,0)/8).toFixed(1);
 p.insertAdjacentHTML("beforeend",`<div class="ttl">BARALHO ATIVO</div><div class="cgrid" id="dg"></div>
 <div class="woodbar">AXÉ MÉDIO: ${avg}</div>${selDeckSlot>=0||pendingIn?`<div class="hint">${selDeckSlot>=0?"Toque numa carta da coleção para trocar":"Toque na carta do baralho que sai"}</div>`:""}
 <div class="banner2">COLEÇÃO</div><div class="parch2"><div class="cgrid" id="cg"></div></div>
 <div class="note">Cartas novas chegam ao subir de arena. Baús só trazem cartas já desbloqueadas.</div>`);
 S.deck.forEach(n=>$("dg").appendChild(cardTile(C(n),true)));
 [...$("dg").children].forEach((el,i)=>{if(i==selDeckSlot)el.classList.add("pick")});
 CARDS.filter(c=>!S.deck.includes(c.n)).sort((a,b)=>(unlocked(b)-unlocked(a))||a.a-b.a||a.c-b.c).forEach(c=>$("cg").appendChild(cardTile(c,false)));
}
function renderPaje(){
 const lv=S.paje,next=PAJE_GOLD[lv],can=S.pajeDay!=today();
 $("pgPaje").innerHTML=`<div class="ttl">PAJÉ</div><div class="parch" style="text-align:center">
 <img src="img/i_balaio.webp" style="width:150px;filter:drop-shadow(0 6px 4px #0006)">
 <div class="disp" style="font-size:26px;color:#3a2414;text-shadow:none">Nível ${lv}</div>
 <div style="font-weight:800;color:#3a2414">Balaio do Pajé: <img class="ico" src="img/i_mui.webp"> ${PAJE_MUI[lv-1]} por dia</div>
 <div class="mrow"><button class="btn g" id="pjClaim" ${can?"":"disabled"}>${can?"Pegar o Balaio":"Volte amanhã"}</button>
 ${lv<10?`<button class="btn y" id="pjUp" ${S.gold>=next?"":"disabled"}>Subir · <img class="ico" src="img/i_ouro.webp"> ${next}</button>`:""}</div></div>
 <table class="pj"><tr><th>Nível</th><th>Ouro</th><th>Muiraquitãs/dia</th></tr>${PAJE_GOLD.map((g,i)=>`<tr class="${i+1==lv?"cur":""}"><td>${i+1}</td><td>${g||"—"}</td><td>${PAJE_MUI[i]}</td></tr>`).join("")}</table>
 <div class="note">Muiraquitãs aceleram baús (3 por hora restante). Cópias além do nível máximo viram Muiraquitãs (Comum 1, Rara 5, Épica 20, Lendária 50).</div>`;
 $("pjClaim").onclick=()=>{S.mui+=PAJE_MUI[lv-1];S.pajeDay=today();save();toast(`+${PAJE_MUI[lv-1]} Muiraquitãs`);renderPage()};
 if($("pjUp"))$("pjUp").onclick=()=>{S.gold-=next;S.paje++;save();renderPage()};
}

// ---------- batalha: posições casadas com o desenho das arenas ----------
const TY={eK:130,eS:166,pS:474,pK:518};   // Ocas no centro do terreiro de terra de cada lado
function startBattle(){
 const ai=arenaOf(S.tro);
 const botPool=shuffle(CARDS.filter(c=>c.a<=ai+1).map(c=>c.n)).slice(0,8);
 const blv=c=>Math.max(1,Math.min(RAR[c.r].max,1+Math.floor(ai*1.3)));
 G={t:0,phase:"normal",clock:180,ents:[],fx:[],parts:[],ai,arena:ARENAS[ai],shake:0,
  p:{axe:5,queue:shuffle([...S.deck]),hand:[],anchor:null,anchorCd:0,crowns:0,lv:n=>S.col[n].lv},
  e:{axe:5,queue:botPool,hand:[],crowns:0,think:3,lv:n=>blv(C(n))},
  sel:-1,drag:null,envT:0,envOn:0,over:false,x2:false};
 for(const s of["p","e"]){const Q=G[s];Q.hand=Q.queue.splice(0,4)}
 const T=G.ents,el=1+(ai>>1);
 T.push(mkTower("p","side",BRX[0],TY.pS,1),mkTower("p","side",BRX[1],TY.pS,1),mkTower("p","king",180,TY.pK,1));
 T.push(mkTower("e","side",BRX[0],TY.eS,el),mkTower("e","side",BRX[1],TY.eS,el),mkTower("e","king",180,TY.eK,el));
 $("menu").classList.remove("on");$("battle").classList.add("on");$("result").classList.remove("on");
 fit();handKey="";renderHand(true);last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
 banner("BATALHA!<small>"+G.arena.n+"</small>",1800);
}
// mão: slot âncora + cartas que giram (4 sem âncora, 3 com âncora)
const nameAt=(P,i)=>i==="A"?P.anchor:P.hand[i];
function renderHand(force){
 const P=G.p;const key=P.hand.join()+"|"+G.sel+"|"+P.hand.map(n=>P.axe>=C(n).c?1:0).join("")+"|"+P.anchor+"|"+Math.ceil(P.anchorCd)+(P.anchor&&P.axe>=C(P.anchor).c);
 if(!force&&key==handKey)return;handKey=key;
 const h=$("hand");h.innerHTML="";
 // âncora
 const a=document.createElement("div");a.className="hc anch"+(G.sel==="A"?" sel":"");
 if(P.anchor){const c=C(P.anchor);if(P.axe<c.c||P.anchorCd>0)a.classList.add("no");
  const cv=document.createElement("canvas");cv.width=160;cv.height=200;cv.getContext("2d").drawImage(cardCanvas(c,P.lv(c.n)),0,0);a.appendChild(cv);
  a.insertAdjacentHTML("beforeend",`<div class="atag">ÂNCORA</div><div class="arel" title="soltar">×</div>`+(P.anchorCd>0?`<div class="cdv">${Math.ceil(P.anchorCd)}</div>`:""));
  a.addEventListener("pointerdown",e=>{if(e.target.classList.contains("arel")){e.stopPropagation();releaseAnchor();return}startDrag(e,"A")})}
 else{a.innerHTML=`<div class="lockbox"><div>🔒</div><b>ÂNCORA</b><small>${G.sel!==-1&&G.sel!=="A"?"toque aqui":"selecione uma carta"}</small></div>`;
  a.onclick=()=>{if(G.sel!==-1&&G.sel!=="A")setAnchor(G.sel)}}
 h.appendChild(a);
 P.hand.forEach((n,i)=>{const c=C(n),d=document.createElement("div");d.className="hc"+(i===G.sel?" sel":"")+(P.axe<c.c?" no":"");
  const cvv=document.createElement("canvas");cvv.width=160;cvv.height=200;cvv.getContext("2d").drawImage(cardCanvas(c,P.lv(n)),0,0);d.appendChild(cvv);
  d.addEventListener("pointerdown",e=>startDrag(e,i));h.appendChild(d)});
 for(let k=P.hand.length;k<4;k++)h.insertAdjacentHTML("beforeend",`<div class="hc ghost"></div>`);
}
function setAnchor(i){const P=G.p;if(P.anchor)return;P.anchor=P.hand.splice(i,1)[0];P.anchorCd=0;G.sel=-1;G0.anchorDeck=P.anchor;banner("⚓ "+P.anchor+"<small>fica sempre na mão · as outras 3 giram</small>",1500);renderHand(true)}
function releaseAnchor(){const P=G.p;if(!P.anchor)return;if(P.hand.length<4)P.hand.push(P.anchor);else P.queue.push(P.anchor);P.anchor=null;G.sel=-1;renderHand(true)}
function startDrag(e,i){
 if(!G||G.over)return;e.preventDefault();
 G.sel=i;G.drag={i,x:e.clientX,y:e.clientY,moved:false,over:false,wx:0,wy:0};renderHand(true);
 const c=C(nameAt(G.p,i)),f=$("fly");f.width=160;f.height=200;f.getContext("2d").drawImage(cardCanvas(c,G.p.lv(c.n)),0,0);
}
function tryDeploy(i,x,y){
 const P=G.p,n=nameAt(P,i);if(!n)return;const c=C(n);
 if(i==="A"&&P.anchorCd>0){banner("<small>Âncora recarregando</small>",700);return}
 if(P.axe<c.c){banner("<small>Axé insuficiente</small>",700);return}
 if(!zoneOK("p",x,y,c)){banner("<small>Não pode jogar aí</small>",700);return}
 x=Math.max(10,Math.min(W-10,x));play("p",i,x,y);G.sel=-1;G.hover=null;renderHand(true);
}
function play(side,i,x,y){
 const Q=G[side],n=nameAt(Q,i),c=C(n),lv=Q.lv(n);Q.axe-=c.c;
 if(i==="A"){Q.anchorCd=5}else{Q.hand.splice(i,1);Q.queue.push(n);Q.hand.splice(i,0,Q.queue.shift())}
 G.fx.push({k:"cost",x,y,t:.9,txt:"-"+c.c,col:side=="p"?"#7af0e0":"#ff8a8a"});
 if(c.t=="s"){const ky=side=="p"?TY.pK:TY.eK;G.fx.push({k:"spellfly",x0:180,y0:ky,x,y,t:.55,T:.55,c,side,lv})}
 else spawnCard(side,c,x,y,lv);
}
function castSpell(F){const {c,side,x,y,lv}=F,m=lvMult(c,lv),R=c.rad*TILE;
 const vk=SPELLVFX[c.n]||(c.col=="#3fd08a"?"v_cura":null);
 G.fx.push({k:"vfx",img:vk,x,y,r:R,t:.8,T:.8,col:c.col});
 for(let i=0;i<22;i++){const a=Math.random()*7;G.parts.push({x:x+Math.cos(a)*R*.5,y:y+Math.sin(a)*R*.5,vx:Math.cos(a)*90,vy:Math.sin(a)*90-30,t:.6,col:c.col,r:3})}
 for(const e of G.ents){if(e.dep>0&&!e.tower)continue;if(Math.hypot(e.x-x,e.y-y)>R+e.r)continue;
  if(c.fx=="heal"){if(e.side==side&&!e.tower)e.hp=Math.min(e.max,e.hp+c.heal*m);continue}
  if(e.side==side)continue;
  hurt(e,e.tower?c.dmg*m*.35:c.dmg*m);
  if(c.fx=="stun"&&!e.tower)e.stun=c.dur;if(c.fx=="slow")e.slow=c.dur;
  if(c.fx=="push"&&!e.tower&&!e.bld){const d=Math.hypot(e.x-x,e.y-y)||1;e.x+=(e.x-x)/d*30;e.y+=(e.y-y)/d*30}}
 if(c.fx!="heal")G.shake=.15;
}
function fire(u,t){
 const c=u.c||{},rng=u.tower?u.rg:c.rg*TILE,dmgv=u.dmg;
 if(c.heal){for(const a of G.ents)if(a.side==u.side&&!a.tower&&!a.bld&&Math.hypot(a.x-u.x,a.y-u.y)<3*TILE)a.hp=Math.min(a.max,a.hp+c.heal*lvMult(c,u.lv));
  G.fx.push({k:"vfx",img:"v_cura",x:u.x,y:u.y,r:3*TILE,t:.5,T:.5});return}
 u.atk=.2;
 if(rng>1.6*TILE||u.tower){const img=u.tower?(u.kind=="king"?"p_espirito":TOWERSET[G.ai][2]):(UNITPROJ[c.n]||null);
  G.fx.push({k:"proj",x:u.x,y:u.y-(u.tower?(u.kind=="king"?20:34):u.air?18:10),tgt:t,t:0,spd:u.tower?420:c.arc?220:300,arc:!!c.arc,img,col:c.proj||c.col||"#fff",dmg:dmgv,aoe:c.aoe?c.aoe*TILE:0,src:u,burn:c.burn})}
 else hitTarget(u,t,dmgv,c.aoe?c.aoe*TILE:0)
}
// ---------- desenho ----------
function drawField(g,A){const im=IM["arena_"+(G.ai+1)];if(im)g.drawImage(im,0,0,W,H);else{g.fillStyle=A.g1;g.fillRect(0,0,W,H)}}
function drawTower(g,t,ai){
 const mine=t.side=="p",set=TOWERSET[ai];
 let key=t.kind=="king"?set[1]:set[0]+(mine?"_b":"_f");const im=IM[key];
 const hgt=t.kind=="king"?(key=="t_oca"?58:78):72;
 g.save();
 const K=t.kind=="king";
 if(!K){g.fillStyle="#0006";g.beginPath();g.ellipse(t.x,t.y+6,22,8,0,0,7);g.fill()}   // a Oca não tem sombra: fica no chão de terra da arte
 let base=t.y+10;
 if(im){let w=hgt*im.width/im.height;if(t.kind=="king"&&w>84){w=84}const h=w*im.height/im.width;
  if(t.hit>0)g.filter="brightness(1.8)";if(t.kind=="king"&&!t.active)g.filter="saturate(.6)";
  if(K)base=t.y+h/2+2;   // Oca centralizada no terreiro (o ponto da torre é o centro do terreiro)
  g.drawImage(im,t.x-w/2,base-h,w,h);g.filter="none";t._h=K?h/2+8:h}
 // marcador do time
 g.fillStyle=mine?"#2f7ae0":"#e03a3a";g.strokeStyle=OUT;g.lineWidth=2;const my=K?base+1:t.y+12;g.beginPath();g.moveTo(t.x-7,my);g.lineTo(t.x+7,my);g.lineTo(t.x,my+7);g.closePath();g.fill();g.stroke();
 if(t.kind=="king"&&!t.active){g.font="bold 13px Nunito,sans-serif";g.fillStyle="#fff";g.strokeStyle=OUT;g.lineWidth=3;g.textAlign="center";g.textAlign="left";const zy=t.y-(t._h||50)+7;g.strokeText("z z",t.x+33,zy);g.fillText("z z",t.x+33,zy)}
 if(t.hp<t.max*.5&&t.max>1&&G&&Math.random()<.12)G.parts.push({x:t.x+(Math.random()-.5)*16,y:t.y-(t._h||60)*.7,vx:0,vy:-22,t:.9,col:"#3338",r:6});
 g.restore();
 if(t.max>1&&G){const w=t.kind=="king"?58:46,y=t.y-(t._h||60)+2;
  g.fillStyle=OUT;rr(g,t.x-w/2-1,y-1,w+2,10,3);g.fill();g.fillStyle=mine?"#3aa8ff":"#ff4040";rr(g,t.x-w/2,y,Math.max(0,w*t.hp/t.max),8,2.5);g.fill();
  g.fillStyle="#fff";g.font="bold 9px Nunito,sans-serif";g.textAlign="center";g.strokeStyle=OUT;g.lineWidth=2.5;const tx=Math.ceil(t.hp);g.strokeText(tx,t.x,y+8);g.fillText(tx,t.x,y+8)}
}
function spriteOf(c,side){const b=sl(c.n);const back=side=="p"&&BACKS.has(b);return IM["u_"+b+(back?"_b":"_f")]||IM["u_"+b+"_f"]}
function drawEnt(g,u){
 if(u.tower)return drawTower(g,u,G.ai);
 const mine=u.side=="p",c=u.c,air=u.air?18:0;
 g.fillStyle="#0006";g.beginPath();g.ellipse(u.x,u.y+u.r*.55,u.r*1.05,u.r*.38,0,0,7);g.fill();
 g.strokeStyle=mine?"#3aa8ffcc":"#ff4040cc";g.lineWidth=2;g.beginPath();g.ellipse(u.x,u.y+u.r*.55,u.r*1.05,u.r*.38,0,0,7);g.stroke();
 let x=u.x,y=u.y-air+(u.bld?0:-Math.abs(Math.sin(u.t*1.2))*2.5);
 if(u.dep>0){y-=u.dep*60;g.globalAlpha=Math.max(.3,1-u.dep)}
 if(u.atk>0&&u.tgt){const d=Math.hypot(u.tgt.x-u.x,u.tgt.y-u.y)||1;x+=(u.tgt.x-u.x)/d*u.atk*22;y+=(u.tgt.y-u.y)/d*u.atk*22}
 const im=spriteOf(c,u.side);
 if(im){let h=u.bld?(c.n=="Encruzilhada"?34:48):c.sz*4.6;let w=h*im.width/im.height;if(w>h*1.5){w=h*1.5;h=w*im.height/im.width}
  g.save();g.translate(x,y+u.r*.55);if(!u.bld&&u.face<0)g.scale(-1,1);
  const sq=u.bld?1:1+Math.sin(u.t*1.2*2)*.03;g.scale(1/sq,sq);
  if(u.hit>0)g.filter="brightness(2.2)";else if(u.stun>0)g.filter="grayscale(.6)";
  g.drawImage(im,-w/2,-h,w,h);g.filter="none";g.restore();u._h=h}
 g.globalAlpha=1;
 const top=y+u.r*.55-(u._h||30);
 if(u.stun>0){g.fillStyle="#ffe14d";g.font="bold 12px sans-serif";g.textAlign="center";g.fillText("✦ ✦",u.x,top-8)}
 if(u.slow>0){g.strokeStyle="#7aff9a";g.lineWidth=2;g.beginPath();g.ellipse(u.x,u.y+u.r*.55,u.r*1.3,u.r*.5,0,0,7);g.stroke()}
 if(u.hp<u.max||u.bld){const w=Math.max(22,u.r*2.6),by=top-6;g.fillStyle=OUT;g.fillRect(u.x-w/2-1,by-1,w+2,6);g.fillStyle=mine?"#3aa8ff":"#ff4040";g.fillRect(u.x-w/2,by,w*Math.max(0,u.hp/u.max),4);
  g.fillStyle=mine?"#1d5f8a":"#9a1a1a";g.beginPath();g.arc(u.x-w/2-5,by+2,5,0,7);g.fill();g.strokeStyle=OUT;g.lineWidth=1;g.stroke();g.fillStyle="#fff";g.font="bold 7px sans-serif";g.textAlign="center";g.fillText(u.lv,u.x-w/2-5,by+4.5)}
 if(u.dep>0&&u.dep<1){g.strokeStyle="#fff";g.lineWidth=2;g.beginPath();g.arc(u.x,u.y,u.r+4,-Math.PI/2,-Math.PI/2+(1-u.dep)*Math.PI*2);g.stroke()}
}
function drawImgRot(g,k,x,y,w,ang){const im=IM[k];if(!im)return false;const h=w*im.height/im.width;g.save();g.translate(x,y);g.rotate(ang);g.drawImage(im,-w*.75,-h/2,w,h);g.restore();return true}
const selName=()=>{const s=G.drag?G.drag.i:G.sel;return s===-1||s==null?null:nameAt(G.p,s)};
function render(){
 const g=ctx,A=G.arena;const dpr=window.devicePixelRatio||1;
 g.setTransform(1,0,0,1,0,0);g.fillStyle="#1d3a1f";g.fillRect(0,0,cv.width,cv.height);
 const sx=G.shake>0?(Math.random()-.5)*8:0,sy=G.shake>0?(Math.random()-.5)*8:0;
 g.setTransform(dpr*scale,0,0,dpr*scale,dpr*(offX+sx*scale),dpr*(offY+sy*scale));
 drawField(g,A);
 for(const r of G.rubble||[]){g.fillStyle="#4a3a2a";for(let i=0;i<8;i++){g.beginPath();g.arc(r.x+Math.cos(i*2.1)*14,r.y+Math.sin(i*1.7)*7,4+(i%3)*2,0,7);g.fill()}}
 drawDeployZone(g);
 const list=[...G.ents].sort((a,b)=>a.y-b.y);
 for(const e of list)if(!e.air)drawEnt(g,e);
 for(const e of list)if(e.air)drawEnt(g,e);
 for(const f of G.fx){
  if(f.k=="proj"){const t=f.tgt;let yy=f.y;if(f.arc){const tot=Math.hypot(t.x-f.x,t.y-f.y);yy-=Math.min(40,tot*.3)}
   const ang=Math.atan2(t.y-f.y,t.x-f.x);
   if(!(f.img&&drawImgRot(g,f.img,f.x,yy,f.img=="p_raio"?30:f.img=="v_fogo"?24:22,f.img=="v_fogo"?ang+Math.PI*.75:ang))){g.fillStyle=f.col;g.strokeStyle=OUT;g.lineWidth=1.5;g.beginPath();g.arc(f.x,yy,f.aoe?5:3.5,0,7);g.fill();g.stroke()}}
  else if(f.k=="spellfly"){const p=1-f.t/f.T,x=f.x0+(f.x-f.x0)*p,y=f.y0+(f.y-f.y0)*p-Math.sin(p*Math.PI)*90;
   const cc=cardCanvas(f.c,1);g.save();g.beginPath();g.arc(x,y,13,0,7);g.clip();g.drawImage(IM["card_"+sl(f.c.n)]||cc,x-15,y-15,30,30);g.restore();g.strokeStyle="#fff";g.lineWidth=2;g.beginPath();g.arc(x,y,13,0,7);g.stroke();
   g.strokeStyle="#ffffff66";g.setLineDash([3,5]);g.beginPath();g.arc(f.x,f.y,f.c.rad*TILE,0,7);g.stroke();g.setLineDash([])}
  else if(f.k=="vfx"){const p=1-f.t/f.T;g.globalAlpha=Math.min(1,f.t/f.T*2);const im=f.img&&IM[f.img];
   if(im){const w=f.r*2.3*(.8+p*.25),h=w*im.height/im.width;g.drawImage(im,f.x-w/2,f.y-h*.62,w,h)}
   else{g.fillStyle=(f.col||"#fff")+"55";g.strokeStyle=f.col||"#fff";g.lineWidth=4;g.beginPath();g.arc(f.x,f.y,f.r*(.6+p*.4),0,7);g.fill();g.stroke()}g.globalAlpha=1}
  else if(f.k=="ring"){const p=1-f.t/f.T;g.globalAlpha=f.t/f.T;g.fillStyle=f.col+"55";g.strokeStyle=f.col;g.lineWidth=3;g.beginPath();g.arc(f.x,f.y,f.r*(.6+p*.4),0,7);g.fill();g.stroke();g.globalAlpha=1}
  else if(f.k=="dmg"){g.globalAlpha=Math.min(1,f.t*2);g.font="bold 10px Nunito,sans-serif";g.textAlign="center";g.strokeStyle=OUT;g.lineWidth=3;g.strokeText(f.txt,f.x,f.y-(.6-f.t)*30);g.fillStyle="#fff";g.fillText(f.txt,f.x,f.y-(.6-f.t)*30);g.globalAlpha=1}
  else if(f.k=="cost"){g.globalAlpha=Math.min(1,f.t*2);g.font="16px 'Lilita One',sans-serif";g.textAlign="center";g.strokeStyle=OUT;g.lineWidth=3;g.strokeText(f.txt,f.x,f.y-(.9-f.t)*30);g.fillStyle=f.col;g.fillText(f.txt,f.x,f.y-(.9-f.t)*30);g.globalAlpha=1}
 }
 for(const p of G.parts){g.globalAlpha=Math.min(1,p.t*2);g.fillStyle=p.col;g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fill()}g.globalAlpha=1;
 if(G.envOn>0){if(A.fx=="rain"){g.strokeStyle="#d8ecff99";g.lineWidth=1.2;for(let i=0;i<90;i++){const x=(i*41+G.t*120)%W,y=(i*67+G.t*520)%H;g.beginPath();g.moveTo(x,y);g.lineTo(x-4,y+12);g.stroke()}}
  if(A.fx=="fog"){g.fillStyle="#d8e2ea55";for(let i=0;i<6;i++){g.beginPath();g.ellipse((i*90+G.t*15)%(W+100)-50,i*110+40,120,50,0,0,7);g.fill()}}
  if(A.fx=="dust"){g.fillStyle="#e8c08a44";g.fillRect(0,0,W,H);for(let i=0;i<40;i++){g.fillStyle="#c8904a88";g.beginPath();g.arc((i*53+G.t*160)%W,(i*97)%H,2,0,7);g.fill()}}}
 // HUD: relógio em placa de madeira, coroas
 g.setTransform(dpr*scale,0,0,dpr*scale,dpr*offX,dpr*offY);
 const tm=Math.max(0,Math.ceil(G.clock)),txt=String(Math.floor(tm/60)).padStart(2,"0")+":"+String(tm%60).padStart(2,"0");
 wood(g,W-84,6,78,38);g.textAlign="center";g.font="22px 'Lilita One',sans-serif";g.strokeStyle=OUT;g.lineWidth=4;g.strokeText(txt,W-45,33);g.fillStyle=G.phase=="sudden"?"#ff7a7a":G.clock<=60?"#ffd45a":"#fff7e0";g.fillText(txt,W-45,33);
 if(G.clock<=60||G.phase=="sudden"){g.fillStyle="#1aa89a";rr(g,W-84,47,78,16,6);g.fill();g.strokeStyle=OUT;g.lineWidth=2;g.stroke();g.fillStyle="#fff";g.font="bold 10px Nunito";g.fillText(G.phase=="sudden"?"MORTE SÚBITA":"AXÉ ×2",W-45,59)}
 // placar: coroa desenhada (emoji não aparece no canvas do iPhone) e número centralizado
 wood(g,6,6,58,26);crownIcon(g,21,19,9);g.textAlign="center";g.textBaseline="middle";g.font="17px 'Lilita One',sans-serif";g.fillStyle="#ff8a8a";g.strokeStyle=OUT;g.lineWidth=3;g.strokeText(G.e.crowns,46,20);g.fillText(G.e.crowns,46,20);g.textBaseline="alphabetic";
 const crown=(x,y,n,col)=>{wood(g,x,y,40,40);crownIcon(g,x+20,y+14,9);g.textAlign="center";g.textBaseline="middle";g.font="16px 'Lilita One',sans-serif";g.fillStyle=col;g.strokeStyle=OUT;g.lineWidth=3;g.strokeText(n,x+20,y+30);g.fillText(n,x+20,y+30);g.textBaseline="alphabetic"};
 crown(W-46,250,G.e.crowns,"#ff8a8a");crown(W-46,350,G.p.crowns,"#7ac8ff");
}
function crownIcon(g,cx,cy,s){g.save();g.translate(cx,cy);g.beginPath();
 g.moveTo(-s,s*.55);g.lineTo(-s,-s*.35);g.lineTo(-s*.5,s*.05);g.lineTo(0,-s*.6);g.lineTo(s*.5,s*.05);g.lineTo(s,-s*.35);g.lineTo(s,s*.55);g.closePath();
 const gr=g.createLinearGradient(0,-s*.6,0,s*.55);gr.addColorStop(0,"#fff0a0");gr.addColorStop(1,"#e8a41a");g.fillStyle=gr;g.fill();g.lineWidth=1.6;g.strokeStyle="#2a170a";g.stroke();
 g.fillStyle="#ff5a5a";for(const x of[-s,0,s]){g.beginPath();g.arc(x,x?-s*.4:-s*.65,s*.17,0,7);g.fill();g.stroke()}g.restore()}
function wood(g,x,y,w,h){const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,"#8a5a30");gr.addColorStop(1,"#5a3818");g.fillStyle=gr;rr(g,x,y,w,h,7);g.fill();g.strokeStyle="#2a180a";g.lineWidth=2.5;g.stroke();g.strokeStyle="#c8945a55";g.lineWidth=1;rr(g,x+3,y+3,w-6,h-6,5);g.stroke()}
function hud(){const a=G.p.axe;$("exfill").style.width=(a*10)+"%";$("exn").textContent=`AXÉ ${Math.floor(a)}/10`;renderHand()}
// bot: escolhe defesa contra o 1º alvo; usa o índice certo da mão
// (a lógica da base continua valendo)

// ---------- boot ----------
$("ancBtn").onclick=()=>{};
document.fonts&&document.fonts.ready.then(()=>{for(const k in cardCache)delete cardCache[k];if($("menu").classList.contains("on"))renderPage()});

setInterval(()=>{if($("menu").classList.contains("on")&&navPage=="pgBattle")renderSlots()},1000);
