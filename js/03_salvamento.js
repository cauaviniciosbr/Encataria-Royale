// Salvamento em localStorage["er3"]: valores iniciais, leitura e correção de saves antigos
"use strict";
const SAVE_VERSION = 6;
let S;
function fresh() {
  const col = {};
  for (const c of CARDS) col[c.n] = { lv: 1, cp: 0 };
  return {
    v: SAVE_VERSION,
    name: "Encantado",
    tro: 0,
    gold: 100,
    mui: 0,
    wins: 0,
    relics: 0,
    deck: [...STARTER],
    col,
    slots: [null, null, null, null, null],
    paje: 1,
    pajeDay: "",
    fast: false, // testes: baús 360 vezes mais rápidos
    sfx: true,
    bgm: true,
    shk: true,
    cb: false,
    unlockAll: false,
    tutDone: false
  };
}
function load() {
  let raw = null;
  try {
    raw = JSON.parse(localStorage.getItem("er3"));
  } catch (e) {}
  S = raw && typeof raw == "object" && raw.col ? raw : fresh();
  sanitize();
  save();
}
function save() {
  try {
    localStorage.setItem("er3", JSON.stringify(S));
  } catch (e) {}
}

// corrige saves antigos ou corrompidos: campos que faltam, números inválidos, níveis fora do limite, deck e baús quebrados
function sanitize() {
  const F = fresh(),
    int = (v, d, min = 0) => (Number.isFinite(+v) && +v >= min ? Math.floor(+v) : d);
  for (const k of ["tro", "gold", "mui", "wins", "relics"]) S[k] = int(S[k], F[k]);
  S.paje = Math.min(10, int(S.paje, 1, 1));
  S.name = typeof S.name == "string" && S.name.trim() ? S.name.slice(0, 18) : F.name;
  if (typeof S.unlockAll != "boolean") S.unlockAll = !!S.testeRig; // saves da v3 tinham o modo de teste ligado
  if (typeof S.tutDone != "boolean") S.tutDone = S.wins > 0 || S.tro > 0;
  // até a versão 5 o modo teste dos baús vinha ligado para todo mundo
  const leavingTest = !(S.v >= 6) && S.fast !== false;
  if (leavingTest) S.fast = false;
  S.v = SAVE_VERSION;
  for (const k of ["fast", "sfx", "bgm", "shk", "cb"]) if (typeof S[k] != "boolean") S[k] = F[k];
  if (typeof S.col != "object" || !S.col) S.col = {};
  for (const c of CARDS) {
    const o = S.col[c.n] || {};
    S.col[c.n] = { lv: Math.min(RAR[c.r].max, int(o.lv, 1, 1)), cp: int(o.cp, 0) };
  }
  const deck = [...new Set(Array.isArray(S.deck) ? S.deck.filter(C) : [])];
  for (const n of [...STARTER, ...CARDS.map(c => c.n)]) if (deck.length < 8 && !deck.includes(n)) deck.push(n);
  S.deck = deck.slice(0, 8);
  const slots = Array.isArray(S.slots) ? S.slots : [];
  S.slots = F.slots.map((_, i) => {
    const s = slots[i];
    if (!s || !CHESTS[s.k]) return null;
    const t = int(s.t, Date.now()),
      wasReady = leavingTest && Date.now() - t >= CHESTS[s.k].h * 10000; // já estava pronto no modo teste
    return { k: s.k, t: wasReady ? 0 : t };
  });
  if (S.ev) S.ev = { fitas: int(S.ev.fitas, 0), arca: int(S.ev.arca, 0), emote: int(S.ev.emote, 0), jogos: int(S.ev.jogos, 0) };
  if (S.mis && Array.isArray(S.mis.list)) S.mis.list = S.mis.list.map(m => ({ id: m && m.id, p: int(m && m.p, 0), c: int(m && m.c, 0) }));
  else S.mis = null;
  for (const k of ["testeRig", "v4", "seen"]) delete S[k];
}
load();

const arenaOf = t => {
  let i = 0;
  ARENAS.forEach((a, k) => {
    if (t >= a.min) i = k;
  });
  return i;
};
const unlocked = c => S.unlockAll || c.a <= arenaOf(S.tro) + 1;
const lvMult = (c, lv) => Math.pow(1 + RAR[c.r].g, lv - 1);
// ao desligar o modo de teste, cartas de arenas futuras saem do deck
function dropLockedCards() {
  const pool = [
    ...STARTER,
    ...CARDS.filter(unlocked)
      .sort((a, b) => a.c - b.c)
      .map(c => c.n)
  ];
  S.deck = S.deck.map(n => (unlocked(C(n)) ? n : null));
  for (let i = 0; i < 8; i++) if (!S.deck[i]) S.deck[i] = pool.find(p => !S.deck.includes(p) && unlocked(C(p)));
  save();
}
// entrega um baú no primeiro espaço livre; sem espaço, devolve false
function giveChest(k) {
  const free = S.slots.indexOf(null);
  if (free < 0) return false;
  S.slots[free] = { k, t: Date.now() };
  return true;
}
// conta a vitória; a cada 100, uma Relíquia fica guardada até ser entregue
function countWin() {
  S.wins++;
  if (S.wins % 100 == 0) S.relics++;
}
