// Animação dos personagens de peça única: a imagem é cortada em tiras e cada tira se desloca
"use strict";
const STRIP_ANIM = {
  Surucucu: "cobra",
  "Cobra-Norato": "cobra",
  Boitatá: "boitata",
  Assombração: "fantasma",
  "Enxame de Anhangás": "fantasma",
  Mandacaru: "cacto",
  Encruzilhada: "altar"
};
// tiras horizontais (fn recebe v: 0 no topo, 1 na base; devolve deslocamento x)
function rows(g, im, w, h, N, fn) {
  const ih = im.height / N;
  for (let i = 0; i < N; i++) {
    const v = (i + 0.5) / N;
    g.drawImage(im, 0, i * ih, im.width, ih + 1, -w / 2 + fn(v), -h + (i * h) / N, w, h / N + 0.7);
  }
}
// tiras verticais (fn recebe v: 0 à esquerda, 1 à direita; devolve deslocamento y)
function cols(g, im, w, h, N, fn) {
  const iw = im.width / N;
  for (let i = 0; i < N; i++) {
    const v = (i + 0.5) / N;
    g.drawImage(im, i * iw, 0, iw + 1, im.height, -w / 2 + (i * w) / N, -h + fn(v), w / N + 0.7, h);
  }
}
// largura e altura na tela, no máximo 1,5 vez mais larga que alta
function stripSize(c, im) {
  let h = c.t == "b" ? (c.n == "Encruzilhada" ? 34 : 48) : c.sz * 4.6,
    w = (h * im.width) / im.height;
  if (w > h * 1.5) {
    w = h * 1.5;
    h = (w * im.height) / im.width;
  }
  return [w, h];
}

// T: tempo da animação · beat: golpe em andamento (ver 08_golpes.js) ou null
function drawStripBody(g, name, im, w, h, T, beat, moving, alpha) {
  const { a, b, o } = beat || NO_BEAT,
    dir = LOOKS_LEFT.has(name) ? -1 : 1; // para que lado a imagem olha
  switch (STRIP_ANIM[name]) {
    case "cobra": {
      // a cabeça balança e o enrolado fica no chão. A Surucucu dá o bote para a frente; a Cobra-Norato se ergue e cai com o peso
      const big = name == "Cobra-Norato",
        A = w * 0.07 * (1 - Math.max(a, b)),
        sp = moving ? 7 : 3;
      g.scale(
        1 + (big ? -0.06 * a + 0.12 * b : 0.1 * a - 0.02 * b),
        1 + Math.sin(T * 2) * 0.025 + (big ? 0.2 * a - 0.2 * b : -0.16 * a - 0.1 * b) + o * 0.05
      );
      const reach = w * (big ? -0.1 * a + 0.34 * b : -0.24 * a + 0.58 * b + 0.06 * o);
      rows(g, im, w, h, 26, v => {
        const up = Math.pow(1 - v, 1.6);
        return (
          A * up * Math.sin(T * sp - v * 4) +
          (moving ? w * 0.035 * v * Math.sin(T * 9 + v * 7) : 0) +
          dir * reach * up +
          w * 0.1 * a * Math.sin(v * 9)
        );
      });
      break;
    }
    case "boitata": {
      // onda de fogo correndo pelo corpo; no golpe ele se encolhe, acende e estica cuspindo a chama
      const wave = h * (0.07 + 0.07 * a + 0.05 * b),
        glow = 0.18 + 0.12 * Math.sin(T * 13) + 0.45 * b + 0.15 * a,
        fn = v => {
          const head = dir < 0 ? 1 - v : v;
          return wave * Math.sin(v * 7 - T * 6) - h * 0.3 * a * head * head + h * 0.14 * b * head;
        };
      g.scale(1 - 0.14 * a + 0.13 * b, 1 + 0.12 * a - 0.08 * b);
      cols(g, im, w, h, 28, fn);
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = alpha * glow;
      cols(g, im, w * 1.04, h * 1.04, 14, fn);
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = alpha;
      break;
    }
    case "fantasma": {
      // flutua; o pano tremula da cintura para baixo. No susto encolhe e depois incha de uma vez
      const boo = name == "Assombração" ? 0.42 : 0.24;
      g.translate(0, Math.sin(T * 2.2) * 3 - h * 0.08 * a);
      g.scale(1 - 0.17 * a + boo * b + 0.05 * o, 1 - 0.12 * a + boo * 0.8 * b - 0.05 * o);
      g.rotate(dir * (-0.16 * a + 0.2 * b));
      g.globalAlpha = alpha * Math.min(1, 0.86 + 0.14 * Math.sin(T * 3) + b);
      rows(g, im, w, h, 22, v => w * (0.06 + 0.06 * b) * v * v * Math.sin(T * (4 + 14 * b) - v * 5) - dir * w * 0.16 * b * v * v);
      g.globalAlpha = alpha;
      break;
    }
    case "cacto": {
      // balança preso pela base; ao atirar os espinhos incha e volta como mola
      g.scale(1 + 0.17 * b - 0.1 * o, 1 - 0.13 * b + 0.12 * o);
      rows(g, im, w, h, 20, v => w * 0.05 * Math.pow(1 - v, 2) * Math.sin(T * 1.6) + w * 0.1 * o * (1 - v));
      break;
    }
    case "altar": {
      // as velas tremulam e crescem quando ele chama as assombrações
      const p = 1 + 0.12 * b + 0.05 * o,
        call = 1 + 0.7 * b;
      g.scale(p, p);
      g.drawImage(im, -w / 2, -h, w, h);
      g.globalCompositeOperation = "lighter";
      for (const [fx, fy, ph] of [
        [-0.3, -0.62, 0],
        [-0.08, -0.86, 1.7],
        [0.24, -0.66, 3.1],
        [0.38, -0.5, 4.4]
      ]) {
        const f = 0.55 + 0.45 * Math.sin(T * 11 + ph) * Math.sin(T * 7.3 + ph * 2),
          r = 9 * call;
        const gr = g.createRadialGradient(fx * w, fy * h, 0, fx * w, fy * h, r);
        gr.addColorStop(0, `rgba(255,200,90,${Math.min(1, 0.55 * f * call)})`);
        gr.addColorStop(1, "rgba(255,140,40,0)");
        g.fillStyle = gr;
        g.fillRect(fx * w - r, fy * h - r, r * 2, r * 2);
      }
      g.globalCompositeOperation = "source-over";
      break;
    }
  }
}
const NO_BEAT = { a: 0, b: 0, o: 0 };

// ---------- o mesmo desenho para arena, cartas e laboratório ----------
// st: estado do corpo (ver drawRig) · devolve a altura desenhada
function drawActor(g, c, back, st, x, y, height, opt = {}) {
  if (RIGS[c.n]) {
    drawRig(g, c.n, back, st, x, y, height, opt);
    return height * 1.02;
  }
  const im = spriteOf(c, back ? "p" : "e"),
    { flip, alpha = 1, tint } = opt;
  if (!im) return 0;
  const w = (height * im.width) / im.height,
    hurt = st.hurt || 0,
    fall = st.fall || 0;
  g.save();
  g.globalAlpha = alpha;
  g.translate(x, y);
  if (!!flip != LOOKS_LEFT.has(c.n)) g.scale(-1, 1);
  if (st.die != null) stripDie(g, STRIP_ANIM[c.n], st.die, w, height);
  g.scale(1 + 0.1 * hurt - 0.08 * fall, 1 - 0.14 * hurt + 0.14 * fall);
  g.rotate(-0.12 * hurt);
  drawStripBody(g, c.n, tinted(im, tint), w, height, st.t || 0, st.beat, (st.walk || 0) > 0.3, g.globalAlpha);
  g.restore();
  return height;
}
function stripDie(g, kind, t, w, h) {
  const p = clamp(t / 0.9);
  if (kind == "cobra") {
    // estremece e desaba
    g.globalAlpha *= 1 - p * p;
    g.rotate(Math.sin(t * 40) * 0.06 * (1 - p));
    g.scale(1 + p * 0.25, 1 - p * 0.8);
  } else if (kind == "fantasma") {
    // se desfaz subindo
    g.globalAlpha *= 1 - p;
    g.translate(0, -p * 30);
    g.scale(1 + p * 0.7, 1 + p * 0.3);
  } else if (kind == "boitata") {
    // apaga piscando
    g.globalAlpha *= (1 - p) * (0.6 + 0.4 * Math.sin(t * 40));
    g.scale(1 - p * 0.3, 1 - p * 0.5);
  } else {
    // construção racha e afunda
    g.globalAlpha *= 1 - p;
    g.translate(Math.sin(t * 90) * 2 * (1 - p), p * h * 0.4);
    g.scale(1, 1 - p * 0.4);
  }
}
