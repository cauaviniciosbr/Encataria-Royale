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

// T: tempo da animação · ak: 0 a 1 do ataque (-1 fora dele)
function drawStripBody(g, kind, im, w, h, T, ak, moving, alpha) {
  const s = ak >= 0 ? Math.sin(ak * Math.PI) : 0;
  switch (kind) {
    case "cobra": {
      // a cabeça balança, o enrolado fica no chão; no bote a parte de cima avança
      const A = w * 0.07,
        sp = moving ? 7 : 3;
      g.scale(1, 1 + Math.sin(T * 2) * 0.025 - s * 0.04);
      rows(g, im, w, h, 26, v => {
        const up = Math.pow(1 - v, 1.6);
        return A * up * Math.sin(T * sp - v * 4) + (moving ? A * 0.5 * v * Math.sin(T * 9 + v * 7) : 0) + s * w * 0.3 * up * up;
      });
      break;
    }
    case "boitata": {
      // onda de fogo correndo pelo corpo
      g.translate(s * 10, 0);
      cols(g, im, w, h, 28, v => h * 0.07 * Math.sin(v * 7 - T * 6));
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = alpha * (0.18 + 0.12 * Math.sin(T * 13));
      cols(g, im, w * 1.04, h * 1.04, 14, v => h * 0.07 * Math.sin(v * 7 - T * 6));
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = alpha;
      break;
    }
    case "fantasma": {
      // flutua; o pano tremula da cintura para baixo
      g.translate(s * 12, Math.sin(T * 2.2) * 3);
      g.scale(1 + s * 0.22, 1 - s * 0.08);
      g.globalAlpha = alpha * (0.86 + 0.14 * Math.sin(T * 3));
      rows(g, im, w, h, 22, v => w * 0.06 * v * v * Math.sin(T * 4 - v * 5));
      g.globalAlpha = alpha;
      break;
    }
    case "cacto": {
      // balança preso pela base; ao atirar dá um tranco
      g.scale(1 + s * 0.08, 1 - s * 0.07);
      rows(g, im, w, h, 20, v => w * 0.05 * Math.pow(1 - v, 2) * Math.sin(T * 1.6));
      break;
    }
    case "altar": {
      // pulsa e as velas tremulam
      const p = 1 + Math.max(0, s) * 0.06;
      g.scale(p, p);
      g.drawImage(im, -w / 2, -h, w, h);
      g.globalCompositeOperation = "lighter";
      for (const [fx, fy, ph] of [
        [-0.3, -0.62, 0],
        [-0.08, -0.86, 1.7],
        [0.24, -0.66, 3.1],
        [0.38, -0.5, 4.4]
      ]) {
        const f = 0.55 + 0.45 * Math.sin(T * 11 + ph) * Math.sin(T * 7.3 + ph * 2);
        const gr = g.createRadialGradient(fx * w, fy * h, 0, fx * w, fy * h, 9);
        gr.addColorStop(0, `rgba(255,200,90,${0.55 * f})`);
        gr.addColorStop(1, "rgba(255,140,40,0)");
        g.fillStyle = gr;
        g.fillRect(fx * w - 9, fy * h - 9, 18, 18);
      }
      g.globalCompositeOperation = "source-over";
      break;
    }
  }
}
