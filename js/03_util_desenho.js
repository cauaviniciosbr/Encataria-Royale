// Encantaria Royale — Utilidades de desenho (contorno, retângulo arredondado)
"use strict";
// =====================================================================
// DESENHO DE PERSONAGENS (arte provisória original, vetorial)
// =====================================================================
const OUT="#1a120c";
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
// s = raio base, t = tempo de animação, atk = 0..1 golpe, side: 1 inimigo
// moldura da carta
const cardCache={};
