// Golpes: o movimento de ataque de cada personagem, com preparação, impacto e recuo
"use strict";
// Tempo do golpe em segundos; o impacto é sempre no zero
const WINDUP = 0.2, // preparação
  HOLD = 0.08, // o corpo segura a pose do impacto: é o que dá peso
  RECOVER = 0.34;
// s: segundos em relação ao impacto · a: 0 a 1 da preparação · b: 0 a 1 do golpe · o: balanço que sobra depois
function beatAt(s) {
  if (s < -WINDUP || s > HOLD + RECOVER) return null;
  const snap = 0.06; // do fim da preparação até o impacto
  const a = s < -snap ? 1 - Math.pow(1 - (s + WINDUP) / (WINDUP - snap), 3) : s < 0 ? 1 - Math.pow((s + snap) / snap, 2) : 0;
  const b = s < -snap ? 0 : s < 0 ? Math.pow((s + snap) / snap, 2) : s < HOLD ? 1 : 1 - ease((s - HOLD) / RECOVER);
  const o = s > HOLD ? Math.sin((s - HOLD) * 24) * Math.exp(-(s - HOLD) * 9) : 0;
  return { s, a, b, o };
}
// giro no próprio eixo; nunca fica fino como papel
function spinAt(s, from, to, turns) {
  const c = Math.cos(ease(clamp((s - from) / (to - from))) * Math.PI * 2 * turns);
  return (c < 0 ? -1 : 1) * Math.max(0.3, Math.abs(c));
}
const LADO = [
  { me: "B", you: "A", d: -1 },
  { me: "A", you: "B", d: 1 }
];

// m.R(peça, graus), m.T(peça, x%, y%), m.S(peça, sx, sy), m.arms(braço, antebraço) abre os dois
// "root" é o corpo inteiro preso no chão · n: número do golpe, para alternar os lados
const ATTACKS = {
  padrao(m, { a, b, o }) {
    m.R(m.arm.B1, -140 * a + 40 * b);
    m.R(m.arm.B2, -30 * a);
    m.R("torso", -8 * a + 12 * b + 4 * o);
  },
  // chute alto com o pé virado; o cabelo acende
  Curupira(m, { a, b, o }) {
    m.R("root", 6 * a - 14 * b);
    m.T("root", 0, 2 * a - 7 * b);
    m.S("root", 1 + 0.06 * a, 1 - 0.09 * a + 0.05 * b);
    m.R("legB1", 26 * a - 88 * b);
    m.R("legB2", 62 * a - 6 * b);
    m.R("legA1", -8 * a + 14 * b);
    m.R("legA2", 14 * a);
    m.R("armA1", 34 * a + 78 * b);
    m.R("armA2", 20 * a + 14 * b);
    m.R("armB1", -46 * a + 30 * b);
    m.R("armB2", -30 * a);
    m.R("head", -4 * a + 12 * b + 5 * o);
    m.R("flame", 16 * a - 20 * b - 9 * o);
    m.S("flame", 1 + 0.22 * b, 1 - 0.12 * a + 0.5 * b);
  },
  // patada larga, uma garra de cada vez
  Lobisomem(m, { a, b, o }, n) {
    const L = LADO[n % 2],
      d = L.d;
    m.R("up" + L.me, d * (128 * a - 52 * b));
    m.R("fore" + L.me, d * (46 * a - 58 * b));
    m.R("up" + L.you, -d * (34 * a + 30 * b));
    m.R("fore" + L.you, -d * 26 * a);
    m.R("torso", d * (13 * a - 17 * b - 5 * o));
    m.T("root", -d * 3 * b, 3 * a - 3 * b);
    m.S("root", 1 + 0.05 * a, 1 - 0.07 * a + 0.05 * b);
    m.R("head", -d * (8 * a - 12 * b));
    m.S("head", 1 + 0.16 * b, 1 + 0.16 * b);
    m.R("earA", -26 * a - 14 * b);
    m.R("earB", 26 * a + 14 * b);
    m.R("tail", d * (34 * a - 30 * b));
  },
  // ergue os ramos e benze
  Benzedeira(m, { s, a, b }) {
    m.arms(-14 * a + 122 * b, -58 * a + 22 * b);
    const shake = Math.sin(s * 46) * 22 * b;
    m.R("armAP", shake);
    m.R("armBP", -shake);
    m.R("head", 9 * a - 9 * b);
    m.S("root", 1 + 0.04 * a - 0.02 * b, 1 - 0.06 * a + 0.05 * b);
  },
  // rodopio de dança que termina num tapa, chapéu no ar
  "Boto-cor-de-rosa"(m, { s, a, b, o }) {
    m.S("root", spinAt(s, -0.19, 0.0, 1), 1 + 0.05 * a);
    m.T("root", 0, -5 * a);
    m.arms(48 * a, 40 * a);
    m.R("armB1", -98 * b);
    m.R("armB2", -4 * b + 8 * o);
    m.R("armA1", 40 * b);
    m.R("armA2", 62 * b);
    m.R("torso", 13 * b + 4 * o);
    m.R("legA1", 24 * b);
    m.R("legB1", -10 * b);
    m.T("hat", 0, -9 * a - 3 * b);
    m.R("hat", 18 * b + 12 * o);
    m.R("tail0", 30 * a - 34 * b);
  },
  // agarra com os dois braços e morde, tremendo
  "Corpo-Seco"(m, { s, a, b, o }) {
    m.arms(96 * a, 36 * a);
    m.R("armA1", -78 * b); // no agarrão os dois braços vão para o mesmo lado
    m.R("armA2", -16 * b);
    m.R("armB1", -92 * b);
    m.R("armB2", -10 * b);
    const shiver = Math.sin(s * 95) * 4 * (a + b);
    m.R("torso", -12 * a + 15 * b + shiver);
    m.R("head", -24 * a + 22 * b + 7 * o);
    m.T("head", 0, -2 * a + 4 * b);
    m.R("jaw", 34 * a + 6 * b);
    m.R("legA1", -9 * a + 15 * b);
    m.R("legB1", 9 * a - 9 * b);
  },
  // arremessa a poção por cima do ombro; o frasco volta à mão depois
  Cuca(m, { s, a, b, o }) {
    m.R("armB1", -158 * a - 58 * b);
    m.R("armB2", -48 * a - 6 * b);
    m.R("armA1", 30 * a + 42 * b);
    m.R("armA2", 34 * a);
    m.R("torso", -14 * a + 16 * b + 4 * o);
    m.T("root", 0, 2 * a - 2 * b);
    m.R("head", -9 * a + 5 * b);
    m.R("jaw", 6 * a + 20 * b + Math.abs(o) * 16);
    m.R("hair", 11 * a - 15 * b - 6 * o);
    m.R("legA1", 9 * a - 9 * b);
    m.R("legB1", -6 * a + 13 * b);
    m.R("tail0", 26 * a - 24 * b);
    const flask = s < -0.02 ? 1 : clamp((s - 0.26) / 0.14);
    m.S("armBP", flask, flask);
  },
  // canto: abre os braços, joga a cabeça para trás e a cauda ondula
  Iara(m, { s, a, b }) {
    m.arms(-10 * a + 100 * b, -46 * a + 30 * b);
    m.R("head", 9 * a - 15 * b);
    m.R("torso", 5 * a - 6 * b);
    m.R("hair", -9 * a + 20 * b + Math.sin(s * 26) * 7 * b);
    m.S("root", 1 + 0.05 * a - 0.02 * b, 1 - 0.07 * a + 0.07 * b);
    for (let i = 0; i < 3; i++) m.R("tail" + i, Math.sin(s * 22 - i * 1.1) * (6 + i * 5) * b);
  },
  // lança os braços e puxa com força para si
  Ipupiara(m, { a, b, o }) {
    m.arms(112 * a - 24 * b, -12 * a - 78 * b);
    m.R("torso", 12 * a - 13 * b - 4 * o);
    m.R("head", 11 * a - 17 * b);
    m.R("jaw", 32 * a);
    m.S("root", 1 + 0.08 * b, 1 + 0.05 * a - 0.09 * b);
    m.R("legA1", 9 * a + 13 * b);
    m.R("legB1", -9 * a - 13 * b);
    m.R("tail0", 46 * a - 50 * b);
  },
  // ergue os dois braços e esmaga o chão
  Mapinguari(m, { a, b, o }) {
    m.arms(156 * a - 20 * b, 24 * a - 26 * b);
    m.S("root", 1 - 0.05 * a + 0.13 * b + 0.05 * o, 1 + 0.09 * a - 0.17 * b - 0.06 * o);
    m.T("root", 0, -4 * a);
    m.R("head", -10 * a + 10 * b);
    m.T("head", 0, -1 * a + 4 * b);
    m.R("legA1", 13 * b);
    m.R("legB1", -13 * b);
  },
  // redemoinho: gira no próprio eixo e solta o chute
  "Saci-Pererê"(m, { s, a, b }) {
    const lift = Math.max(a, b);
    m.S("root", spinAt(s, -0.2, 0.26, 3), 1 + 0.06 * a);
    m.T("root", 0, -11 * lift);
    m.arms(88 * lift, 16 * lift);
    m.R("legA1", 12 * a - 34 * b);
    m.R("legA2", 40 * a);
    m.R("hat", -20 * a + 16 * b);
    m.R("torso", 8 * b);
  },
  // recolhe as asas e solta o assobio com o corpo todo
  "Matinta Pereira"(m, { a, b, o }) {
    m.R("wingA", 52 * a - 62 * b);
    m.R("wingB", -52 * a + 62 * b);
    m.T("root", 0, -7 * a + 4 * b);
    m.R("torso", -9 * a + 9 * b);
    m.R("head", -22 * a + 26 * b + 8 * o);
    m.S("head", 1 + 0.26 * b, 1 + 0.26 * b);
    m.R("tail0", 18 * a - 22 * b);
    m.R("legA1", 14 * b);
    m.R("legB1", 14 * b);
  },
  // empina e desce com as patas da frente
  "Mula-sem-Cabeça"(m, { a, b, o }) {
    m.R("root", 27 * a - 7 * b - 3 * o);
    m.T("root", 5 * a - 5 * b, -7 * a);
    m.S("root", 1 + 0.05 * b, 1 - 0.08 * b);
    for (const L of ["A", "C"]) {
      m.R(`leg${L}1`, (L == "A" ? 46 : 62) * a + 12 * b);
      m.R(`leg${L}2`, -66 * a);
    }
    for (const L of ["B", "D"]) m.R(`leg${L}1`, -25 * a + 6 * b);
    m.R("neck", -6 * a + 15 * b);
    m.S("neck", 1 + 0.12 * b, 1 + 0.22 * b);
    m.R("tail0", -34 * a + 26 * b);
  },
  // recua, abaixa a cabeça e dá a chifrada para cima
  "Bumba-meu-boi"(m, { a, b, o }) {
    m.T("root", -8 * a + 10 * b, -2 * b);
    m.R("root", 4 * a - 9 * b - 3 * o);
    m.S("root", 1 - 0.05 * a + 0.05 * b, 1 - 0.05 * a);
    m.R("head", 27 * a - 30 * b - 8 * o);
    m.T("head", 1 * a + 2 * b, 3 * a - 3 * b);
    m.R("tail0", 26 * a - 40 * b);
    for (const L of ["B", "D"]) m.R(`leg${L}1`, 16 * a - 24 * b); // patas da frente
    for (const L of ["A", "C"]) m.R(`leg${L}1`, -10 * a + 16 * b);
  }
};

// ---------- na arena ----------
// go: quanto o corpo avança para o alvo (px; negativo = recua, para quem atira) · fx: o que aparece no impacto
const STRIKES = {
  Curupira: { go: 7, fx: "arc", col: "#ff8a2a" },
  Lobisomem: { go: 9, fx: "claws", col: "#e8eef8" },
  "Corpo-Seco": { go: 6, fx: "arc", col: "#c8e0a0" },
  "Boto-cor-de-rosa": { go: 6, fx: "star", col: "#ff9ac4" },
  "Saci-Pererê": { go: 8, fx: "swirl", col: "#e8dcc0" },
  Mapinguari: { go: 4, fx: "slam", col: "#c9a878", heavy: true },
  "Mula-sem-Cabeça": { go: 7, fx: "slam", col: "#ff8a2a" },
  "Bumba-meu-boi": { go: 9, fx: "star", col: "#ffd45a", heavy: true },
  Surucucu: { go: 5, fx: "bite", col: "#9aff7a" },
  "Cobra-Norato": { go: 6, fx: "bite", col: "#d8e6ff", heavy: true },
  Assombração: { go: 8, fx: "star", col: "#dfe8f2" },
  "Enxame de Anhangás": { go: 7, fx: "star", col: "#ffb0a0" },
  Iara: { go: -2, fx: "song", col: "#8fe0ff" },
  "Matinta Pereira": { go: -4, fx: "song", col: "#b9a8ff" },
  Ipupiara: { go: -3, fx: "song", col: "#7ad8d0" },
  Cuca: { go: 3 },
  Boitatá: { go: -5 },
  Benzedeira: { go: 0 }
};
// momento do golpe da unidade: esqueletos acertam 0,2 s depois de começar; os outros se preparam antes de a recarga acabar
function unitBeat(u) {
  const done = u.atkT0 == null ? null : beatAt(G.t - u.atkT0 - (RIGS[u.c.n] ? WINDUP : 0));
  if (done || RIGS[u.c.n]) return done;
  return u.locked && u.cd > 0 && u.cd < WINDUP && !(u.stun > 0) ? beatAt(-u.cd) : null;
}
function aimOf(u) {
  const t = G.t - (u.atkT0 ?? -9) < 0.7 ? u.aim : u.tgt || (u.bld ? null : laneTarget(u));
  if (!t) return null;
  const d = dist(t, u) || 1;
  return { t, x: (t.x - u.x) / d, y: (t.y - u.y) / d };
}
// uma vez por golpe, no quadro do impacto: risco do golpe e tranco em quem apanhou
function impactOnce(u, beat, aim) {
  if (!beat || beat.s < 0 || u._impact === u.atkT0) return;
  u._impact = u.atkT0;
  const how = STRIKES[u.c.n];
  if (!how || !how.fx || !aim || u.hp <= 0) return;
  const melee = u.c.rg <= 1.6,
    reach = u.r + (melee ? Math.min(14, dist(u, aim.t) - u.r) * 0.6 : 4);
  G.fx.push({
    k: "strike",
    how: how.fx,
    x: how.fx == "slam" ? u.x + aim.x * 8 : u.x + aim.x * reach,
    y: how.fx == "slam" ? u.y + u.r * 0.5 : u.y + aim.y * reach - u.r * 0.5,
    ang: Math.atan2(aim.y, aim.x),
    r: u.r + (how.heavy ? 9 : 4),
    side: u._n % 2 ? 1 : -1,
    col: how.col,
    t: 0.24,
    T: 0.24
  });
  if (melee) aim.t._kick = { t0: G.t, x: aim.x, y: aim.y, d: (how.heavy ? 6 : 3.5) * (aim.t.tower || aim.t.bld ? 0.4 : 1) };
}
// quanto quem apanhou está deslocado agora
function kickOf(e) {
  const k = e._kick,
    p = k ? (G.t - k.t0) / 0.22 : 1;
  if (p >= 1 || p < 0) return NO_MOVE;
  const v = k.d * (p < 0.2 ? p / 0.2 : 1 - ease((p - 0.2) / 0.8));
  return { x: k.x * v, y: k.y * v };
}
