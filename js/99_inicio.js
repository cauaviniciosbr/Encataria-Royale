// Início: carrega imagens e fontes e abre o menu
"use strict";
// o canvas não espera as fontes: sem isto as primeiras cartas sairiam com a letra errada
const loadFonts = () => Promise.all(['16px "Lilita One"', "800 14px Nunito"].map(f => document.fonts.load(f, "Axé"))).catch(() => {});
Promise.all([preload(), loadFonts()]).then(() => {
  $("loading").style.display = "none";
  renderPage();
});
