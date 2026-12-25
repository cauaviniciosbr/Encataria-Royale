// Cartas vivas: personagem animado dentro da carta e brilho das raras
"use strict";
const LIVE_SCALE = 3; // pixels por ponto da carta: fica nítida em tela de celular
// anima a carta neste canvas até ele sair da tela; tocar faz o personagem atacar
function liveCard(canvas, c, lv) {
  canvas.width = CARD_W * LIVE_SCALE;
  canvas.height = CARD_H * LIVE_SCALE;
  const g = canvas.getContext("2d"),
    t0 = performance.now();
  let hitAt = t0 + 700,
    n = 0;
  canvas.onclick = e => {
    if (performance.now() - hitAt < 450) return;
    e.stopPropagation();
    hitAt = performance.now() + WINDUP * 1000;
    n++;
  };
  const frame = now => {
    if (!canvas.isConnected || !canvas.offsetParent) return; // carta fechada: para sozinho
    if (now - hitAt > 2600) {
      hitAt = now + WINDUP * 1000;
      n++;
    }
    const t = Math.max(0, now - t0) / 1000;
    g.setTransform(LIVE_SCALE, 0, 0, LIVE_SCALE, 0, 0);
    g.clearRect(0, 0, CARD_W, CARD_H);
    paintCardFace(g, c, lv, () => liveArt(g, c, t, beatAt((now - hitAt) / 1000), n));
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
function liveArt(g, c, t, beat, n) {
  const im = spriteOf(c, "e"),
    cx = ART.x + ART.w / 2;
  if (!im) {
    // feitiço: a cena respira
    const art = IM["card_" + slug(c.n)];
    if (art) drawSpellArt(g, art, 1.07 + 0.05 * Math.sin(t * 1.4));
  } else {
    const h = artBox(im, 13)[1],
      ground = ART.y + ART.h / 2 + h / 2 + 4;
    g.fillStyle = "#0005";
    g.beginPath();
    g.ellipse(cx, ground - 1, h * 0.36, h * 0.07, 0, 0, 7);
    g.fill();
    const leap = beat && STRIKES[c.n] ? STRIKES[c.n].go * (beat.b - 0.4 * beat.a) : 0;
    drawActor(g, c, false, { t, beat, n }, cx + leap, ground, h);
  }
  // pontos de luz subindo, na cor da raridade
  const count = { Comum: 0, Rara: 5, Épica: 9, Lendária: 14 }[c.r];
  g.fillStyle = c.r == "Lendária" ? "#fff0b0" : "#fff";
  for (let i = 0; i < count; i++) {
    const p = (t * (0.16 + (i % 4) * 0.05) + i * 0.29) % 1;
    g.globalAlpha = Math.sin(p * Math.PI) * 0.85;
    g.beginPath();
    g.arc(ART.x + ((i * 47) % ART.w) + Math.sin(t * 1.6 + i) * 4, ART.y + ART.h * (1 - p), 0.9 + (i % 3) * 0.5, 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
}
// faixa de luz que passa pelas Épicas e Lendárias. O atraso segue o relógio: refazer a tela não reinicia o brilho
const SHINE = { Épica: ["epica", 5.2], Lendária: ["lendaria", 3.4] };
function shineHtml(c) {
  if (!SHINE[c.r]) return "";
  const [cls, every] = SHINE[c.r],
    offset = (CARDS.indexOf(c) * 0.37) % every;
  return `<i class="shine ${cls}" style="--go:-${(((performance.now() / 1000) % every) + offset).toFixed(2)}s"></i>`;
}
