// Áudio gerado na hora (Web Audio, sem arquivos): efeitos e música ambiente
"use strict";
const AU = { ctx: null, sfx: null, bgm: null, noise: null, timer: 0, next: 0, step: 0, note: 3 };
function auInit() {
  if (AU.ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    AU.ctx = new AC();
  } catch (e) {
    return;
  }
  const c = AU.ctx,
    m = c.createGain();
  m.gain.value = 0.9;
  m.connect(c.destination);
  const comp = c.createDynamicsCompressor();
  comp.connect(m);
  AU.sfx = c.createGain();
  AU.sfx.gain.value = 0.55;
  AU.sfx.connect(comp);
  AU.bgm = c.createGain();
  AU.bgm.gain.value = 0;
  AU.bgm.connect(comp);
  const b = c.createBuffer(1, c.sampleRate, c.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  AU.noise = b;
  if (S.bgm) bgmStart();
}
function auWake() {
  auInit();
  if (AU.ctx && AU.ctx.state == "suspended" && !document.hidden) AU.ctx.resume().catch(() => {});
}
document.addEventListener("pointerdown", auWake, true);
document.addEventListener("keydown", auWake, true);
document.addEventListener("visibilitychange", () => {
  if (!AU.ctx) return;
  if (document.hidden) AU.ctx.suspend().catch(() => {});
  else AU.ctx.resume().catch(() => {});
});
function tone(f, o = {}) {
  const c = AU.ctx;
  if (!c) return;
  const t = c.currentTime + (o.t || 0),
    d = o.d || 0.25,
    v = o.v == null ? 0.25 : o.v;
  const os = c.createOscillator(),
    gn = c.createGain();
  os.type = o.type || "triangle";
  os.frequency.setValueAtTime(f, t);
  if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + d);
  gn.gain.setValueAtTime(0, t);
  gn.gain.linearRampToValueAtTime(v, t + (o.a || 0.006));
  gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
  let node = os;
  if (o.lp) {
    const f2 = c.createBiquadFilter();
    f2.type = "lowpass";
    f2.frequency.value = o.lp;
    os.connect(f2);
    node = f2;
  }
  node.connect(gn).connect(o.dest || AU.sfx);
  os.start(t);
  os.stop(t + d + 0.05);
}
function noiseHit(o = {}) {
  const c = AU.ctx;
  if (!c) return;
  const t = c.currentTime + (o.t || 0),
    d = o.d || 0.2;
  const s = c.createBufferSource();
  s.buffer = AU.noise;
  const f = c.createBiquadFilter();
  f.type = o.ft || "lowpass";
  f.frequency.value = o.f || 1200;
  f.Q.value = o.q || 0.8;
  const gn = c.createGain();
  gn.gain.setValueAtTime(o.v || 0.3, t);
  gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(f)
    .connect(gn)
    .connect(o.dest || AU.sfx);
  s.start(t, Math.random() * 0.5);
  s.stop(t + d + 0.05);
}
const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);
function sfx(k) {
  if (!S.sfx || !AU.ctx) return;
  switch (k) {
    case "click":
      noiseHit({ d: 0.05, v: 0.25, f: 2400, ft: "bandpass", q: 3 });
      tone(520, { d: 0.07, v: 0.12, type: "triangle" });
      break;
    case "pick":
      tone(880, { d: 0.08, v: 0.1, type: "sine" });
      tone(1320, { d: 0.06, v: 0.05, t: 0.03, type: "sine" });
      break;
    case "summon":
      [76, 79, 83, 88].forEach((n, i) => tone(NOTE(n), { d: 0.35, v: 0.13, t: i * 0.045, type: "triangle" }));
      noiseHit({ d: 0.18, v: 0.12, f: 3000, ft: "highpass" });
      break;
    case "err":
      tone(150, { d: 0.2, v: 0.28, type: "square", to: 105, lp: 700 });
      tone(110, { d: 0.22, v: 0.18, t: 0.09, type: "square", lp: 500 });
      break;
    case "boom":
      noiseHit({ d: 0.75, v: 0.7, f: 420 });
      tone(90, { d: 0.6, v: 0.45, type: "sine", to: 38 });
      tone(60, { d: 0.8, v: 0.3, t: 0.05, type: "triangle", to: 30 });
      break;
    case "spell":
      noiseHit({ d: 0.35, v: 0.35, f: 900 });
      tone(220, { d: 0.3, v: 0.15, type: "sawtooth", to: 110, lp: 900 });
      break;
    case "up":
      [72, 76, 79, 84, 88].forEach((n, i) => tone(NOTE(n), { d: 0.4, v: 0.14, t: i * 0.07, type: "triangle" }));
      tone(NOTE(96), { d: 0.6, v: 0.05, t: 0.36, type: "sine" });
      break;
    case "chest":
      [67, 72, 76].forEach((n, i) => tone(NOTE(n), { d: 0.25, v: 0.16, t: i * 0.11, type: "square", lp: 2400 }));
      [72, 76, 79, 84].forEach(n => tone(NOTE(n), { d: 0.9, v: 0.09, t: 0.36, type: "triangle" }));
      noiseHit({ d: 0.4, v: 0.15, t: 0.34, f: 5000, ft: "highpass" });
      break;
    case "reveal":
      tone(NOTE(84), { d: 0.25, v: 0.1, type: "sine" });
      tone(NOTE(91), { d: 0.3, v: 0.07, t: 0.06, type: "sine" });
      break;
    case "win":
      [72, 76, 79, 84].forEach((n, i) => tone(NOTE(n), { d: 0.22, v: 0.17, t: i * 0.12, type: "square", lp: 2600 }));
      [79, 84, 88, 91].forEach(n => tone(NOTE(n), { d: 1.3, v: 0.08, t: 0.5, type: "triangle" }));
      [0, 0.25, 0.5].forEach(t => noiseHit({ d: 0.08, v: 0.2, t: 0.5 + t, f: 4000, ft: "highpass" }));
      break;
    case "lose":
      [76, 74, 72, 69].forEach((n, i) => tone(NOTE(n), { d: 0.55, v: 0.14, t: i * 0.28, type: "triangle" }));
      tone(NOTE(57), { d: 1.4, v: 0.1, t: 1.1, type: "sine" });
      break;
    case "horn":
      tone(NOTE(57), { d: 0.5, v: 0.18, type: "sawtooth", lp: 1100 });
      tone(NOTE(64), { d: 0.7, v: 0.18, t: 0.22, type: "sawtooth", lp: 1300 });
      tone(NOTE(69), { d: 0.9, v: 0.14, t: 0.22, type: "triangle" });
      break;
  }
}
// música ambiente: pentatônica menor de Lá, dedilhado suave + baixo
const PENTA = [57, 60, 62, 64, 67, 69, 72, 74, 76];
function bgmTick() {
  const c = AU.ctx;
  if (!c || c.state != "running") return;
  if (AU.next < c.currentTime) AU.next = c.currentTime + 0.05;
  while (AU.next < c.currentTime + 0.8) {
    const t = AU.next - c.currentTime,
      st = AU.step++;
    if (st % 8 == 0) tone(NOTE([45, 41, 43, 40][((st / 8) | 0) % 4]), { d: 3.2, v: 0.16, t, type: "sine", a: 0.2, dest: AU.bgm });
    if (Math.random() < 0.58) {
      AU.note = Math.max(0, Math.min(PENTA.length - 1, AU.note + [-2, -1, -1, 1, 1, 2][(Math.random() * 6) | 0]));
      tone(NOTE(PENTA[AU.note]), { d: 1.4, v: 0.085, t, type: "triangle", a: 0.01, dest: AU.bgm });
      if (Math.random() < 0.25) tone(NOTE(PENTA[AU.note] + 12), { d: 0.9, v: 0.03, t: t + 0.21, type: "sine", dest: AU.bgm });
    }
    if (st % 16 == 12 && Math.random() < 0.5) {
      const b = 2400 + Math.random() * 900;
      tone(b, { d: 0.09, v: 0.025, t, type: "sine", to: b * 1.3, dest: AU.bgm });
      tone(b * 1.1, { d: 0.08, v: 0.02, t: t + 0.12, type: "sine", to: b * 1.4, dest: AU.bgm });
    }
    AU.next += 0.42;
  }
}
function bgmStart() {
  const c = AU.ctx;
  if (!c) return;
  AU.bgm.gain.cancelScheduledValues(c.currentTime);
  AU.bgm.gain.setTargetAtTime(0.38, c.currentTime, 0.6);
  if (!AU.timer) AU.timer = setInterval(bgmTick, 200);
}
function bgmStop() {
  const c = AU.ctx;
  if (!c) return;
  AU.bgm.gain.cancelScheduledValues(c.currentTime);
  AU.bgm.gain.setTargetAtTime(0, c.currentTime, 0.25);
  clearInterval(AU.timer);
  AU.timer = 0;
}
// clique de madeira em botões e itens tocáveis
document.addEventListener(
  "click",
  e => {
    const el = e.target.closest("button,.slot:not(.emp),.balaioBtn,.trophyBar,.cc,.chip,.sw");
    if (el && !el.disabled) sfx("click");
    if (e.target.closest("#chestOpen")) sfx("reveal");
  },
  true
);
