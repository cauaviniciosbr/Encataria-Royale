// Controles da batalha: mão, Âncora, arrastar, tocar e área onde se pode jogar
"use strict";
const ANCHOR_CD = 5; // segundos de recarga da Âncora
let lastHand = null; // para animar a carta que acabou de chegar
let handKey = ""; // a mão só é refeita quando algo nela muda
const nameAt = (P, i) => (i === "A" ? P.anchor : P.hand[i]);
const selectedCard = () => {
  const n = nameAt(G.p, G.drag ? G.drag.i : G.sel);
  return n ? C(n) : null;
};

function handCard(cls, n) {
  const d = document.createElement("div");
  d.className = "hc" + cls;
  if (n) {
    const c = document.createElement("canvas");
    c.width = 160;
    c.height = 200;
    c.getContext("2d").drawImage(cardCanvas(C(n), G.p.lv(n)), 0, 0);
    d.appendChild(c);
    d.insertAdjacentHTML("beforeend", shineHtml(C(n)));
  }
  return d;
}
function renderHand(force) {
  const P = G.p,
    cd = Math.ceil(Math.max(0, P.anchorCd)),
    can = n => P.axe >= C(n).c;
  const key = [P.hand, G.sel, P.hand.map(can), P.anchor, cd, P.anchor && can(P.anchor)].join("|");
  if (!force && key == handKey) return;
  handKey = key;
  const before = lastHand;
  lastHand = [...P.hand, P.anchor];
  const h = $("hand"),
    picked = G.sel !== -1 && G.sel !== "A";
  h.innerHTML = "";
  const a = handCard(" anch" + (G.sel === "A" ? " sel" : "") + (P.anchor && (cd || !can(P.anchor)) ? " no" : ""), P.anchor);
  h.appendChild(a);
  if (P.anchor) {
    a.insertAdjacentHTML(
      "beforeend",
      `<div class="atag">ÂNCORA</div><div class="arel" title="soltar">×</div>` + (cd ? `<div class="cdv">${cd}</div>` : "")
    );
    a.addEventListener("pointerdown", e => {
      if (e.target.classList.contains("arel")) {
        e.stopPropagation();
        releaseAnchor();
      } else startDrag(e, "A");
    });
  } else {
    a.innerHTML = `<div class="lockbox"><div>🔒</div><b>ÂNCORA</b><small>${picked ? "toque aqui" : "selecione uma carta"}</small></div>`;
    a.addEventListener("pointerdown", () => {
      if (picked) setAnchor(G.sel);
    });
  }
  P.hand.forEach((n, i) => {
    const d = handCard((i === G.sel ? " sel" : "") + (can(n) ? "" : " no") + (before && !before.includes(n) ? " new" : ""), n);
    d.addEventListener("pointerdown", e => startDrag(e, i));
    h.appendChild(d);
  });
  for (let k = P.hand.length; k < 4; k++) h.appendChild(handCard(" ghost"));
}
// Âncora: a carta fica fixa na mão e as outras 3 giram
function setAnchor(i) {
  const P = G.p;
  if (P.anchor) return;
  P.anchor = P.hand.splice(i, 1)[0];
  G.sel = -1;
  sfx("pick");
  banner("⚓ " + P.anchor + "<small>fica sempre na mão · as outras 3 giram</small>", 1500);
  renderHand(true);
}
// solta a carta; se ela ainda recarrega, vai para o fim da fila (soltar não pode burlar a recarga)
function releaseAnchor() {
  const P = G.p;
  if (!P.anchor) return;
  if (P.anchorCd > 0) {
    P.queue.push(P.anchor);
    P.hand.push(P.queue.shift());
  } else P.hand.push(P.anchor);
  P.anchor = null;
  G.sel = -1;
  renderHand(true);
}

// ---------- arrastar e tocar ----------
function startDrag(e, i) {
  if (!G || G.over) return;
  e.preventDefault();
  const c = C(nameAt(G.p, i));
  G.drag = { i, x: e.clientX, y: e.clientY, moved: false, over: false, wx: 0, wy: 0, again: G.sel === i };
  G.sel = i;
  renderHand(true);
  const f = $("fly");
  f.width = 160;
  f.height = 200;
  f.getContext("2d").drawImage(cardCanvas(c, G.p.lv(c.n)), 0, 0);
  sfx("pick");
}
window.addEventListener("pointermove", e => {
  const D = G && G.drag;
  if (!D) return;
  if (Math.hypot(e.clientX - D.x, e.clientY - D.y) > 8) D.moved = true;
  const r = cv.getBoundingClientRect(),
    app = $("app").getBoundingClientRect(),
    inside = e.clientY < r.bottom - 4 && e.clientY > r.top,
    f = $("fly").style;
  [D.wx, D.wy] = toWorld(e.clientX, e.clientY);
  D.over = inside && D.moved;
  f.display = D.moved && !inside ? "block" : "none";
  f.left = e.clientX - app.left + "px";
  f.top = e.clientY - app.top + "px";
});
window.addEventListener("pointerup", () => {
  const D = endDrag();
  if (!D) return;
  if (D.over) tryDeploy(D.i, D.wx, D.wy);
  else if (D.again && !D.moved && G.sel === D.i) clearSelection();
}); // tocar de novo tira a seleção
window.addEventListener("pointercancel", () => {
  if (endDrag()) clearSelection();
}); // gesto do sistema interrompeu o arraste
function endDrag() {
  const D = G && G.drag;
  if (!D) return null;
  G.drag = null;
  $("fly").style.display = "none";
  return D;
}
function clearSelection() {
  G.sel = -1;
  G.hover = null;
  renderHand(true);
}
cv.addEventListener("pointerdown", e => {
  if (!G || G.over || G.sel === -1 || G.drag) return;
  tryDeploy(G.sel, ...toWorld(e.clientX, e.clientY));
});
cv.addEventListener("pointermove", e => {
  if (G) G.hover = G.drag || G.sel === -1 ? null : toWorld(e.clientX, e.clientY);
});
cv.addEventListener("pointerleave", () => {
  if (G) G.hover = null;
});

function tryDeploy(i, x, y) {
  if (!G || G.over) return;
  const P = G.p,
    n = nameAt(P, i);
  if (!n) return;
  const c = C(n),
    miss = c.c - P.axe;
  const deny = (msg, ms, ...els) => {
    sfx("err");
    els.forEach(shakeEl);
    banner(`<small>${msg}</small>`, ms);
  };
  if (i === "A" && P.anchorCd > 0) return deny(`⚓ Âncora recarregando · ${Math.ceil(P.anchorCd)} s`, 900, handEl(i));
  if (miss > 0)
    return deny(
      `Falta${miss > 1 ? "m" : ""} ${miss < 1 ? miss.toFixed(1).replace(".", ",") : Math.ceil(miss)} de Axé`,
      900,
      $("exbar"),
      handEl(i)
    );
  if (!zoneOK("p", x, y, c)) {
    overlay({ k: "bad", x, y, d: 450 });
    return deny(`Jogue na área destacada em ${S.cb ? "azul" : "verde"}`, 1000);
  }
  play("p", i, clamp(x, 10, W - 10), y);
  clearSelection();
  sfx("summon");
}
const handEl = i => $("hand").children[i === "A" ? 0 : 1 + i];
function shakeEl(el) {
  if (!el) return;
  el.classList.remove("err");
  void el.offsetWidth;
  el.classList.add("err");
  clearTimeout(el._err);
  el._err = setTimeout(() => el.classList.remove("err"), 480);
}

// ---------- área permitida e prévia da carta ----------
// verde e vermelho; no modo daltônico, azul e laranja
const ZONE_COLORS = {
  normal: {
    ok: "rgba(40,230,150,.22)",
    okLine: "#8affd2",
    okGlow: "#2effb0",
    okGrid: "rgba(200,255,230,.17)",
    okRing: "rgba(60,255,160,.38)",
    okStroke: "#5dffb0",
    bad: "rgba(120,10,20,.42)",
    badStroke: "#ff4a4a",
    badRing: "rgba(255,50,50,.38)"
  },
  daltonico: {
    ok: "rgba(40,150,255,.24)",
    okLine: "#7cc8ff",
    okGlow: "#2a9bff",
    okGrid: "rgba(210,235,255,.18)",
    okRing: "rgba(60,160,255,.4)",
    okStroke: "#7cc8ff",
    bad: "rgba(150,70,0,.45)",
    badStroke: "#ffa040",
    badRing: "rgba(255,140,30,.4)"
  }
};
const zonePalette = () => ZONE_COLORS[S.cb ? "daltonico" : "normal"];
// listras diagonais na área proibida: o contraste não depende só da cor
let zoneStripe = null;
function zoneStripes(g) {
  if (!zoneStripe) {
    const c = document.createElement("canvas");
    c.width = c.height = 14;
    const x = c.getContext("2d");
    x.strokeStyle = "rgba(255,255,255,.16)";
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(-4, 18);
    x.lineTo(18, -4);
    x.moveTo(10, 18);
    x.lineTo(18, 10);
    x.moveTo(-4, 4);
    x.lineTo(4, -4);
    x.stroke();
    zoneStripe = g.createPattern(c, "repeat");
  }
  return zoneStripe;
}
function glowZone(g, x, y, w, h, alpha) {
  const P = zonePalette();
  g.save();
  g.globalAlpha = alpha == null ? 1 : alpha;
  g.fillStyle = P.ok;
  g.fillRect(x, y, w, h);
  g.beginPath();
  for (let gx = Math.ceil((x + 0.1) / TILE) * TILE; gx < x + w; gx += TILE) {
    g.moveTo(gx, y);
    g.lineTo(gx, y + h);
  }
  for (let gy = Math.ceil((y + 0.1) / TILE) * TILE; gy < y + h; gy += TILE) {
    g.moveTo(x, gy);
    g.lineTo(x + w, gy);
  }
  g.strokeStyle = P.okGrid;
  g.lineWidth = 1;
  g.stroke();
  g.setLineDash([9, 6]);
  g.lineDashOffset = -G.t * 26;
  g.strokeStyle = P.okLine;
  g.lineWidth = 2.5;
  g.shadowColor = P.okGlow;
  g.shadowBlur = 9;
  g.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
  g.restore();
}
// destaca onde a carta escolhida pode ser jogada (fica abaixo das unidades)
function drawDeployZone(g) {
  if (G.over) return;
  const c = selectedCard(),
    zf = G.zoneFlash;
  if (c && c.t != "s") {
    const bad = [
      [0, 0, W, RIVER - 7 * TILE],
      [0, H - 8, W, 8]
    ];
    for (const L of [0, 1]) {
      const x0 = L ? W / 2 : 0;
      bad.push(laneOpen("p", L) ? [x0, RIVER - 14, W / 2, 30] : [x0, RIVER - 7 * TILE, W / 2, 7 * TILE + 16]);
    }
    g.fillStyle = zonePalette().bad;
    for (const r of bad) g.fillRect(...r);
    g.fillStyle = zoneStripes(g);
    for (const r of bad) g.fillRect(...r);
    glowZone(g, 0, RIVER + 16, W, H - 8 - (RIVER + 16));
    for (const L of [0, 1]) if (laneOpen("p", L)) glowZone(g, L ? W / 2 : 0, RIVER - 7 * TILE, W / 2, 7 * TILE - 14);
  } else if (!c) {
    for (const L of [0, 1])
      if (zf[L] > 0 && laneOpen("p", L))
        glowZone(g, L ? W / 2 : 0, RIVER - 7 * TILE, W / 2, 7 * TILE - 14, Math.min(1, zf[L]) * (0.55 + 0.45 * Math.sin(G.t * 8)));
  }
  if (!c) return;
  const pos = G.drag ? (G.drag.over ? [G.drag.wx, G.drag.wy] : null) : G.hover || null;
  if (!pos) return;
  const P = zonePalette(),
    [x, y] = pos,
    ok = zoneOK("p", x, y, c);
  if (c.t == "s") {
    const R = c.rad * TILE;
    g.save();
    g.fillStyle = ok ? "rgba(150,255,205,.24)" : "rgba(255,60,60,.26)";
    g.beginPath();
    g.arc(x, y, R, 0, 7);
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = ok ? "#effff6" : "#ff5a5a";
    g.shadowColor = ok ? "#2effb0" : "#ff2a2a";
    g.shadowBlur = 10;
    g.stroke();
    g.shadowBlur = 0;
    g.setLineDash([5, 5]);
    g.lineDashOffset = G.t * 20;
    g.lineWidth = 1.5;
    g.strokeStyle = ok ? "#ffffffaa" : "#ffb0b0aa";
    g.beginPath();
    g.arc(x, y, R * 0.6, 0, 7);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = ok ? "#fff" : "#ff5a5a";
    g.beginPath();
    g.arc(x, y, 3, 0, 7);
    g.fill();
    g.restore();
    return;
  }
  const xc = Math.max(10, Math.min(W - 10, x)),
    r0 = c.t == "b" ? 15 : c.sz || 10;
  g.save();
  if (c.rg > 2 || (c.t == "b" && c.rg)) {
    g.strokeStyle = ok ? "#ffffffb0" : "#ff9a9ab0";
    g.setLineDash([4, 4]);
    g.lineDashOffset = -G.t * 12;
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(xc, y, c.rg * TILE, 0, 7);
    g.stroke();
    g.setLineDash([]);
  }
  const im = spriteOf(c, "p"),
    hh = c.t == "b" ? 44 : (c.sz || 12) * 4.6,
    ww = im ? (hh * im.width) / im.height : 0;
  const spots = groupSpots(c, xc, y);
  for (const [px, py] of spots) {
    g.beginPath();
    g.ellipse(px, py + r0 * 0.55, r0 * 1.15, r0 * 0.42, 0, 0, 7);
    g.fillStyle = ok ? P.okRing : P.badRing;
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = ok ? P.okStroke : P.badStroke;
    g.stroke();
  }
  if (im) {
    g.globalAlpha = 0.62;
    for (const [px, py] of spots) g.drawImage(im, px - ww / 2, py + r0 * 0.55 - hh, ww, hh);
    g.globalAlpha = 1;
  }
  if (!ok) {
    g.strokeStyle = zonePalette().badStroke;
    g.lineWidth = 4;
    g.shadowColor = "#000";
    g.shadowBlur = 4;
    drawX(g, xc, y, 11);
  }
  g.restore();
}
