// Tutorial guiado da primeira partida
"use strict";
const TUT = [
  { txt: "Bem-vindo à Encantaria! <b>Arraste uma carta</b> da mão até a <b>área verde</b>.", tgt: "drag", done: T => T.plays >= 1 },
  {
    txt: "Cada carta gasta <b>Axé</b>. A barra enche sozinha: espere ela encher para jogar de novo.",
    tgt: "axe",
    enter: () => {
      G.p.axe = Math.min(G.p.axe, 1.2);
    },
    done: T => T.st > 3.5 && G.p.axe >= 3
  },
  {
    txt: "Lá vem um inimigo! <b>Defenda</b> jogando uma carta perto da sua torre.",
    tgt: "defend",
    enter: T => {
      G.p.axe = Math.max(G.p.axe, 6);
      T.foe = spawnUnit("e", C("Surucucu"), BRX[0], TY.eS + 60, 1, 0.6);
    },
    done: T => T.foe.hp <= 0
  },
  {
    txt: "<b>Âncora</b>: toque numa carta e depois no <b>cadeado</b>. Essa carta fica sempre na sua mão.",
    tgt: "anchor",
    done: () => !!G.p.anchor
  },
  {
    txt: "Hora de atacar! Mande tropas pela <b>ponte</b> e derrube uma torre.",
    tgt: "bridge",
    enter: () => {
      G.p.axe = Math.max(G.p.axe, 7);
      for (const t of G.ents) if (t.tower && t.side == "e" && t.kind == "side") t.hp = Math.min(t.hp, 650);
    },
    done: () => G.ents.filter(t => t.tower && t.side == "e" && t.kind == "side").length < 2
  },
  { txt: "<b>Sua área cresceu!</b> Agora você também pode jogar onde a torre caiu.", tgt: "zone", done: T => T.st > 6 || T.zonePlay },
  {
    txt: "Derrube a <b>torre do rei</b> para vencer! Agora o inimigo vai reagir.",
    tgt: null,
    enter: () => {
      G.clock = Math.min(G.clock, 120);
    },
    done: () => false
  }
];
const TUT_LAST = TUT.length - 1;
function startTutorial() {
  G.tut = { step: 0, st: 0, plays: 0, zonePlay: false };
  // mão inicial com tropas baratas para o primeiro arraste
  const P = G.p,
    all = [...P.hand, ...P.queue],
    cheap = all.filter(n => C(n).t == "u" && C(n).c <= 4),
    order = [...cheap, ...all.filter(n => !cheap.includes(n))];
  P.hand = order.slice(0, 4);
  P.queue = order.slice(4);
  P.axe = 7;
  G.e.axe = 0;
  renderHand(true);
  $("tut").style.display = "block";
  tutGo(0);
  setTimeout(() => {
    if (G && G.tut) banner("<small>Primeira partida: vamos aprender juntos</small>", 1600);
  }, 200);
}
function hideTutorial() {
  $("tut").style.display = "none";
  $("tutHand").style.display = "none";
}
function endTutorial() {
  if (G) G.tut = null;
  S.tutDone = true;
  save();
  hideTutorial();
}
$("tutSkip").onclick = () => {
  endTutorial();
  banner("<small>Tutorial pulado · bom jogo!</small>", 1200);
};
function tutGo(k) {
  const T = G.tut,
    s = TUT[k];
  T.step = k;
  T.st = 0;
  if (s.enter) s.enter(T);
  $("tutTxt").innerHTML = s.txt;
  $("tutDots").innerHTML = TUT.map((_, i) => `<i class="${i < k ? "ok" : i == k ? "on" : ""}"></i>`).join("");
  const t = $("tut");
  t.classList.remove("pop");
  void t.offsetWidth;
  t.classList.add("pop");
  if (k) sfx("pick");
}
// chamadas pela batalha
const tutHoldsClock = () => G.tut && G.tut.step < TUT_LAST; // o relógio só anda no último passo
function tutorialPlay(c, y) {
  if (!G.tut) return;
  G.tut.plays++;
  if (c.t != "s" && y < RIVER) G.tut.zonePlay = true;
}
function updateTutorial(dt) {
  const T = G.tut;
  if (!T) return;
  T.st += dt;
  if (T.step < TUT_LAST && TUT[T.step].done(T)) tutGo(T.step + 1);
}
function tutBot(dt) {
  if (G.tut.step == TUT_LAST) smartBot("e", dt, BOT_TUT);
  else G.e.axe = Math.min(G.e.axe, 4);
}

// ---------- mãozinha que aponta o próximo passo ----------
// posição de um ponto do campo (coordenadas do jogo) dentro do #app
function w2app(x, y) {
  const r = cv.getBoundingClientRect(),
    a = $("app").getBoundingClientRect();
  return [r.left - a.left + offX + x * scale, r.top - a.top + offY + y * scale];
}
function elApp(el) {
  const r = el.getBoundingClientRect(),
    a = $("app").getBoundingClientRect();
  return [r.left - a.left + r.width / 2, r.top - a.top + r.height / 2];
}
function tutPointer() {
  const T = G && G.tut,
    h = $("tutHand");
  if (!T || G.over) {
    h.style.display = "none";
    return;
  }
  const s = TUT[T.step];
  let p = null;
  if (s.tgt == "drag") {
    const c = $("hand").children[1];
    if (c) {
      const a = elApp(c),
        b = w2app(BRX[0], 440);
      const k = (T.st % 1.8) / 1.8,
        e = k < 0.15 ? 0 : k > 0.8 ? 1 : (k - 0.15) / 0.65;
      p = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
    }
  } else if (s.tgt == "axe") p = elApp($("exbar"));
  else if (s.tgt == "defend") p = w2app(BRX[0], 452);
  else if (s.tgt == "anchor") p = elApp($("hand").children[0]);
  else if (s.tgt == "bridge") p = w2app(BRX[0], RIVER + 30);
  else if (s.tgt == "zone") p = w2app(BRX[0], RIVER - 70);
  if (!p) {
    h.style.display = "none";
    return;
  }
  h.style.display = "block";
  h.style.left = p[0] + "px";
  h.style.top = p[1] + (s.tgt == "drag" ? 0 : Math.abs(Math.sin(T.st * 5)) * -8) + "px";
}
