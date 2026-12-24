// Encantaria Royale — v5: botão de desistir da partida e voltar ao menu
"use strict";
const SVG_FLAG=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3v19" stroke="#f3e2bd" stroke-width="2.4" stroke-linecap="round"/><path d="M6 4h12l-3 4 3 4H6z" fill="#fff" stroke="#2a170a" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
(function quitUI(){
 $("bv").insertAdjacentHTML("beforeend",`<button id="quitBtn" aria-label="Desistir da partida">${SVG_FLAG}</button>`);
 $("app").insertAdjacentHTML("beforeend",`<div class="modal" id="mQuit"><div class="mbox"><h3>Desistir da partida?</h3><div id="quitTxt" style="font-weight:700;font-size:14px;line-height:1.4"></div>
  <div class="mrow"><button class="btn g" id="quitNo">Continuar jogando</button><button class="btn r" id="quitYes">Desistir</button></div></div></div>`);
 $("quitBtn").onclick=e=>{e.stopPropagation();if(!G||G.over)return;G.pause5=true;
  $("quitTxt").innerHTML=G.tut?"Você sai do tutorial e volta ao menu. Dá para refazer depois nas Configurações.":
   G.event?"Conta como derrota no Arraial, mas você não perde troféus.":"Conta como <b>derrota</b>: você perde os troféus desta partida.";
  $("mQuit").classList.add("on")};
 const close=()=>{$("mQuit").classList.remove("on");if(G)G.pause5=false};
 $("quitNo").onclick=close;$("mQuit").addEventListener("click",e=>{if(e.target.id=="mQuit")close()});
 $("quitYes").onclick=()=>{$("mQuit").classList.remove("on");if(!G||G.over)return;G.pause5=false;
  if(G.tut){tutEnd(false);G.over=true;$("battle").classList.remove("on");$("menu").classList.add("on");cancelAnimationFrame(raf);G=null;renderPage();return}
  finish(false,"Desistência")};
})();
// enquanto a pergunta está aberta, a partida fica parada
const _update5q=update;
update=function(dt){if(G&&G.pause5)return;_update5q(dt)};
// celular deitado: pausa a partida enquanto o aviso de girar estiver na tela
const rotMQ=window.matchMedia("(orientation:landscape) and (max-height:500px) and (pointer:coarse)");
const _update5r=update;
update=function(dt){if(G&&rotMQ.matches)return;_update5r(dt)};
