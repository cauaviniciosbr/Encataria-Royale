// Combate: criar tropas, escolher alvo, andar, atacar, causar dano e feitiços
"use strict";
// ---------- entrada no campo ----------
// dep: segundos caindo no campo antes de agir
function spawnUnit(side, c, x, y, lv, dep = 1) {
  const m = lvMult(c, lv),
    u = {
      side,
      c,
      lv,
      x,
      y,
      hp: c.hp * m,
      max: c.hp * m,
      dmg: (c.dmg || 0) * m,
      cd: 0.5,
      r: c.sz,
      air: !!c.air,
      slow: 0,
      stun: 0,
      hit: 0,
      dep,
      tgt: null
    };
  G.ents.push(u);
  return u;
}
function spawnBuilding(side, c, x, y, lv) {
  const m = lvMult(c, lv),
    b = {
      side,
      c,
      lv,
      x,
      y,
      hp: c.hp * m,
      max: c.hp * m,
      dmg: (c.dmg || 0) * m,
      cd: c.every ? 2 : 0.5,
      r: 15,
      bld: 1,
      life: c.life,
      air: 0,
      slow: 0,
      stun: 0,
      hit: 0,
      dep: 1
    };
  G.ents.push(b);
  return b;
}
// posições de um grupo: em círculo em volta do ponto tocado
function groupSpots(c, x, y) {
  const n = c.ct || 1,
    d = n > 3 ? 16 : n > 1 ? 12 : 0;
  return Array.from({ length: n }, (_, k) => {
    const a = (k / n) * Math.PI * 2 + 0.3;
    return [x + Math.cos(a) * d, y + Math.sin(a) * d];
  });
}
function spawnCard(side, c, x, y, lv) {
  let u;
  if (c.t == "b") u = spawnBuilding(side, c, x, y, lv);
  else for (const [px, py] of groupSpots(c, x, y)) u = spawnUnit(side, c, px, py, lv);
  for (let i = 0; i < 10; i++)
    G.parts.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 80,
      vy: (Math.random() - 0.5) * 80,
      t: 0.5,
      col: side == "p" ? "#9fd3ff" : "#ffb0a0",
      r: 3
    });
  const arrive = legendOf(u).aoChegar;
  if (arrive)
    schedule(1, () => {
      if (u.hp > 0) arrive(u);
    });
}
// joga a carta i da mão ("A" = Âncora) no ponto x,y
function play(side, i, x, y) {
  const Q = G[side],
    n = nameAt(Q, i),
    c = C(n),
    lv = Q.lv(n);
  Q.axe -= c.c;
  if (i === "A") Q.anchorCd = ANCHOR_CD;
  else {
    Q.hand.splice(i, 1);
    Q.queue.push(n);
    Q.hand.splice(i, 0, Q.queue.shift());
  }
  floatText(x, y, "-" + c.c, side == "p" ? "#7af0e0" : "#ff8a8a");
  if (c.t == "s") G.fx.push({ k: "spellfly", x0: 180, y0: TY[side + "K"], x, y, t: 0.55, T: 0.55, c, side, lv });
  else spawnCard(side, c, x, y, lv);
  if (side == "p") {
    missionPlay(c, i);
    tutorialPlay(c, y);
  }
}
// onde cada lado pode jogar: o próprio campo e, depois de derrubar uma torre lateral, um pedaço do outro
const laneOpen = (side, L) => !G.ents.some(e => e.tower && e.side != side && e.kind == "side" && e.x == BRX[L]);
function zoneOK(side, x, y, c) {
  if (c.t == "s") return y > 4 && y < H - 4 && x > 0 && x < W;
  const cy = side == "p" ? H - y : y; // visto do fundo do próprio campo: 0 atrás, RIVER no rio
  if (cy <= RIVER - 16 && cy > 8) return true;
  return cy < RIVER + 7 * TILE && cy > RIVER + 14 && laneOpen(side, x < W / 2 ? 0 : 1);
}

// ---------- alvo e movimento ----------
const enemiesOf = s => G.ents.filter(e => e.side != s && e.hp > 0 && !(e.dep > 0));
const troopsNear = (side, x, y, r) =>
  G.ents.filter(e => e.side == side && !e.tower && !e.bld && e.hp > 0 && !(e.dep > 0) && Math.hypot(e.x - x, e.y - y) < r + e.r);
function canHit(u, e) {
  const tg = u.c ? u.c.tg : "a";
  if (tg == "B") return !!(e.tower || e.bld);
  return !(e.air && tg == "g");
}
function nearest(u, list, maxd) {
  let best = null,
    bd = maxd;
  for (const e of list) {
    if (!canHit(u, e)) continue;
    const d = dist(e, u) - e.r;
    if (d < bd) {
      bd = d;
      best = e;
    }
  }
  return best;
}
function laneTarget(u) {
  const lane = u.x < W / 2 ? 0 : 1,
    foe = otherSide(u.side);
  return (
    G.ents.find(e => e.tower && e.side == foe && e.kind == "side" && e.x == BRX[lane] && e.hp > 0) ||
    G.ents.find(e => e.tower && e.side == foe && e.kind == "king")
  );
}
function moveTo(u, tx, ty, dt) {
  if (u.fest > 0) dt *= 1.25;
  let gx = tx,
    gy = ty;
  const mySide = u.y > RIVER;
  if (!u.air && mySide != ty > RIVER && Math.abs(u.y - RIVER) < 200) {
    // precisa atravessar: vai pela ponte mais próxima
    const bx = Math.abs(u.x - BRX[0]) < Math.abs(u.x - BRX[1]) ? BRX[0] : BRX[1];
    gx = bx;
    if (Math.abs(u.x - bx) > 10) gy = Math.abs(u.y - RIVER) < 28 ? u.y : RIVER + (mySide ? 28 : -28);
    else gy = RIVER + (mySide ? -30 : 30);
  }
  const dx = gx - u.x,
    dy = gy - u.y,
    d = Math.hypot(dx, dy) || 1;
  let sp = SPD[u.c.sp] * (u.slow > 0 ? 0.55 : 1);
  if (G.envOn > 0 && G.arena.fx == "rain" && !u.air) sp *= 0.8;
  const st = Math.min(d, sp * dt);
  u.x += (dx / d) * st;
  u.y += (dy / d) * st;
  u.face = dx < 0 ? -1 : 1;
}
// contorna torres e construções: sem isto, quem nasce bem atrás de uma fica empurrando-a para sempre
function slideAround(u, o, dt) {
  if (u.dep > 0 || u.stun > 0) return;
  const goal = u.tgt && u.tgt != o ? u.tgt : laneTarget(u);
  if (!goal || goal == o) return;
  const nx = u.x - o.x,
    ny = u.y - o.y,
    nd = Math.hypot(nx, ny) || 0.01,
    gx = goal.x - u.x,
    gy = goal.y - u.y;
  if ((gx * nx + gy * ny) / nd >= 0) return; // o caminho já está livre
  const tx = -ny / nd,
    ty = nx / nd;
  let side = gx * tx + gy * ty;
  if (Math.abs(side) < 1e-3) side = (o.x < W / 2 ? -1 : 1) * tx || 1;
  const k = Math.sign(side) * SPD[u.c.sp] * 0.9 * dt;
  u.x += tx * k;
  u.y += ty * k;
}
function separateUnits(dt) {
  const mob = G.ents.filter(e => !e.tower && e.hp > 0);
  for (let i = 0; i < mob.length; i++)
    for (let j = i + 1; j < mob.length; j++) {
      const a = mob[i],
        b = mob[j];
      if (a.air != b.air) continue;
      const dx = b.x - a.x,
        dy = b.y - a.y,
        d = Math.hypot(dx, dy) || 0.01,
        m = (a.r + b.r) * 0.85;
      if (d >= m) continue;
      // wb: quanto do empurrão fica com b (construção não anda; o maior anda menos)
      const p = m - d,
        wb = a.bld ? 0 : b.bld ? 1 : a.r > b.r * 1.5 ? 0.2 : b.r > a.r * 1.5 ? 0.8 : 0.5;
      if (!a.bld) {
        a.x -= (dx / d) * p * (1 - wb);
        a.y -= (dy / d) * p * (1 - wb);
      }
      if (!b.bld) {
        b.x += (dx / d) * p * wb;
        b.y += (dy / d) * p * wb;
      }
      if (a.bld && !b.bld) slideAround(b, a, dt);
      else if (b.bld && !a.bld) slideAround(a, b, dt);
    }
  for (const u of mob) {
    if (u.bld) continue;
    if (!u.air)
      for (const t of G.ents) {
        if (!t.tower || t.hp <= 0) continue;
        const dx = u.x - t.x,
          dy = u.y - t.y,
          d = Math.hypot(dx, dy) || 0.01,
          m = t.r + u.r * 0.8;
        if (d < m) {
          u.x = t.x + (dx / d) * m;
          u.y = t.y + (dy / d) * m;
          slideAround(u, t, dt);
        }
      }
    if (!u.air && Math.abs(u.y - RIVER) < 14 && Math.abs(u.x - BRX[0]) > 20 && Math.abs(u.x - BRX[1]) > 20)
      u.y = u.y > RIVER ? RIVER + 14 : RIVER - 14;
    u.x = clamp(u.x, 8, W - 8);
    u.y = clamp(u.y, 10, H - 10);
  }
}

// ---------- o que cada unidade faz num quadro ----------
function updateEntity(u, dt) {
  u.hit = Math.max(0, u.hit - dt);
  if (u.dep > 0) {
    u.dep -= dt;
    return;
  }
  if (u.stun > 0) {
    u.stun -= dt;
    return;
  }
  if (u.slow > 0) u.slow -= dt;
  u.cd -= dt * (u.slow > 0 ? 0.65 : 1);
  if (u.tower) updateTower(u);
  else if (u.bld) updateBuilding(u, dt);
  else if (u.c.heal) updateHealer(u, dt);
  else updateTroop(u, dt);
}
function updateTower(u) {
  if (!u.active) return;
  const t = nearest(u, enemiesOf(u.side), u.rg);
  if (t && u.cd <= 0) {
    fire(u, t);
    u.cd = u.hs;
  }
}
function updateBuilding(u, dt) {
  u.life -= dt;
  u.hp -= (u.max / u.c.life) * dt;
  if (u.life <= 0) {
    u.hp = 0;
    return;
  }
  if (u.c.spawn) {
    if (u.cd <= 0) {
      spawnUnit(u.side, C(u.c.spawn), u.x, u.y + (u.side == "p" ? -18 : 18), u.lv, 0.3);
      u.cd = u.c.every;
    }
    return;
  }
  const t = nearest(u, enemiesOf(u.side), u.c.rg * TILE);
  if (t && u.cd <= 0) {
    fire(u, t);
    u.cd = u.c.hs;
  }
}
function updateHealer(u, dt) {
  const friends = G.ents.filter(e => e.side == u.side && !e.tower && !e.bld && e != u && e.hp > 0);
  const hurtOne = friends.find(e => e.hp < e.max && dist(e, u) < 3 * TILE);
  if (hurtOne && u.cd <= 0) {
    fire(u, hurtOne);
    u.cd = u.c.hs;
  }
  const ally = friends.filter(e => !e.c.heal && e.dep <= 0).sort((a, b) => dist(a, u) - dist(b, u))[0];
  if (ally) {
    if (dist(ally, u) > 30) moveTo(u, ally.x, ally.y + (u.side == "p" ? 20 : -20), dt);
    return;
  }
  const t = laneTarget(u);
  if (t && dist(t, u) > reachOf(u.c) + 60) moveTo(u, t.x, t.y, dt);
}
const reachOf = c => c.rg * TILE * (G.envOn > 0 && G.arena.fx == "fog" && c.rg > 2 ? 0.7 : 1); // a névoa encurta o alcance
function updateTroop(u, dt) {
  const c = u.c;
  if (u.tgt && (u.tgt.hp <= 0 || dist(u.tgt, u) > 9 * TILE)) u.tgt = null;
  if (!u.tgt || !u.locked) u.tgt = nearest(u, enemiesOf(u.side), c.tg == "B" ? 99 * TILE : 5.5 * TILE);
  const t = u.tgt || laneTarget(u);
  if (!t) return;
  u.locked = dist(t, u) - t.r - u.r <= reachOf(c);
  if (!u.locked) moveTo(u, t.x, t.y, dt);
  else if (u.cd <= 0) {
    fire(u, t);
    u.cd = c.hs;
  }
}

// ---------- ataque ----------
const PROJ_IMG = {
  Iara: "p_agua",
  Ipupiara: "p_agua",
  Cuca: "p_pocao",
  Boitatá: "v_fogo",
  "Matinta Pereira": "p_espirito",
  Mandacaru: "p_raio"
};
// começa o golpe; quem tem esqueleto só acerta no impacto da animação (0,2 s depois)
function fire(u, t) {
  if (u.tower) return strike(u, t);
  u.atkT0 = G.t;
  u.aim = t; // para o desenho: quem está sendo atacado
  if (u.c.heal) cleanse(u);
  if (RIGS[u.c.n])
    schedule(0.2, () => {
      if (u.hp > 0 && (t.hp > 0 || u.c.heal)) strike(u, t);
    });
  else strike(u, t);
}
function strike(u, t) {
  const c = u.c || {},
    king = u.kind == "king",
    aoe = (c.aoe || 0) * TILE;
  if (c.heal) {
    for (const a of friendsNear(u)) a.hp = Math.min(a.max, a.hp + c.heal * lvMult(c, u.lv));
    G.fx.push({ k: "vfx", img: "v_cura", x: u.x, y: u.y, r: 3 * TILE, t: 0.5, T: 0.5 });
    return;
  }
  if (!u.tower && c.rg <= 1.6) return hitTarget(u, t, u.dmg, aoe);
  G.fx.push({
    k: "proj",
    src: u,
    tgt: t,
    dmg: u.dmg,
    aoe,
    x: u.x,
    y: u.y - (u.tower ? (king ? 20 : 34) : u.air ? 18 : 10),
    spd: u.tower ? 420 : c.arc ? 220 : 300,
    arc: !!c.arc,
    img: u.tower ? (king ? "p_espirito" : TOWERSET[G.ai].shot) : PROJ_IMG[c.n],
    col: c.proj || c.col || "#fff"
  });
}
const friendsNear = u => G.ents.filter(a => a.side == u.side && !a.tower && !a.bld && a.hp > 0 && dist(a, u) < 3 * TILE);
function updateShots(dt) {
  for (const f of G.fx) {
    if (f.k == "spellfly") {
      f.t -= dt;
      if (f.t <= 0 && !f.done) {
        f.done = true;
        castSpell(f);
      }
    }
  }
  for (const f of G.fx) {
    if (f.k != "proj") continue;
    const t = f.tgt,
      dx = t.x - f.x,
      dy = t.y - f.y,
      d = Math.hypot(dx, dy);
    if (d < 8 || t.hp <= 0) {
      if (t.hp > 0 || f.aoe) hitTarget(f.src, t, f.dmg, f.aoe);
      f.dead = true;
    } else {
      f.x += (dx / d) * f.spd * dt;
      f.y += (dy / d) * f.spd * dt;
    }
  }
}
// u acerta t; aoe é o raio em px (0 = só o alvo)
function hitTarget(u, t, d, aoe) {
  const c = u.c;
  if (u.dbl) {
    d *= 2;
    u.dbl = false;
    floatText(t.x, t.y - 20, "×2", "#ffd45a");
  }
  if (t.c && c && c.rg <= 1.6 && u.hp > 0 && legendOf(t).espinhos) hurt(u, legendOf(t).espinhos * lvMult(t.c, t.lv));
  if (aoe) {
    for (const e of enemiesOf(u.side)) if (dist(e, t) < aoe + e.r && canHit(u, e)) hurt(e, d);
    G.fx.push({ k: "ring", x: t.x, y: t.y, r: aoe, col: c ? c.col : "#fff", t: 0.3, T: 0.3 });
  } else {
    hurt(t, d);
    for (let i = 0; i < 4; i++)
      G.parts.push({ x: t.x, y: t.y, vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 90, t: 0.25, col: "#fff", r: 2 });
  }
  const effect = legendOf(u).aoAcertar;
  if (!effect) return;
  effect(u, t, aoe ? G.ents.filter(e => e.side != u.side && e.hp > 0 && dist(e, t) < aoe + e.r) : [t]);
}
function hurt(e, d) {
  if (e.side == "e") G.dmgDone += Math.max(0, Math.min(e.hp, d));
  e.hp -= d;
  e.hit = 0.1;
  if (e.kind == "king") e.active = true;
  if (d >= 1) G.fx.push({ k: "dmg", x: e.x + (Math.random() - 0.5) * 10, y: e.y - e.r, t: 0.6, txt: Math.round(d) });
  if (e.hp <= 0 && !e.tower && !e.fallen) {
    e.fallen = true;
    leaveCorpse(e);
    const die = legendOf(e).aoMorrer;
    if (die) die(e);
  }
}
const SPELL_IMG = {
  Pisadeira: "v_pe",
  "Caldeirão da Cuca": "v_cura",
  "Vitória-Régia": "v_cura",
  "Mãe-d'Água": "v_onda",
  "Poção da Cuca": "v_cura"
};
function castSpell({ c, side, x, y, lv }) {
  const m = lvMult(c, lv),
    R = c.rad * TILE,
    heal = c.fx == "heal";
  G.fx.push({ k: "vfx", img: SPELL_IMG[c.n], x, y, r: R, t: 0.8, T: 0.8, col: c.col });
  for (let i = 0; i < 22; i++) {
    const a = Math.random() * 7;
    G.parts.push({
      x: x + Math.cos(a) * R * 0.5,
      y: y + Math.sin(a) * R * 0.5,
      vx: Math.cos(a) * 90,
      vy: Math.sin(a) * 90 - 30,
      t: 0.6,
      col: c.col,
      r: 3
    });
  }
  for (const e of G.ents) {
    const d = Math.hypot(e.x - x, e.y - y);
    if ((e.dep > 0 && !e.tower) || d > R + e.r) continue;
    if (heal) {
      if (e.side == side && !e.tower && e.hp > 0) e.hp = Math.min(e.max, e.hp + c.heal * m);
      continue;
    }
    if (e.side == side) continue;
    hurt(e, c.dmg * m * (e.tower ? 0.35 : 1)); // feitiço causa só 35% nas torres
    if (c.fx == "stun" && !e.tower) e.stun = c.dur;
    if (c.fx == "slow") e.slow = c.dur;
    if (c.fx == "push" && !e.tower && !e.bld) {
      e.x += ((e.x - x) / (d || 1)) * 30;
      e.y += ((e.y - y) / (d || 1)) * 30;
    }
  }
  if (heal) return;
  if (side == "x") shake(0.15);
  else {
    shake(0.25);
    sfx("spell");
  }
}

// ---------- efeitos visuais curtos ----------
function shake(v) {
  if (S.shk) G.shake = Math.max(G.shake, v);
}
function flash(col, d, a) {
  overlay({ k: "flash", col, d, a });
}
function overlay(o) {
  G.overlays.push({ t0: performance.now(), ...o });
}
function floatText(x, y, txt, col) {
  G.fx.push({ k: "cost", x, y, t: 0.9, txt, col });
}
