// Encantaria Royale — Início: carrega imagens e abre o menu
"use strict";
preload().then(()=>{for(const k in cardCache)delete cardCache[k];$("loading").style.display="none";renderPage()});
