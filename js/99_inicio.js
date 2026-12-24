// Início: carrega as imagens e abre o menu
"use strict";
preload().then(() => {
  clearCardCache();
  $("loading").style.display = "none";
  renderPage();
});
// as cartas são desenhadas com as fontes do jogo: refaz quando elas chegam
if (document.fonts)
  document.fonts.ready.then(() => {
    clearCardCache();
    if (!G) renderPage();
  });
