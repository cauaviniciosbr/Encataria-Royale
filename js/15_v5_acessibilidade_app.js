// Encantaria Royale — v5: acessibilidade (modo daltônico, tremor) e app instalável (PWA)
"use strict";
if(typeof S.cb!="boolean")S.cb=false;   // modo daltônico
if(typeof S.shk!="boolean")S.shk=true;  // tremor de tela
// paleta da zona de deploy: verde/vermelho no padrão; azul/laranja no modo daltônico
function PAL5(){return S.cb?{ok:"rgba(40,150,255,.24)",okLine:"#7cc8ff",okGlow:"#2a9bff",okGrid:"rgba(210,235,255,.18)",okRing:"rgba(60,160,255,.4)",okStroke:"#7cc8ff",bad:"rgba(150,70,0,.45)",badStroke:"#ffa040",badRing:"rgba(255,140,30,.4)"}
 :{ok:"rgba(40,230,150,.22)",okLine:"#8affd2",okGlow:"#2effb0",okGrid:"rgba(200,255,230,.17)",okRing:"rgba(60,255,160,.38)",okStroke:"#5dffb0",bad:"rgba(120,10,20,.42)",badStroke:"#ff4a4a",badRing:"rgba(255,50,50,.38)"}}
// listras diagonais na área proibida: o contraste não depende só da cor
let stripe5=null;
function stripes5(g){if(!stripe5){const c=document.createElement("canvas");c.width=c.height=14;const x=c.getContext("2d");x.strokeStyle="rgba(255,255,255,.16)";x.lineWidth=3;x.beginPath();x.moveTo(-4,18);x.lineTo(18,-4);x.moveTo(10,18);x.lineTo(18,10);x.moveTo(-4,4);x.lineTo(4,-4);x.stroke();stripe5=g.createPattern(c,"repeat")}return stripe5}
// sem tremor de tela quando a opção estiver desligada
const _update5f=update;
update=function(dt){_update5f(dt);if(G&&!S.shk)G.shake=0};

// ===================== CONFIGURAÇÕES: opções novas =====================
const _openSettings5=openSettings;
openSettings=function(){_openSettings5();
 const row=(id,t,s,on)=>`<div class="setRow"><div>${t}<small>${s}</small></div><div class="sw ${on?"on":""}" id="${id}" role="switch" aria-checked="${on}"></div></div>`;
 const lab=$("setLab").closest(".setRow");
 lab.insertAdjacentHTML("beforebegin",row("swCb","Modo daltônico","área de jogo em azul e laranja, com listras",S.cb)+row("swShk","Tremor de tela","desligue se o movimento incomodar",S.shk)+
  `<div class="setRow"><div>Tutorial<small>refaz a primeira partida guiada</small></div><button class="btn g" id="setTut">Refazer</button></div>
   <div class="setRow"><div>Instalar no celular<small id="instTxt">abre como app, em tela cheia</small></div><button class="btn y" id="setInst">Instalar</button></div>`);
 const tog=(id,fn)=>$(id).onclick=()=>{const el=$(id),v=!el.classList.contains("on");el.classList.toggle("on",v);el.setAttribute("aria-checked",v);fn(v);save()};
 tog("swCb",v=>{S.cb=v});tog("swShk",v=>{S.shk=v});
 $("setTut").onclick=()=>{S.tutDone=false;save();$("mSet").classList.remove("on");toast("O tutorial começa na próxima batalha")};
 $("setInst").onclick=installApp;
};
$("gearBtn").onclick=()=>openSettings();

// ===================== APP INSTALÁVEL =====================
let bip5=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();bip5=e});
window.addEventListener("appinstalled",()=>{bip5=null;toast("Encantaria Royale instalado!")});
function installApp(){
 if(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)return toast("O jogo já está instalado");
 if(bip5){bip5.prompt();bip5.userChoice.finally(()=>{bip5=null});return}
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
 const t=$("instTxt");if(t)t.innerHTML=ios?"No Safari: toque em <b>Compartilhar</b> e depois em <b>Adicionar à Tela de Início</b>.":
  location.protocol=="file:"?"Publique a pasta do jogo num site (https) para instalar; aberto do computador não dá.":"No Chrome: menu <b>⋮</b> e depois <b>Instalar app</b> (ou Adicionar à tela inicial).";
}
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol)&&!/^(localhost|127\.)/.test(location.hostname))
 navigator.serviceWorker.register("sw.js").catch(()=>{});
