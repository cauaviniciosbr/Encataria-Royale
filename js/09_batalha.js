// Batalha: estado, começo, relógio, um quadro do jogo e resultado
"use strict";
const W = 360,
  H = 640,
  RIVER = 320,
  BRX = [90, 270]; // campo em px lógicos; pontes em BRX
const TY = { eK: 130, eS: 166, pS: 474, pK: 518 }; // altura das torres (K: Oca, S: laterais)
let G = null,
  raf = 0,
  last = 0; // G: a partida em andamento (null no menu)

const otherSide = s => (s == "p" ? "e" : "p");
function mkTower(side, kind, x, y, lv) {
  const king = kind == "king",
    m = Math.pow(1.04, lv - 1),
    hp = (king ? 3600 : 2100) * m;
  return {
    side,
    kind,
    x,
    y,
    hp,
    max: hp,
    dmg: (king ? 62 : 50) * m,
    hs: king ? 1 : 0.8,
    rg: (king ? 7 : 7.5) * TILE,
    cd: 0,
    r: king ? 24 : 18,
    tower: 1,
    active: !king,
    air: 0,
    hit: 0,
    lv
  };
}
const towersOf = (side, lv) => [
  mkTower(side, "side", BRX[0], TY[side + "S"], lv),
  mkTower(side, "side", BRX[1], TY[side + "S"], lv),
  mkTower(side, "king", 180, TY[side + "K"], lv)
];

function startBattle({ event = false } = {}) {
  const ai = arenaOf(S.tro);
  const botDeck = event ? arraialDeck() : shuffle(CARDS.filter(c => c.a <= ai + 1).map(c => c.n)).slice(0, 8);
  const botLv = event ? arraialLevel() : n => clamp(1 + Math.floor(ai * 1.3), 1, RAR[C(n).r].max);
  G = {
    t: 0,
    phase: "normal",
    clock: 180,
    x2: event,
    over: false,
    paused: false,
    event,
    tut: null,
    ai,
    arena: ARENAS[ai],
    ents: [...towersOf("p", 1), ...towersOf("e", event ? 1 : 1 + (ai >> 1))],
    p: { axe: 5, queue: shuffle([...S.deck]), hand: [], anchor: null, anchorCd: 0, crowns: 0, lv: n => S.col[n].lv },
    e: { axe: 5, queue: botDeck, hand: [], crowns: 0, think: 2.2, lv: botLv },
    sel: -1,
    drag: null,
    hover: null, // carta escolhida: índice da mão, "A" (Âncora) ou -1
    envT: 0,
    envOn: 0,
    dmgDone: 0,
    pending: [], // clima, dano causado e ações agendadas
    fx: [],
    parts: [],
    overlays: [],
    corpses: [],
    rubble: [],
    zoneFlash: [0, 0],
    shake: 0
  };
  for (const s of ["p", "e"]) G[s].hand = G[s].queue.splice(0, 4);
  $("menu").classList.remove("on");
  $("battle").classList.add("on");
  $("result").classList.remove("on");
  hideTutorial();
  lastHand = null;
  renderHand(true); // antes de medir: a mão define a altura que sobra para o campo
  fit();
  last = performance.now();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(loop);
  if (event) banner("ARRAIAL!<small>Axé em dobro a partida toda</small>", 1900);
  else banner("BATALHA!<small>" + G.arena.n + "</small>", 1800);
  if (!event && !S.tutDone) startTutorial();
  else if (!event)
    setTimeout(() => {
      if (G && !G.over && G.t < 3) banner(`<small>Bot nível ${ai + 1} · ${BOTLV[ai].nome}</small>`, 1400);
    }, 1900);
}
function exitBattle() {
  $("result").classList.remove("on");
  $("battle").classList.remove("on");
  $("menu").classList.add("on");
  cancelAnimationFrame(raf);
  G = null;
  renderPage();
}
$("rOk").onclick = exitBattle;

// celular deitado: a partida para enquanto o aviso de girar está na tela
const landscapePhone = window.matchMedia("(orientation:landscape) and (max-height:500px) and (pointer:coarse)");
const isPaused = () => G.paused || landscapePhone.matches;
function loop(now) {
  if (!G) return;
  raf = requestAnimationFrame(loop); // agendado antes: um erro num quadro não congela a partida
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!isPaused()) {
    update(dt);
    updateCorpses(dt);
  }
  render();
  hud();
  tutPointer();
}

// ---------- um quadro da partida ----------
function update(dt) {
  if (G.over) return;
  G.t += dt;
  G.shake = Math.max(0, G.shake - dt);
  if (tutHoldsClock()) G.clock += dt;
  holdCharmed();
  updateClock(dt);
  if (G.over) return;
  for (const s of ["p", "e"]) G[s].axe = Math.min(10, G[s].axe + axeRate() * dt);
  if (G.p.anchorCd > 0) G.p.anchorCd -= dt;
  for (const L of [0, 1]) G.zoneFlash[L] = Math.max(0, G.zoneFlash[L] - dt);
  updateWeather(dt);
  updateShots(dt);
  for (const u of G.ents) if (u.hp > 0) updateEntity(u, dt);
  separateUnits(dt);
  resolveDeaths();
  if (G.over) return;
  updateEffects(dt);
  bot(dt);
  updateLegends(dt);
  updateTutorial(dt);
  runPending(dt);
}
const axeRate = () => (G.phase == "sudden" ? 1 / 0.93 : G.event || G.clock <= 60 ? 1 / 1.4 : 1 / 2.8);
function updateClock(dt) {
  G.clock -= dt;
  if (!G.x2 && G.phase == "normal" && G.clock <= 60) {
    G.x2 = true;
    banner("Axé acelerado!<small>último minuto</small>", 1600);
    sfx("horn");
    flash("255,80,220", 700, 0.3);
  }
  if (G.clock > 0) return;
  if (G.phase == "normal") {
    if (G.p.crowns != G.e.crowns) return finish(G.p.crowns > G.e.crowns);
    G.phase = "sudden";
    G.clock = 60;
    banner("Morte súbita!<small>a primeira torre derrubada vence</small>", 2200);
    sfx("horn");
    shake(0.3);
    flash("255,40,40", 900, 0.38);
    return;
  }
  const life = s => G.ents.filter(e => e.tower && e.side == s).reduce((a, e) => a + Math.max(0, e.hp) / e.max, 0),
    a = life("p"),
    b = life("e");
  finish(a > b, "Desempate pela vida das torres", a == b);
}
// clima da arena: aparece de tempos em tempos
const WEATHER_EVERY = { dust: 60, potion: 45, rain: 90, fog: 90 };
function updateWeather(dt) {
  const A = G.arena,
    every = WEATHER_EVERY[A.fx];
  if (!every) return;
  G.envT += dt;
  if (G.envT >= every) {
    G.envT = 0;
    G.envOn = A.fx == "potion" ? 0.1 : 8;
    banner(A.fxN + "!", 1200);
    if (A.fx == "potion")
      castSpell({
        c: { n: "Poção da Cuca", r: "Comum", c: 0, t: "s", rad: 2.6, col: "#3fd08a", dmg: 150, fx: "slow", dur: 2 },
        side: "x",
        x: 180,
        y: RIVER,
        lv: 1
      });
  }
  if (G.envOn > 0) {
    G.envOn -= dt;
    if (A.fx == "dust") for (const e of G.ents) if (!e.tower && !e.bld && e.dep <= 0) e.x += 10 * dt;
  }
}
// ações com hora marcada no relógio da partida (param junto com ela)
function schedule(t, fn) {
  G.pending.push({ t, fn });
}
function runPending(dt) {
  for (const p of G.pending) p.t -= dt;
  const due = G.pending.filter(p => p.t <= 0);
  G.pending = G.pending.filter(p => p.t > 0);
  due.forEach(p => p.fn());
}
function updateEffects(dt) {
  for (const f of G.fx) if (f.k != "proj" && f.k != "spellfly") f.t -= dt;
  G.fx = G.fx.filter(f => !f.dead && (f.k == "proj" || (f.k == "spellfly" ? !f.done : f.t > 0)));
  for (const p of G.parts) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.92;
    p.vy *= 0.92;
    p.t -= dt;
  }
  G.parts = G.parts.filter(p => p.t > 0);
}
function resolveDeaths() {
  for (const e of G.ents) {
    if (e.hp > 0) continue;
    for (let i = 0; i < (e.tower ? 40 : 12); i++)
      G.parts.push({
        x: e.x,
        y: e.y,
        vx: (Math.random() - 0.5) * (e.tower ? 220 : 120),
        vy: (Math.random() - 0.5) * (e.tower ? 220 : 120) - 20,
        t: e.tower ? 1 : 0.5,
        col: e.tower ? (Math.random() < 0.5 ? "#8a6a4a" : "#555") : e.c.col,
        r: e.tower ? 5 : 3
      });
    if (e.tower) {
      towerDown(e);
      if (G.over) return;
    }
  }
  G.ents = G.ents.filter(e => e.hp > 0);
}
function towerDown(t) {
  const winner = otherSide(t.side),
    mine = winner == "p";
  G.rubble.push({ x: t.x, y: t.y });
  shake(0.5);
  sfx("boom");
  flash("255,230,180", 260, 0.35);
  if (mine) {
    misEv("tower");
    if (Math.random() < 0.5) setTimeout(() => botEmote(pick(["curupira", "ops"])), 700);
  }
  if (t.kind == "king") {
    G[winner].crowns = 3;
    return finish(mine);
  }
  G[winner].crowns++;
  if (mine) G.zoneFlash[t.x < W / 2 ? 0 : 1] = 3;
  const king = G.ents.find(k => k.tower && k.side == t.side && k.kind == "king");
  if (king) king.active = true;
  banner(mine ? "👑 Torre derrubada!<small>sua área de deploy cresceu</small>" : "Você perdeu uma torre", 1500);
  if (G.phase == "sudden") finish(mine);
}

// ---------- fim da partida ----------
function finish(win, why = "", tie = false) {
  if (!G || G.over) return;
  G.over = true;
  const lines = tie ? ["Empate"] : G.event ? arraialReward(win) : battleReward(win);
  if (win) {
    misEv("win");
    if (S.deck.filter(n => CARD_TAGS.agua.includes(n)).length >= 3) misEv("winAgua");
  }
  if (G.dmgDone) misEv("dmg", G.dmgDone);
  if (G.tut) {
    S.gold += 100;
    lines.push(`<span style="color:#7aff6a">Tutorial concluído · +100 ouro</span>`);
    endTutorial();
  }
  save();
  if (G.event) why = ARRAIAL.nome + (why ? " · " + why : "");
  setTimeout(() => {
    if (!G) return;
    sfx(win ? "win" : "lose");
    showResult(win, tie, why, lines);
  }, 900);
}
function battleReward(win) {
  const ai = G.ai,
    A = ARENAS[ai],
    lines = [],
    before = S.tro;
  if (win) {
    S.tro += 30;
    S.gold += A.gold;
    countWin();
    lines.push("🏆 +30 troféus", `🪙 +${A.gold} ouro`);
    const relic = S.relics > 0,
      k = relic ? "reliquia" : drawChest(ai);
    if (giveChest(k)) {
      if (relic) S.relics--;
      lines.push(`🎁 ${CHESTS[k].n}`);
    } else lines.push(relic ? "Espaços de baú cheios: a Relíquia fica guardada" : "Espaços de baú cheios: sem baú desta vez");
  } else {
    S.tro = Math.max(A.min, S.tro - A.lose);
    lines.push(`🏆 −${before - S.tro} troféus`);
  }
  const now = arenaOf(S.tro);
  if (now > ai) lines.push(`<span style="color:#ffd45a">Nova arena: ${ARENAS[now].n}! Cartas novas desbloqueadas.</span>`);
  return lines;
}
function drawChest(ai) {
  const r = Math.random();
  let acc = 0;
  for (const [k, p] of DRAW[ai]) {
    acc += p;
    if (r <= acc) return k;
  }
  return DRAW[ai][0][0];
}
function showResult(win, tie, why, lines) {
  $("rTitle").textContent = tie ? "Empate" : win ? "Vitória!" : "Derrota";
  $("rTitle").style.color = win ? "#ffd45a" : "#ff7a7a";
  $("rInfo").innerHTML =
    (why ? `<div style="opacity:.75;font-size:13px">${why}</div>` : "") + `Você ${G.p.crowns} × ${G.e.crowns} Bot<br>` + lines.join("<br>");
  [...$("rCrowns").children].forEach((s, i) => {
    s.classList.remove("got");
    if (i < G.p.crowns) setTimeout(() => s.classList.add("got"), 400 + i * 350);
  });
  $("result").classList.add("on");
}
