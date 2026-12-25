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
    if (P) m = m.rotate((q.r || 0) / D + (p.rest || 0)).scale(q.sx ?? 1, q.sy ?? 1);
    return (done[p.id] = m);
  };
  return mat;
}
// st: o que o corpo está fazendo. t: relógio · walk: 0 a 1 e ph: fase do passo · beat: golpe (ver 08_golpes.js)
// n: número do golpe · hurt: 0 a 1 do tranco ao levar dano · fall: 0 a 1 caindo no campo · die: segundos caído
function drawRig(g, name, back, st, x, y, height, { flip = false, tint, alpha } = {}) {
  const rig = RIGS[name][back ? "b" : "f"],
    size = rigMetrics(rig),
    sc = height / size.h,
    base = g.getTransform(),
    P = rigPose(name, rig.kind, st, size.h / 100),
    body = P.root || NO_MOVE,
    side = flip != LOOKS_LEFT.has(name) ? -1 : 1;
  // "root" mexe no corpo inteiro a partir do chão: salto, giro, achatar e esticar
  const mat = poseMatrices(
    rig,
    P,
    new DOMMatrix()
      .translate(x, y)
      .scale(side * sc, sc)
      .translate(body.x, body.y)
      .rotate(body.r / D)
      .scale(body.sx, body.sy)
      .translate(0, -size.ground)
  );
  g.save();
  if (alpha != null) g.globalAlpha = alpha;
  rig.order = rig.order || [...rig.parts].sort((a, b) => a.z - b.z); // de trás para a frente
  for (const p of rig.order) {
    let im = RIGIMG[p.img];
    if (!im) continue;
    if (rig.kind == "quad" && !back && /^leg[CD]/.test(p.id)) im = tinted(im, "escura"); // patas do lado de lá
    g.setTransform(base.multiply(mat(p)));
    g.drawImage(tinted(im, tint), -p.piv[0], -p.piv[1]);
  }
  g.restore();
}
// desenhados olhando para a esquerda; os outros, para a direita ou de frente
const LOOKS_LEFT = new Set(["Mula-sem-Cabeça", "Surucucu", "Boitatá", "Assombração"]);

// ---------- poses ----------
const D = Math.PI / 180,
  ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const NO_MOVE = { r: 0, x: 0, y: 0, sx: 1, sy: 1 };
// junta os movimentos de cada peça; tudo se soma, então andar, bater e levar dano podem acontecer juntos
function poseMaker(unit) {
  const P = {},
    part = id => (P[id] = P[id] || { ...NO_MOVE });
  return {
    P,
    R: (id, deg) => (part(id).r += deg * D), // giro em graus (positivo: sentido do relógio)
    // deslocamento em % da altura do personagem
    T(id, x, y) {
      const q = part(id);
      q.x += x * unit;
      q.y += y * unit;
    },
    S(id, sx, sy) {
      const q = part(id);
      q.sx *= sx;
      q.sy *= sy;
    }
  };
}
// nomes dos braços: a maioria usa armA/armB; o Lobisomem, up/fore. A fica à esquerda da tela
const ARMS = { garras: { A1: "upA", A2: "foreA", B1: "upB", B2: "foreB" } },
  ARMS_DEFAULT = { A1: "armA1", A2: "armA2", B1: "armB1", B2: "armB2" };
const LEGLESS = new Set(["iara", "bird", "quadstatic"]);

function rigPose(name, kind, st, unit) {
  const m = poseMaker(unit);
  m.arm = ARMS[kind] || ARMS_DEFAULT;
  // abre (positivo) ou fecha (negativo) os dois braços, espelhados
  m.arms = (upper, fore) => {
    m.R(m.arm.A1, upper);
    m.R(m.arm.B1, -upper);
    m.R(m.arm.A2, fore);
    m.R(m.arm.B2, -fore);
  };
  if (st.die != null) {
    poseDie(m, kind, st.die);
    return m.P;
  }
  const w = st.walk || 0,
    b = st.beat;
  poseIdle(m, kind, st.t || 0, 1 - w);
  if (w > 0) poseWalk(m, name, kind, st.ph || 0, w * (b ? 1 - Math.max(b.a, b.b) : 1));
  if (b) (ATTACKS[name] || ATTACKS.padrao)(m, b, st.n || 0);
  if (st.hurt) poseHurt(m, kind, st.hurt);
  if (st.fall) poseFall(m, kind, st.fall);
  return m.P;
}
function poseIdle(m, kind, t, calm) {
  const { R, T, S } = m,
    br = Math.sin(t * 3);
  S("root", 1 - br * 0.008, 1 + br * 0.012); // respiração
  R("head", br * 1.5);
  m.arms(4 + br * 2, -4);
  if (kind == "garras") {
    m.arms(4, -2);
    R("legA1", 6);
    R("legA2", -6);
    R("legB1", -6);
    R("legB2", 6);
  }
  R("hair", Math.sin(t * 2) * 2);
  R("hat", Math.sin(t * 2.3) * 1.5);
  R("jaw", Math.max(0, Math.sin(t * 1.3)) * 3);
  R("tail", Math.sin(t * 2.5) * 8);
  for (let i = 0; i < 3; i++) R("tail" + i, Math.sin(t * 2.4 - i * 0.7) * (6 + i * 3));
  R("earA", Math.sin(t * 1.7) * 4);
  R("earB", -Math.sin(t * 1.9) * 4);
  R("flame", Math.sin(t * 9) * 2.5);
  S("flame", 1 + Math.sin(t * 11) * 0.03, 1 + Math.sin(t * 7) * 0.05);
  R("armAP", Math.sin(t * 2) * 4);
  R("armBP", -Math.sin(t * 2) * 4);
  if (kind == "bird") {
    const f = Math.sin(t * 14) * calm;
    R("wingA", f * 28);
    R("wingB", -f * 28);
    T("root", 0, f * 1.5);
    R("legA1", br * 6);
    R("legB1", -br * 6);
  }
  if (kind.startsWith("quad")) {
    R("neck", br * 2);
    R("head", br * 1.5);
  }
}
// jeito de andar: peso do corpo (sobe e desce), balanço do tronco e abertura do passo
const GAIT = {
  Mapinguari: { bob: 3.4, sway: 9, step: 17 },
  "Corpo-Seco": { bob: 1.2, sway: 6, step: 15, drag: true },
  Curupira: { bob: 2.6, sway: 3, step: 27 },
  Lobisomem: { bob: 2.6, sway: 6, step: 14 },
  "Boto-cor-de-rosa": { bob: 2, sway: 5, step: 20 },
  Cuca: { bob: 2.2, sway: 6, step: 20 }
};
const GAIT_DEFAULT = { bob: 1.8, sway: 3, step: 20 };
function poseWalk(m, name, kind, ph, w) {
  const { R, T, S } = m,
    s = Math.sin(ph) * w,
    c = Math.cos(ph) * w,
    up = Math.abs(Math.cos(ph)) * w,
    gait = GAIT[name] || GAIT_DEFAULT;
  if (kind == "bird") {
    const f = Math.sin(ph * 1.6) * w;
    R("wingA", f * 38);
    R("wingB", -f * 38);
    T("root", 0, f * 2.2);
    R("torso", 6 * w);
    R("tail0", f * 8);
    return;
  }
  if (kind.startsWith("quad")) {
    // galope: diagonais juntas, o corpo balança para a frente e para trás
    R("legA1", s * 26);
    R("legA2", -Math.max(0, c) * 32);
    R("legB1", -s * 26);
    R("legB2", -Math.max(0, -c) * 32);
    R("legC1", -s * 21);
    R("legC2", -Math.max(0, -c) * 32);
    R("legD1", s * 21);
    R("legD2", -Math.max(0, c) * 32);
    T("root", 0, -up * (kind == "quad" ? 3 : 4));
    R("root", s * (kind == "quad" ? 3 : 4));
    R("tail0", s * 20);
    R("neck", -s * 6);
    R("head", -s * 6);
    return;
  }
  if (kind == "saci") {
    const hop = Math.abs(Math.sin(ph)) * w,
      low = w - hop;
    T("root", 0, -hop * 9);
    S("root", 1 + low * 0.07, 1 - low * 0.09);
    R("legA2", low * 26);
    R("legA1", -low * 10);
    R("hat", -hop * 10);
    m.arms(hop * 32, hop * 12);
    R("torso", s * 5);
    return;
  }
  if (!LEGLESS.has(kind)) {
    const knee = kind == "garras" ? 16 : 32,
      bend = kind == "fogo" ? -1 : 1;
    const legs = [
      ["A", s, c],
      ["B", -s, -c]
    ];
    for (const [L, swing, lift] of legs) {
      const lazy = gait.drag && L == "B" ? 0.35 : 1; // perna arrastada
      R(`leg${L}1`, swing * gait.step * lazy);
      R(`leg${L}2`, Math.max(0, lift) * knee * bend * lazy);
      T(`leg${L}1`, 0, -Math.max(0, lift) * 2.2 * lazy);
    }
    R("footA", s * 10);
    R("footB", -s * 10);
    T("root", 0, -up * gait.bob);
    R("root", s * gait.sway * 0.35);
  }
  if (kind == "iara") {
    T("root", 0, -Math.abs(s) * 2);
    for (let i = 0; i < 3; i++) R("tail" + i, Math.sin(ph - i * 0.9) * (7 + i * 4) * w);
  } else {
    R("tail0", s * 15);
    R("tail1", s * 10);
  }
  R("torso", s * gait.sway);
  R("head", -s * gait.sway);
  // os braços vão ao contrário das pernas
  R(m.arm.A1, -s * 24);
  R(m.arm.B1, -s * 24);
  R(m.arm.A2, -10 * w - Math.max(0, -s) * 18);
  R(m.arm.B2, 10 * w + Math.max(0, s) * 18);
  R("hair", -s * 6);
  R("tail", s * 16);
  R("flame", -s * 5);
  S("flame", 1, 1 + up * 0.08);
}
// tranco ao levar dano
function poseHurt(m, kind, h) {
  m.S("root", 1 + 0.07 * h, 1 - 0.09 * h);
  m.R("torso", (kind.startsWith("quad") ? -4 : -9) * h);
  m.R("head", -14 * h);
  m.arms(28 * h, 12 * h);
  m.R("wingA", 34 * h);
  m.R("wingB", -34 * h);
  m.R("hat", -14 * h);
  m.R("tail0", 18 * h);
}
// caindo no campo: braços abertos e pernas encolhidas
function poseFall(m, kind, f) {
  m.arms(95 * f, 18 * f);
  if (!LEGLESS.has(kind)) {
    m.R("legA1", 16 * f);
    m.R("legB1", -16 * f);
    m.R("legA2", 20 * f);
    m.R("legB2", kind.startsWith("quad") ? 20 * f : -20 * f);
  }
  m.R("wingA", 40 * f);
  m.R("wingB", -40 * f);
  m.R("hat", -12 * f);
  m.R("hair", -10 * f);
  m.S("flame", 1, 1 + 0.35 * f);
}
function poseDie(m, kind, t) {
  const { R, T, S } = m,
    knees = ease(clamp(t / 0.22)), // primeiro os joelhos cedem, depois o corpo tomba e quica
    d = Math.pow(clamp((t - 0.12) / 0.42), 2),
    bounce = t > 0.54 ? Math.sin(clamp((t - 0.54) / 0.26) * Math.PI) : 0;
  if (kind == "bird") {
    R("root", 78 * d);
    T("root", -14 * d, -14 * d - 5 * bounce);
    R("wingA", -60 * d + 40 * knees);
    R("wingB", 60 * d - 40 * knees);
    R("head", 30 * d);
    return;
  }
  const quad = kind.startsWith("quad");
  S("root", 1 + 0.06 * knees * (1 - d), 1 - 0.1 * knees * (1 - d));
  R("root", (quad ? -74 : -86) * d + 7 * bounce);
  T("root", quad ? 0 : 18 * d, (quad ? -16 : -13) * d);
  R("head", 16 * knees - 38 * d);
  if (!LEGLESS.has(kind)) {
    R("legA1", 18 * knees + 14 * d);
    R("legB1", -10 * knees + 22 * d);
    R("legA2", -26 * knees * (1 - d * 0.6));
  }
  m.arms(70 * d + 15 * knees, 12 * d - 8 * bounce);
  R("tail0", -40 * d);
  R("tail", -40 * d);
  R("jaw", 25 * d);
  R("hat", -40 * d);
  S("flame", 1 - d * 0.95, 1 - d * 0.95);
}
