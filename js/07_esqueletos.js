// Esqueletos 2D: poses (parado, andar, atacar, dano, morrer) e desenho das peças
"use strict";
const RIGIMG = {};
const RIG_HEIGHT = { "Matinta Pereira": 1.7, "Mula-sem-Cabeça": 1.25, "Bumba-meu-boi": 1.2, Iara: 1.45, Mapinguari: 1.25 }; // altura em relação ao tamanho da carta
const rigHeight = c => c.sz * 4.6 * (RIG_HEIGHT[c.n] || 1.32);
const allRigs = () => Object.values(RIGS).flatMap(r => [r.f, r.b]);
function preloadRigs() {
  const parts = allRigs().flatMap(r => r.parts);
  return Promise.all([...new Set(parts.map(p => p.img))].map(k => loadImage(RIGIMG, k, `img/rig/${k}.webp`))).then(() =>
    parts.forEach(shrinkPart)
  );
}
// peças com "k" são reduzidas uma vez, ao carregar
function shrinkPart(p) {
  const im = RIGIMG[p.img];
  if (!p.k || !im) return;
  const c = document.createElement("canvas");
  c.width = Math.round(im.width * p.k);
  c.height = Math.round(im.height * p.k);
  c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
  p.img += "_menor";
  RIGIMG[p.img] = c;
  p.piv = p.piv.map(v => v * p.k);
  delete p.k;
}
// altura do personagem e posição do chão, medidas na pose de repouso
function rigMetrics(rig) {
  if (rig.metrics) return rig.metrics;
  if (rig.h) return (rig.metrics = { h: rig.h, ground: rig.hip });
  const mat = poseMatrices(rig, null, new DOMMatrix());
  let top = 1e9,
    ground = -1e9;
  for (const p of rig.parts) {
    const im = RIGIMG[p.img];
    if (!im) continue;
    for (const [x, y] of [
      [0, 0],
      [im.width, 0],
      [0, im.height],
      [im.width, im.height]
    ]) {
      const q = mat(p).transformPoint(new DOMPoint(x - p.piv[0], y - p.piv[1]));
      top = Math.min(top, q.y);
      ground = Math.max(ground, q.y);
    }
  }
  return (rig.metrics = { h: ground - top, ground });
}
// devolve uma função que calcula a matriz de cada peça a partir da peça-mãe (P null: repouso, sem giro)
function poseMatrices(rig, P, root) {
  const byId = {},
    done = {};
  for (const p of rig.parts) byId[p.id] = p;
  const mat = p => {
    if (done[p.id]) return done[p.id];
    const q = (P && P[p.id]) || {},
      mom = byId[p.par];
    let m = root;
    if (mom) m = mat(mom).translate(p.at[0] - mom.piv[0], p.at[1] - mom.piv[1]);
    m = m.translate(q.x || 0, q.y || 0);
    if (P) m = m.rotate((q.r || 0) / D + (p.rest || 0)).scale(q.sx || 1, q.sy || 1);
    return (done[p.id] = m);
  };
  return mat;
}
function drawRig(g, name, back, st, x, y, height, { flip = false, filter, alpha } = {}) {
  const rig = RIGS[name][back ? "b" : "f"],
    size = rigMetrics(rig),
    sc = height / size.h,
    base = g.getTransform();
  const P = (rig.kind == "garras" || rig.kind == "fogo" ? poseOriginal : poseBody)(rig.kind, st, back);
  const mat = poseMatrices(
    rig,
    P,
    new DOMMatrix()
      .translate(x, y)
      .scale(flip ? -sc : sc, sc)
      .translate(0, -size.ground)
  );
  g.save();
  if (filter) g.filter = filter;
  if (alpha != null) g.globalAlpha = alpha;
  for (const p of [...rig.parts].sort((a, b) => a.z - b.z)) {
    const im = RIGIMG[p.img];
    if (!im) continue;
    const far = rig.kind == "quad" && !back && /^leg[CD]/.test(p.id); // patas do lado de lá, mais escuras
    if (far) g.filter = (filter && filter != "none" ? filter + " " : "") + "brightness(.7)";
    g.setTransform(base.multiply(mat(p)));
    g.drawImage(im, -p.piv[0], -p.piv[1]);
    if (far) g.filter = filter || "none";
  }
  g.restore();
}

// ---------- poses ----------
// st: {mode:"idle"|"walk"|"atk"|"hit"|"die", t: segundos, ph: fase do passo, k: 0 a 1 do golpe}
// cada peça recebe r (giro), x,y (deslocamento) e sx,sy (escala)
const D = Math.PI / 180,
  ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
// Curupira ("fogo") e Lobisomem ("garras")
function poseOriginal(kind, st, back) {
  const P = {},
    R = (id, a) => (P[id] = Object.assign(P[id] || {}, { r: ((P[id] && P[id].r) || 0) + a * D })),
    T = (id, x, y) => (P[id] = Object.assign(P[id] || {}, { x, y })),
    S = (id, sx, sy) => (P[id] = Object.assign(P[id] || {}, { sx, sy }));
  const lob = kind == "garras",
    sgn = back ? -1 : 1;
  const tt = st.t || 0;
  // respiração
  const br = Math.sin(tt * 3);
  T("torso", 0, br * 1.2);
  R("head", br * 1.5);
  R("armA1", 3 + br * 2);
  R("armB1", -3 - br * 2);
  R("upA", 8 + br * 2);
  R("upB", -8 - br * 2);
  R("foreA", -6);
  R("foreB", 6);
  R("flame", Math.sin(tt * 9) * 2.5);
  S("flame", 1 + Math.sin(tt * 11) * 0.03, 1 + Math.sin(tt * 7) * 0.05);
  R("tail", Math.sin(tt * 2.5) * 8);
  R("earA", Math.sin(tt * 1.7) * 4);
  R("earB", -Math.sin(tt * 1.9) * 4);
  if (lob) {
    R("legA1", 6);
    R("legA2", -6);
    R("legB1", -6);
    R("legB2", 6);
  }
  if (st.mode == "walk") {
    const ph = st.ph,
      s = Math.sin(ph),
      c = Math.cos(ph);
    const sw = lob ? 12 : 20,
      kn = lob ? 16 : 34;
    // pernas: a que avança dobra o joelho e sobe
    R("legA1", s * sw);
    R("legA2", -Math.max(0, c) * kn * (lob ? -1 : 1));
    T("legA1", 0, -Math.max(0, c) * 6);
    R("legB1", -s * sw);
    R("legB2", -Math.max(0, -c) * kn * (lob ? -1 : 1));
    T("legB1", 0, -Math.max(0, -c) * 6);
    // tronco sobe e desce duas vezes por ciclo, gira levemente
    T("torso", 0, -Math.abs(c) * 5 + 3);
    R("torso", s * 3);
    R("head", -s * 3);
    // braços balançam ao contrário das pernas
    R("armA1", -s * 24);
    R("armA2", -12 - Math.max(0, -s) * 18);
    R("armB1", -s * 24);
    R("armB2", 12 + Math.max(0, s) * 18);
    R("upA", -s * 22);
    R("foreA", -14 - Math.max(0, s) * 20);
    R("upB", -s * 22);
    R("foreB", 14 + Math.max(0, -s) * 20);
    R("tail", s * 16);
    R("flame", -s * 3);
    S("flame", 1, 1 + Math.abs(c) * 0.04);
  }
  if (st.mode == "atk") {
    const k = st.k;
    const wind = clamp(k / 0.38),
      hit = clamp((k - 0.38) / 0.18),
      rec = clamp((k - 0.56) / 0.44);
    const a = ease(wind) * (1 - ease(rec)),
      b = hit * (1 - ease(rec));
    if (!lob) {
      // Curupira: ergue o braço B e desce num golpe, corpo acompanha
      R("armB1", -150 * a + 165 * b);
      R("armB2", -30 * a + 10 * b);
      R("armA1", 25 * a - 20 * b);
      R("torso", -8 * a + 14 * b);
      T("torso", 0, -6 * a + 4 * b);
      R("head", -6 * a + 8 * b);
      R("legA1", -8 * a + 6 * b);
      R("legB1", 10 * a - 6 * b);
      R("flame", -5 * a + 6 * b);
      S("flame", 1 + 0.08 * b, 1 + 0.12 * b);
    } else {
      // Lobisomem: arma as duas garras, abre o peito e corta em X; cabeça avança
      R("upA", 70 * a - 110 * b);
      R("foreA", 40 * a - 30 * b);
      R("upB", -70 * a + 110 * b);
      R("foreB", -40 * a + 30 * b);
      T("torso", 0, 6 * a - 8 * b);
      R("head", -6 * a);
      S("head", 1 - 0.05 * a + 0.12 * b, 1 - 0.05 * a + 0.12 * b);
      T("head", 0, -4 * a + 8 * b);
      R("earA", -20 * a);
      R("earB", 20 * a);
      R("tail", 30 * a - 20 * b);
      R("legA1", -6 * a);
      R("legB1", 6 * a);
    }
  }
  if (st.mode == "hit") {
    const h = Math.sin(clamp(st.t / 0.25) * Math.PI);
    R("torso", -10 * h * sgn);
    T("torso", 0, 4 * h);
    R("head", -14 * h);
    R("armA1", 20 * h);
    R("armB1", -20 * h);
    R("upA", 25 * h);
    R("upB", -25 * h);
  }
  if (st.mode == "die") {
    const d = ease(clamp(st.t / 0.7));
    R("torso", -80 * d);
    T("torso", -10 * d, 40 * d);
    R("head", -30 * d);
    R("legA1", 40 * d);
    R("legB1", 10 * d);
    R("legA2", -30 * d);
    R("armA1", 60 * d);
    R("armB1", -70 * d);
    R("upA", 70 * d);
    R("upB", -60 * d);
    R("tail", -40 * d);
    S("flame", 1 - d, 1 - d);
  }
  return P;
}
// os outros 11: biped, iara, saci, bird, quad e quadstatic
function poseBody(kind, st) {
  const P = {},
    R = (id, a) => {
      P[id] = P[id] || {};
      P[id].r = (P[id].r || 0) + a * D;
    },
    T = (id, x, y) => {
      P[id] = P[id] || {};
      P[id].x = (P[id].x || 0) + x;
      P[id].y = (P[id].y || 0) + y;
    },
    S = (id, sx, sy) => {
      P[id] = P[id] || {};
      P[id].sx = sx;
      P[id].sy = sy;
    };
  const tt = st.t || 0,
    br = Math.sin(tt * 3);
  // repouso
  T("torso", 0, br * 1.2);
  R("head", br * 1.5);
  R("armA1", 4 + br * 2);
  R("armB1", -4 - br * 2);
  R("armA2", -4);
  R("armB2", 4);
  R("hair", Math.sin(tt * 2) * 2);
  R("hat", Math.sin(tt * 2.3) * 1.5);
  R("jaw", Math.max(0, Math.sin(tt * 1.3)) * 3);
  for (let i = 0; i < 4; i++) R("tail" + i, Math.sin(tt * 2.4 - i * 0.7) * (6 + i * 3));
  R("armAP", Math.sin(tt * 2) * 4);
  R("armBP", -Math.sin(tt * 2) * 4);
  if (kind == "bird") {
    const f = Math.sin(tt * 14);
    R("wingA", f * 28);
    R("wingB", -f * 28);
    T("torso", 0, f * 4);
    R("legA1", Math.sin(tt * 3) * 6);
    R("legB1", -Math.sin(tt * 3) * 6);
  }
  if (kind == "quad" || kind == "quadstatic") {
    T("torso", 0, br * 1.5);
    R("neck", br * 2);
    R("head", br * 3);
  }
  if (st.mode == "walk") {
    const ph = st.ph,
      s = Math.sin(ph),
      c = Math.cos(ph);
    if (kind == "biped" || kind == "iara" || kind == "saci") {
      if (kind == "biped") {
        R("legA1", s * 20);
        R("legA2", Math.max(0, c) * 30);
        T("legA1", 0, -Math.max(0, c) * 6);
        R("legB1", -s * 20);
        R("legB2", Math.max(0, -c) * 30);
        T("legB1", 0, -Math.max(0, -c) * 6);
        R("footA", s * 8);
        R("footB", -s * 8);
        T("torso", 0, -Math.abs(c) * 5 + 3);
      }
      if (kind == "saci") {
        const hop = Math.abs(Math.sin(ph));
        T("torso", 0, -hop * 14 + 4);
        R("legA2", (1 - hop) * 30);
        R("legA1", -(1 - hop) * 8);
        R("hat", -hop * 8);
        S("torso", 1 + (1 - hop) * 0.04, 1 - (1 - hop) * 0.05);
      }
      if (kind == "iara") {
        T("torso", 0, -Math.abs(s) * 3);
        R("torso", s * 3);
        for (let i = 0; i < 3; i++) R("tail" + i, Math.sin(ph - i * 0.9) * (6 + i * 3));
      }
      R("torso", s * 3);
      R("head", -s * 3);
      R("armA1", -s * 24);
      R("armA2", -10 - Math.max(0, -s) * 16);
      R("armB1", -s * 24);
      R("armB2", 10 + Math.max(0, s) * 16);
      R("hair", -s * 5);
      if (kind != "iara") {
        R("tail0", s * 14);
        R("tail1", s * 10);
      }
    }
    if (kind == "bird") {
      const f = Math.sin(ph * 1.6);
      R("wingA", f * 35);
      R("wingB", -f * 35);
      T("torso", 0, f * 6);
      R("tail0", f * 6);
    }
    if (kind == "quad") {
      // galope: diagonais juntas
      const sw = 24,
        kn = 30;
      R("legA1", s * sw);
      R("legA2", -Math.max(0, c) * kn);
      R("legB1", -s * sw);
      R("legB2", -Math.max(0, -c) * kn);
      R("legC1", -s * sw * 0.8);
      R("legC2", -Math.max(0, -c) * kn);
      R("legD1", s * sw * 0.8);
      R("legD2", -Math.max(0, c) * kn);
      T("torso", 0, -Math.abs(c) * 6 + 3);
      R("torso", s * 3);
      R("tail0", s * 18);
      R("neck", -s * 6);
      R("head", s * 6);
    }
    if (kind == "quadstatic") {
      T("torso", 0, -Math.abs(c) * 7 + 3);
      R("torso", s * 5);
      R("head", -s * 8);
      R("tail0", s * 20);
    }
  }
  if (st.mode == "atk") {
    const k = st.k,
      wind = clamp(k / 0.38),
      hit = clamp((k - 0.38) / 0.18),
      rec = clamp((k - 0.56) / 0.44),
      a = ease(wind) * (1 - ease(rec)),
      b = hit * (1 - ease(rec));
    if (kind == "biped" || kind == "iara" || kind == "saci") {
      R("armB1", -140 * a + 160 * b);
      R("armB2", -30 * a + 10 * b);
      R("armA1", 30 * a - 25 * b);
      R("armA2", 20 * a);
      R("torso", -8 * a + 12 * b);
      T("torso", 0, -5 * a + 4 * b);
      R("head", -6 * a + 8 * b);
      R("jaw", 22 * b + 8 * a);
      R("hat", -6 * a + 6 * b);
      R("legA1", -8 * a + 6 * b);
      R("legB1", 10 * a - 6 * b);
      R("tail0", 25 * a - 20 * b);
    }
    if (kind == "bird") {
      R("wingA", -50 * a + 60 * b);
      R("wingB", 50 * a - 60 * b);
      T("torso", 0, -10 * a + 12 * b);
      R("head", -15 * a + 20 * b);
      S("head", 1 + 0.15 * b, 1 + 0.15 * b);
    }
    if (kind == "quad" || kind == "quadstatic") {
      R("torso", -10 * a + 12 * b);
      T("torso", 0, -10 * a + 6 * b);
      R("legA1", -50 * a + 30 * b);
      R("legB1", -40 * a + 20 * b);
      R("legA2", 60 * a);
      R("head", -15 * a + 20 * b);
      R("neck", -10 * a + 10 * b);
      R("tail0", 30 * a);
    }
  }
  if (st.mode == "hit") {
    const h = Math.sin(clamp(st.t / 0.25) * Math.PI);
    R("torso", -10 * h);
    T("torso", 0, 4 * h);
    R("head", -12 * h);
    R("armA1", 20 * h);
    R("armB1", -20 * h);
    R("wingA", 30 * h);
    R("wingB", -30 * h);
  }
  if (st.mode == "die") {
    const d = ease(clamp(st.t / 0.7));
    if (kind == "bird") {
      R("torso", 120 * d);
      T("torso", 0, 30 * d);
      R("wingA", -60 * d);
      R("wingB", 60 * d);
    } else {
      R("torso", -80 * d);
      T("torso", -10 * d, 40 * d);
      R("head", -30 * d);
      R("legA1", 40 * d);
      R("legB1", 10 * d);
      R("legA2", -30 * d);
      R("armA1", 60 * d);
      R("armB1", -70 * d);
      R("tail0", -40 * d);
      R("jaw", 25 * d);
    }
  }
  return P;
}
