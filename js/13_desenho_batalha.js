// Desenho da batalha: campo, torres, unidades, projéteis, efeitos e placar
"use strict";
const cv = $("cv"),
  ctx = cv.getContext("2d");
let scale = 1,
  offX = 0,
  offY = 0; // campo lógico -> tela
function fit() {
  const r = $("bv").getBoundingClientRect(),
    dpr = window.devicePixelRatio || 1;
  cv.width = r.width * dpr;
  cv.height = r.height * dpr;
  scale = Math.min(r.width / W, r.height / H);
  offX = (r.width - W * scale) / 2;
  offY = (r.height - H * scale) / 2;
}
// refaz a medida sempre que o espaço do campo muda (girar a tela, barra do navegador, mão de cartas)
new ResizeObserver(() => {
  if (G) fit();
}).observe($("bv"));
function toWorld(cx, cy) {
  const r = cv.getBoundingClientRect();
  return [(cx - r.left - offX) / scale, (cy - r.top - offY) / scale];
}
function banner(t, ms = 1500) {
  const b = $("banner");
  b.innerHTML = t;
  b.style.opacity = 1;
  clearTimeout(banner.t);
  banner.t = setTimeout(() => (b.style.opacity = 0), ms);
}
function setView(g, dx = 0, dy = 0) {
  const dpr = window.devicePixelRatio || 1;
  g.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * (offX + dx * scale), dpr * (offY + dy * scale));
}

function render() {
  const g = ctx,
    sh = G.shake > 0 ? 8 : 0;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = "#1d3a1f";
  g.fillRect(0, 0, cv.width, cv.height);
  setView(g, sh && (Math.random() - 0.5) * sh, sh && (Math.random() - 0.5) * sh);
  drawField(g);
  for (const r of G.rubble) {
    g.fillStyle = "#4a3a2a";
    for (let i = 0; i < 8; i++) {
      g.beginPath();
      g.arc(r.x + Math.cos(i * 2.1) * 14, r.y + Math.sin(i * 1.7) * 7, 4 + (i % 3) * 2, 0, 7);
      g.fill();
    }
  }
  drawDeployZone(g);
  for (const k of G.corpses) drawCorpse(g, k); // por baixo de quem está vivo
  const list = [...G.ents].sort((a, b) => a.y - b.y);
  for (const e of list) if (!e.air) drawEnt(g, e);
  for (const e of list) if (e.air) drawEnt(g, e);
  for (const f of G.fx) drawEffect[f.k](g, f);
  for (const p of G.parts) {
    g.globalAlpha = Math.min(1, p.t * 2);
    g.fillStyle = p.col;
    g.beginPath();
    g.arc(p.x, p.y, p.r, 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
  drawWeather(g);
  setView(g);
  drawScore(g);
  drawOverlays(g);
}

// ---------- campo ----------
function drawField(g) {
  const im = IM["arena_" + (G.ai + 1)];
  if (im) g.drawImage(im, 0, 0, W, H);
  else {
    g.fillStyle = G.arena.g1;
    g.fillRect(0, 0, W, H);
  }
  if (G.event) drawParty(g);
}
function drawWeather(g) {
  if (!(G.envOn > 0)) return;
  const fx = G.arena.fx;
  if (fx == "rain") {
    g.strokeStyle = "#d8ecff99";
    g.lineWidth = 1.2;
    for (let i = 0; i < 90; i++) {
      const x = (i * 41 + G.t * 120) % W,
        y = (i * 67 + G.t * 520) % H;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - 4, y + 12);
      g.stroke();
    }
  }
  if (fx == "fog") {
    g.fillStyle = "#d8e2ea55";
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.ellipse(((i * 90 + G.t * 15) % (W + 100)) - 50, i * 110 + 40, 120, 50, 0, 0, 7);
      g.fill();
    }
  }
  if (fx == "dust") {
    g.fillStyle = "#e8c08a44";
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = "#c8904a88";
      g.beginPath();
      g.arc((i * 53 + G.t * 160) % W, (i * 97) % H, 2, 0, 7);
      g.fill();
    }
  }
}

// ---------- torres e unidades ----------
const TEAM = {
  p: { bar: "#3aa8ff", ring: "#3aa8ffcc", badge: "#1d5f8a", mark: "#2f7ae0" },
  e: { bar: "#ff4040", ring: "#ff4040cc", badge: "#9a1a1a", mark: "#e03a3a" }
};
const drawEnt = (g, e) => (e.tower ? drawTower(g, e) : drawUnit(g, e));
function drawTower(g, t) {
  const king = t.kind == "king",
    set = TOWERSET[G.ai],
    im = IM[king ? set.king : set.side + (t.side == "p" ? "_b" : "_f")],
    team = TEAM[t.side];
  let base = t.y + 10,
    top = t.y - 58; // pé e topo do desenho
  g.save();
  if (!king) {
    g.fillStyle = "#0006";
    g.beginPath();
    g.ellipse(t.x, t.y + 6, 22, 8, 0, 0, 7);
    g.fill();
  } // a Oca não tem sombra
  if (im) {
    const tall = king ? (set.king == "t_oca" ? 58 : 78) : 72,
      w = king ? Math.min(84, (tall * im.width) / im.height) : (tall * im.width) / im.height,
      h = (w * im.height) / im.width;
    if (king) base = t.y + h / 2 + 2; // Oca centralizada no terreiro
    const tint = t.hit > 0 ? "clarao" : king && !t.active ? "apagada" : null;
    const kick = kickOf(t);
    g.drawImage(tinted(im, tint), t.x - w / 2 + kick.x, base - h + kick.y, w, h);
    top = king ? t.y - h / 2 - 6 : t.y - h + 2;
  }
  const my = king ? base + 1 : t.y + 12; // seta com a cor do time
  g.fillStyle = team.mark;
  g.strokeStyle = OUT;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(t.x - 7, my);
  g.lineTo(t.x + 7, my);
  g.lineTo(t.x, my + 7);
  g.closePath();
  g.fill();
  g.stroke();
  if (king && !t.active) {
    g.font = "bold 13px Nunito,sans-serif";
    g.textAlign = "left";
    strokedText(g, "z z", t.x + 33, top + 5, "#fff");
  }
  if (t.hp < t.max * 0.5 && Math.random() < 0.12)
    G.parts.push({ x: t.x + (Math.random() - 0.5) * 16, y: t.y - (t.y + 2 - top) * 0.7, vx: 0, vy: -22, t: 0.9, col: "#3338", r: 6 }); // fumaça
  g.restore();
  const w = king ? 58 : 46;
  g.fillStyle = OUT;
  rr(g, t.x - w / 2 - 1, top - 1, w + 2, 10, 3);
  g.fill();
  g.fillStyle = team.bar;
  rr(g, t.x - w / 2, top, Math.max(0, (w * t.hp) / t.max), 8, 2.5);
  g.fill();
  g.font = "bold 9px Nunito,sans-serif";
  g.textAlign = "center";
  strokedText(g, Math.ceil(t.hp), t.x, top + 8, "#fff", 2.5);
}
function drawUnit(g, u) {
  const c = u.c,
    rig = RIGS[c.n],
    team = TEAM[u.side],
    foot = u.y + u.r * 0.55,
    air = u.air ? (rig ? 14 : 18) : 0;
  trackMotion(u);
  const come = entranceOf(u),
    beat = u.dep > 0 ? null : unitBeat(u),
    aim = beat || u._aimed ? aimOf(u) : null,
    kick = kickOf(u);
  impactOnce(u, beat, aim);
  // o corpo recua na preparação e avança no golpe
  const go = beat && aim && !u.bld ? (STRIKES[c.n] || NO_STRIKE).go : 0,
    push = go ? go * (beat.b - 0.4 * beat.a) : 0,
    x = u.x + kick.x + (aim ? aim.x * push : 0),
    dy = kick.y + (aim ? aim.y * push * 0.8 : 0);
  // sombra e cor do time; quem está no ar tem a sombra menor
  const near = come ? come.shadow : 1;
  g.beginPath();
  g.ellipse(x, foot + dy, u.r * (rig ? 1.1 : 1.05) * near, u.r * (rig ? 0.4 : 0.38) * near, 0, 0, 7);
  g.fillStyle = "#0006";
  g.fill();
  g.strokeStyle = team.ring;
  g.lineWidth = 2;
  g.stroke();
  if (come && come.behind) come.behind(g, u, foot);
  if (beat && aim && !u.bld && Math.abs(aim.x) > 0.25) u._left = aim.x < 0; // olha para quem ataca
  const st = {
    t: G.t + u._seed,
    walk: u._w,
    ph: u._step,
    beat,
    n: u._n || 0,
    hurt: hurtOf(u),
    fall: come ? come.fall : 0
  };
  const h = rig ? rigHeight(c) : stripSize(c, spriteOf(c, u.side) || u)[1],
    y = foot - air + dy - (come ? come.up : 0);
  g.save();
  if (come) {
    if (come.clip) {
      // sai de dentro do chão: só aparece da linha do chão para cima
      g.beginPath();
      g.rect(x - 80, foot - 200, 160, 200 + u.r * 0.25);
      g.clip();
    }
    g.translate(x, y);
    g.scale(come.sx, come.sy);
    g.translate(-x, -y);
  }
  const tall = drawActor(g, c, u.side == "p", st, x, y, h, {
    flip: !u.bld && !!u._left,
    alpha: come ? come.alpha : 1,
    tint: come && come.glow ? "clarao" : bodyTint(u)
  });
  g.restore();
  if (come && come.front) come.front(g, u, foot);
  if (!tall) return;
  if (!rig) stripSparks(u, h);
  const top = foot - tall - air;
  if (u.stun > 0.01) {
    // estrelas girando em volta da cabeça
    g.fillStyle = "#ffe14d";
    g.font = "bold 11px sans-serif";
    g.textAlign = "center";
    for (let i = 0; i < 3; i++) {
      const a = G.t * 5 + i * 2.1;
      g.fillText("✦", u.x + Math.cos(a) * u.r * 0.9, top - 2 + Math.sin(a) * 4);
    }
  }
  if (u.slow > 0) {
    g.strokeStyle = "#7aff9a";
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(u.x, foot, u.r * 1.3, u.r * 0.5, 0, 0, 7);
    g.stroke();
  }
  if (u.hp < u.max || u.bld) drawUnitBar(g, u, top - 6, !rig);
  drawStatusIcons(g, u, top - 10);
}
const NO_STRIKE = { go: 0 };
// tranco ao levar dano: começa quando a vida cai e dura mais que o clarão
function hurtOf(u) {
  if (u.hit > 0 && !(G.t - u._hurtT0 < 0.35)) u._hurtT0 = G.t;
  const p = (G.t - (u._hurtT0 ?? -9)) / 0.26;
  return p < 1 ? Math.sin(Math.min(1, p) * Math.PI) * 0.8 : 0;
}
// distância andada desde o último desenho: marca o passo e o lado para onde olha
function trackMotion(u) {
  const lx = u._lx ?? u.x,
    ly = u._ly ?? u.y,
    mv = Math.hypot(u.x - lx, u.y - ly);
  u._lx = u.x;
  u._ly = u.y;
  u._seed ??= Math.random() * 9;
  const dt = Math.min(0.1, G.t - (u._tt ?? G.t));
  u._tt = G.t;
  u._step = (u._step || 0) + mv * 0.22;
  // passa de parado para andando aos poucos, sem pulo na pose
  const target = mv > 0.05 && !(u.stun > 0) && !(u.dep > 0) ? 1 : 0;
  u._w = (u._w || 0) + (target - (u._w || 0)) * Math.min(1, dt * 11);
  if (Math.abs(u.x - lx) > 0.3) u._left = u.x < lx;
  if (u.atkT0 !== u._lastAtk) {
    u._lastAtk = u.atkT0;
    u._n = (u._n || 0) + 1;
  }
  // construções que chamam tropas animam quando a recarga recomeça
  if (u.c.spawn && u.cd > (u._lastCd ?? 99) + 0.5) u.atkT0 = G.t;
  u._lastCd = u.cd;
  u._aimed = u.locked || u.atkT0 != null;
}
function drawUnitBar(g, u, y, outline) {
  const w = Math.max(22, u.r * 2.6),
    x = u.x - w / 2,
    team = TEAM[u.side];
  g.fillStyle = OUT;
  g.fillRect(x - 1, y - 1, w + 2, 6);
  g.fillStyle = team.bar;
  g.fillRect(x, y, w * Math.max(0, u.hp / u.max), 4);
  g.fillStyle = team.badge;
  g.beginPath();
  g.arc(x - 5, y + 2, 5, 0, 7);
  g.fill();
  if (outline) {
    g.strokeStyle = OUT;
    g.lineWidth = 1;
    g.stroke();
  }
  g.fillStyle = "#fff";
  g.font = "bold 7px sans-serif";
  g.textAlign = "center";
  g.fillText(u.lv, x - 5, y + 4.5);
}
function drawStatusIcons(g, u, y0) {
  if (u.hp <= 0) return;
  const poison = u.burnK == "veneno",
    ic = [];
  if (u.conf > 0) ic.push(["↺", "#ffb05a"]);
  if (u.charm > 0) ic.push(["♥", "#ff7ac0"]);
  if (u.fest > 0) ic.push(["♪", "#ffd45a"]);
  if (u.burnT > 0) ic.push(poison ? ["☠", "#7aff6a"] : ["🔥", "#ffb02a"]);
  if (!ic.length) return;
  g.save();
  g.font = "bold 11px sans-serif";
  g.textAlign = "center";
  ic.forEach(([s, col], i) => strokedText(g, s, u.x + (i - (ic.length - 1) / 2) * 12, y0 - 4 + Math.sin(G.t * 6 + i) * 1.5, col));
  g.restore();
}
const bodyTint = u => (u.hit > 0 ? "clarao" : u.stun > 0 ? "cinza" : null);
// fagulhas do Boitatá e da Encruzilhada
function stripSparks(u, h) {
  if (u.dep > 0) return;
  const w = h * 1.4;
  if (u.c.n == "Boitatá" && Math.random() < 0.35)
    G.parts.push({
      x: u.x + (Math.random() - 0.5) * w * 0.8,
      y: u.y - 14 - h * (0.2 + Math.random() * 0.6),
      vx: (Math.random() - 0.5) * 20,
      vy: -25 - Math.random() * 20,
      t: 0.5,
      col: Math.random() < 0.5 ? "#ffd04a" : "#ff7a1a",
      r: 1.8
    });
  if (u.c.n == "Encruzilhada" && Math.random() < 0.05)
    G.parts.push({ x: u.x + (Math.random() - 0.5) * w * 0.6, y: u.y - h * 0.6, vx: 0, vy: -18, t: 0.8, col: "#ffcf6a", r: 1.6 });
}

// ---------- quem cai ----------
function leaveCorpse(e) {
  const c = e.c,
    rig = !!RIGS[c.n],
    im = rig ? null : spriteOf(c, e.side);
  if (!rig && !im) return;
  G.corpses.push({
    c,
    back: e.side == "p",
    x: e.x,
    y: e.y + e.r * 0.55 - (e.air ? (rig ? 14 : 18) : 0),
    h: rig ? rigHeight(c) : stripSize(c, im)[1],
    left: !e.bld && !!e._left,
    life: rig ? 1.4 : 0.9,
    t: 0
  });
}
function updateCorpses(dt) {
  for (const k of G.corpses) k.t += dt;
  G.corpses = G.corpses.filter(k => k.t < k.life);
}
function drawCorpse(g, k) {
  const alpha = RIGS[k.c.n] ? Math.max(0, 1 - Math.max(0, k.t - 0.9) * 2.5) : 1;
  drawActor(g, k.c, k.back, { die: k.t }, k.x, k.y, k.h, { flip: k.left, alpha });
}

// ---------- projéteis e efeitos (G.fx), um desenho por tipo ----------
const drawEffect = {
  strike(g, f) {
    drawStrike[f.how](g, f, 1 - f.t / f.T);
  },
  proj(g, f) {
    const t = f.tgt,
      d = Math.hypot(t.x - f.x, t.y - f.y),
      y = f.y - (f.arc ? Math.min(40, d * 0.3) : 0),
      im = IM[f.img],
      fire = f.img == "v_fogo";
    if (!im) {
      g.fillStyle = f.col;
      g.strokeStyle = OUT;
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(f.x, y, f.aoe ? 5 : 3.5, 0, 7);
      g.fill();
      g.stroke();
      return;
    }
    const w = f.img == "p_raio" ? 30 : fire ? 24 : 22,
      h = (w * im.height) / im.width;
    g.save();
    g.translate(f.x, y);
    g.rotate(Math.atan2(t.y - f.y, t.x - f.x) + (fire ? Math.PI * 0.75 : 0));
    g.drawImage(im, -w * 0.75, -h / 2, w, h);
    g.restore();
  },
  spellfly(g, f) {
    const p = 1 - f.t / f.T,
      x = f.x0 + (f.x - f.x0) * p,
      y = f.y0 + (f.y - f.y0) * p - Math.sin(p * Math.PI) * 90;
    g.save();
    g.beginPath();
    g.arc(x, y, 13, 0, 7);
    g.clip();
    g.drawImage(IM["card_" + slug(f.c.n)] || cardCanvas(f.c, 1), x - 15, y - 15, 30, 30);
    g.restore();
    g.strokeStyle = "#fff";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(x, y, 13, 0, 7);
    g.stroke();
    g.strokeStyle = "#ffffff66";
    g.setLineDash([3, 5]);
    g.beginPath();
    g.arc(f.x, f.y, f.c.rad * TILE, 0, 7);
    g.stroke();
    g.setLineDash([]);
  },
  vfx(g, f) {
    const im = IM[f.img],
      p = 1 - f.t / f.T;
    if (!im) return drawEffect.ring(g, f);
    g.globalAlpha = Math.min(1, (f.t / f.T) * 2);
    const w = f.r * 2.3 * (0.8 + p * 0.25),
      h = (w * im.height) / im.width;
    g.drawImage(im, f.x - w / 2, f.y - h * 0.62, w, h);
    g.globalAlpha = 1;
  },
  ring(g, f) {
    const p = 1 - f.t / f.T,
      col = f.col || "#ffffff";
    g.globalAlpha = f.t / f.T;
    g.fillStyle = col + "55";
    g.strokeStyle = col;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(f.x, f.y, f.r * (0.6 + p * 0.4), 0, 7);
    g.fill();
    g.stroke();
    g.globalAlpha = 1;
  },
  dmg(g, f) {
    g.globalAlpha = Math.min(1, f.t * 2);
    g.font = "bold 10px Nunito,sans-serif";
    g.textAlign = "center";
    strokedText(g, f.txt, f.x, f.y - (0.6 - f.t) * 30, "#fff");
    g.globalAlpha = 1;
  },
  cost(g, f) {
    g.globalAlpha = Math.min(1, f.t * 2);
    g.font = "16px 'Lilita One',sans-serif";
    g.textAlign = "center";
    strokedText(g, f.txt, f.x, f.y - (0.9 - f.t) * 30, f.col);
    g.globalAlpha = 1;
  }
};
// avisos por cima de tudo, no relógio real: clarões e o ✕ de lugar proibido
function drawOverlays(g) {
  const now = performance.now();
  if (!G.overlays.length) return;
  g.save();
  for (const f of G.overlays) {
    const p = Math.min(1, (now - f.t0) / f.d);
    if (f.k == "flash") {
      g.globalAlpha = 1;
      const gr = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, H * 0.7);
      gr.addColorStop(0, `rgba(${f.col},0)`);
      gr.addColorStop(1, `rgba(${f.col},${f.a * (1 - p)})`);
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
      continue;
    }
    g.globalAlpha = 1 - p;
    g.strokeStyle = "#ff3a3a";
    g.lineWidth = 4 * (1 - p) + 1;
    g.shadowColor = "#ff0000";
    g.shadowBlur = 8;
    g.beginPath();
    g.arc(f.x, f.y, 8 + p * 26, 0, 7);
    g.stroke();
    g.lineWidth = 3;
    drawX(g, f.x, f.y, 7);
    g.shadowBlur = 0;
  }
  g.restore();
  G.overlays = G.overlays.filter(f => now - f.t0 < f.d);
}
function drawX(g, x, y, s) {
  g.beginPath();
  g.moveTo(x - s, y - s);
  g.lineTo(x + s, y + s);
  g.moveTo(x + s, y - s);
  g.lineTo(x - s, y + s);
  g.stroke();
}

// ---------- placar ----------
function drawScore(g) {
  const s = Math.max(0, Math.ceil(G.clock)),
    time = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"),
    sudden = G.phase == "sudden";
  wood(g, W - 84, 6, 78, 38);
  g.textAlign = "center";
  g.font = "22px 'Lilita One',sans-serif";
  strokedText(g, time, W - 45, 33, sudden ? "#ff7a7a" : G.clock <= 60 ? "#ffd45a" : "#fff7e0", 4);
  if (sudden || G.x2) {
    g.fillStyle = "#1aa89a";
    rr(g, W - 84, 47, 78, 16, 6);
    g.fill();
    g.strokeStyle = OUT;
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = "#fff";
    g.font = "bold 10px Nunito";
    g.fillText(sudden ? "MORTE SÚBITA" : "AXÉ ×2", W - 45, 59);
  }
  g.textBaseline = "middle";
  wood(g, 6, 6, 58, 26);
  crownIcon(g, 21, 19, 9);
  g.font = "17px 'Lilita One',sans-serif";
  strokedText(g, G.e.crowns, 46, 20, "#ff8a8a");
  for (const [y, n, col] of [
    [250, G.e.crowns, "#ff8a8a"],
    [350, G.p.crowns, "#7ac8ff"]
  ]) {
    wood(g, W - 46, y, 40, 40);
    crownIcon(g, W - 26, y + 14, 9);
    g.textAlign = "center";
    g.font = "16px 'Lilita One',sans-serif";
    strokedText(g, n, W - 26, y + 30, col);
  }
  g.textBaseline = "alphabetic";
}
function crownIcon(g, cx, cy, s) {
  g.save();
  g.translate(cx, cy);
  g.beginPath();
  g.moveTo(-s, s * 0.55);
  g.lineTo(-s, -s * 0.35);
  g.lineTo(-s * 0.5, s * 0.05);
  g.lineTo(0, -s * 0.6);
  g.lineTo(s * 0.5, s * 0.05);
  g.lineTo(s, -s * 0.35);
  g.lineTo(s, s * 0.55);
  g.closePath();
  const gr = g.createLinearGradient(0, -s * 0.6, 0, s * 0.55);
  gr.addColorStop(0, "#fff0a0");
  gr.addColorStop(1, "#e8a41a");
  g.fillStyle = gr;
  g.fill();
  g.lineWidth = 1.6;
  g.strokeStyle = "#2a170a";
  g.stroke();
  g.fillStyle = "#ff5a5a";
  for (const x of [-s, 0, s]) {
    g.beginPath();
    g.arc(x, x ? -s * 0.4 : -s * 0.65, s * 0.17, 0, 7);
    g.fill();
    g.stroke();
  }
  g.restore();
}
function wood(g, x, y, w, h) {
  const gr = g.createLinearGradient(0, y, 0, y + h);
  gr.addColorStop(0, "#8a5a30");
  gr.addColorStop(1, "#5a3818");
  g.fillStyle = gr;
  rr(g, x, y, w, h, 7);
  g.fill();
  g.strokeStyle = "#2a180a";
  g.lineWidth = 2.5;
  g.stroke();
  g.strokeStyle = "#c8945a55";
  g.lineWidth = 1;
  rr(g, x + 3, y + 3, w - 6, h - 6, 5);
  g.stroke();
}
function hud() {
  const a = G.p.axe;
  $("exfill").style.width = a * 10 + "%";
  $("exn").textContent = `AXÉ ${Math.floor(a)}/10`;
  renderHand();
}
