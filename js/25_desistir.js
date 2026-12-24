// Desistir da partida
"use strict";
$("quitBtn").onclick = e => {
  e.stopPropagation();
  if (!G || G.over) return;
  G.paused = true;
  $("quitTxt").innerHTML = G.tut
    ? "Você sai do tutorial e volta ao menu. Dá para refazer depois nas Configurações."
    : G.event
      ? "Conta como derrota no Arraial, mas você não perde troféus."
      : "Conta como <b>derrota</b>: você perde os troféus desta partida.";
  openModal("mQuit");
};
function resumeBattle() {
  closeModal("mQuit");
  if (G) G.paused = false;
}
$("quitNo").onclick = resumeBattle;
$("mQuit").addEventListener("click", e => {
  if (e.target.id == "mQuit") resumeBattle();
});
$("quitYes").onclick = () => {
  resumeBattle();
  if (!G || G.over) return;
  if (G.tut) {
    endTutorial();
    exitBattle();
  } else finish(false, "Desistência");
};
