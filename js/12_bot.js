// Bot: estratégia e níveis por arena
"use strict";
// Funciona para os dois lados (s = "e" ou "p"). Trabalha em y "canônico":
// 0 é o fundo do próprio campo e RIVER é o rio, como se o bot sempre jogasse de cima.
// think: intervalo entre decisões · err: chance de errar · spell: exigência de valor no feitiço
// react: chance de defender · push: Axé que junta antes de atacar
// níveis validados por simulação: cada um vence o anterior (54% a 59%); o forte é o paciente
// prettier-ignore
const BOTLV=[
 {nome:"Aprendiz",think:[1.4,2.0],err:.35,spell:.95,react:.35,push:7.2},
 {nome:"Caboclo",think:[1.6,2.2],err:.25,spell:1.15,react:.55,push:8.0},
 {nome:"Mateiro",think:[1.7,2.3],err:.15,spell:1.3,react:.72,push:8.6},
 {nome:"Pajé",think:[1.8,2.4],err:.08,spell:1.45,react:.86,push:9.1},
 {nome:"Encantado",think:[1.8,2.4],err:.03,spell:1.65,react:.96,push:9.4}];
const BOT_TUT = { nome: "Tutorial", think: [2.6, 3.6], err: 0.5, spell: 9, react: 0.4, push: 10.5 };
function botCfg() {
  return G.tut ? BOT_TUT : G.event ? BOTLV[G.ai >= 3 ? 1 : 0] : BOTLV[G.ai];
}
const dpsOf = (c, lv) => ((c.dmg || 0) / (c.hs || 1)) * (c.ct || 1) * lvMult(c, lv);
function smartBot(s, dt, cfg) {
  const Q = G[s],
    foe = s == "e" ? "p" : "e",
    Y = y => (s == "e" ? y : H - y);
  Q.think = (Q.think || 0) - dt;
  if (Q.think > 0) return;
  Q.think = rand(cfg.think[0], cfg.think[1]) * (G.x2 || G.phase != "normal" ? 0.8 : 1);
  const hand = Q.hand.map((n, i) => ({ c: C(n), i, lv: Q.lv(n) })).filter(o => o.c.c <= Q.axe);
  if (!hand.length) return;
  const foes = G.ents.filter(e => e.side == foe && !e.tower && e.hp > 0 && !(e.dep > 0) && e.c);
  const mine = G.ents.filter(e => e.side == s && !e.tower && e.hp > 0 && e.c);
  const foeT = G.ents.filter(e => e.tower && e.side == foe && e.hp > 0);
  const put = (o, x, cy) => {
    x = Math.max(14, Math.min(W - 14, x));
    if (o.c.t != "s") cy = Math.max(24, Math.min(RIVER - 24, cy));
    const y = Y(cy);
    if (!zoneOK(s, x, y, o.c)) return false;
    play(s, o.i, x, y);
    return true;
  };
  // 1) feitiço que vale a pena (grupos de tropas ou terminar uma torre)
  for (const o of hand.filter(o => o.c.t == "s" && o.c.dmg > 0)) {
    const R = o.c.rad * TILE,
      dmg = o.c.dmg * lvMult(o.c, o.lv);
    let best = null,
      bv = 0;
    for (const t of foes.concat(foeT)) {
      let v = 0;
      for (const e of foes)
        if (Math.hypot(e.x - t.x, e.y - t.y) < R + e.r * 0.5)
          v += (e.c.c / (e.c.ct || 1)) * Math.min(1.2, (dmg / Math.max(1, e.hp)) * 0.8 + 0.25);
      for (const w of foeT) if (Math.hypot(w.x - t.x, w.y - t.y) < R + w.r) v += w.hp <= dmg * 0.35 ? 20 : 0.5;
      if (v > bv) {
        bv = v;
        best = t;
      }
    }
    if (best && bv >= o.c.c * cfg.spell) {
      const lead = best.tower ? 0 : (best.c && best.c.sp ? SPD[best.c.sp] * 0.45 : 0) * (best.side == "p" ? -1 : 1);
      if (put(o, best.x, Y(best.y + lead))) return;
    }
  }
  // 2) defesa contra quem chegou no meu lado (ou está na ponte)
  const threat = foes.filter(e => Y(e.y) < RIVER + 45);
  if (threat.length && Math.random() < cfg.react) {
    const lead = threat.slice().sort((a, b) => Y(a.y) - Y(b.y))[0],
      lane = lead.x < W / 2 ? 0 : 1;
    const air = threat.some(e => e.air),
      hp = threat.reduce((a, e) => a + e.hp, 0),
      swarm = threat.length >= 3,
      bldOnly = threat.every(e => e.c.tg == "B");
    let best = null,
      bs = -1e9;
    for (const o of hand) {
      const c = o.c;
      if (c.t == "s" || c.tg == "B" || c.heal) continue;
      if (air && c.tg != "a") continue;
      const d = dpsOf(c, o.lv);
      let sc = (d * (hp > 900 ? 1.4 : 1)) / Math.max(1, c.c);
      if (swarm && (c.aoe || (c.ct || 1) >= 2)) sc += 25;
      if (bldOnly && c.t == "b") sc += 35;
      if (c.t == "b" && !bldOnly) sc -= 4;
      sc -= c.c * 1.6;
      if (c.c > Q.axe - 1 && threat.length < 2) sc -= 6;
      if (sc > bs) {
        bs = sc;
        best = o;
      }
    }
    if (best) {
      const c = best.c;
      let x, cy;
      if (c.t == "b") {
        x = W / 2 + (lane ? 22 : -22);
        cy = RIVER - 100;
      } else if (c.rg > 2) {
        x = BRX[lane] + (lane ? -24 : 24);
        cy = Math.min(Y(lead.y) - 80, RIVER - 70);
      } else {
        x = lead.x;
        cy = Math.min(Y(lead.y) - 34, RIVER - 26);
      }
      if (Math.random() < cfg.err) x += rand(-70, 70);
      if (put(best, x, cy)) return;
    }
  }
  // 3) contra-ataque: apoia as minhas tropas que estão avançando
  const pushers = mine.filter(e => !e.bld && Y(e.y) > RIVER - 90 && e.hp > e.max * 0.35 && e.c.tg != undefined);
  if (pushers.length && Q.axe >= 4.5 && Math.random() < cfg.react) {
    const lane = pushers[0].x < W / 2 ? 0 : 1;
    const sup =
      hand.filter(o => o.c.t == "u" && o.c.tg != "B" && !o.c.heal).sort((a, b) => (b.c.rg > 2) - (a.c.rg > 2) || a.c.c - b.c.c)[0] ||
      hand.find(o => o.c.heal && pushers.length >= 2);
    if (sup && put(sup, BRX[lane] + rand(-10, 10), RIVER - 40)) return;
  }
  // 4) ataque planejado: tanque atrás + apoio
  const limit = G.x2 || G.phase != "normal" ? cfg.push - 2.2 : cfg.push;
  if (Q.axe >= limit) {
    const tw = foeT.filter(e => e.kind == "side");
    let lane = Math.random() < 0.5 ? 0 : 1;
    if (tw.length == 1) lane = tw[0].x < W / 2 ? 0 : 1;
    else if (tw.length == 2) lane = (tw[0].hp < tw[1].hp ? tw[0] : tw[1]).x < W / 2 ? 0 : 1;
    const units = hand.filter(o => o.c.t == "u").sort((a, b) => b.c.hp * (b.c.ct || 1) - a.c.hp * (a.c.ct || 1));
    if (!units.length) return;
    const tank = units[0],
      big = tank.c.hp * (tank.c.ct || 1) >= 800;
    if (put(tank, BRX[lane] + rand(-8, 8), big ? RIVER - 150 : RIVER - 26)) {
      schedule(big ? 2.4 : 1.1, () => {
        const o = G[s].hand
          .map((n, i) => ({ c: C(n), i }))
          .filter(o => o.c.t == "u" && o.c.n != tank.c.n && o.c.c <= G[s].axe && o.c.rg > 2)[0];
        if (o) {
          const y = Y(big ? RIVER - 110 : RIVER - 60),
            x = BRX[lane];
          if (zoneOK(s, x, y, o.c)) play(s, o.i, x, y);
        }
      });
    }
    return;
  }
  // 5) Axé cheio: não desperdiça, joga algo barato lá atrás
  if (Q.axe >= 9.7) {
    const o = hand.filter(o => o.c.t != "s").sort((a, b) => a.c.c - b.c.c)[0];
    if (o) put(o, BRX[Math.random() < 0.5 ? 0 : 1] + rand(-20, 20), RIVER - 150);
  }
}
// na Arena 1 o Axé do bot enche 4% mais devagar (iniciante vence ~65% com cartas no nível 1)
const BOT_AXE = [0.96, 1, 1, 1, 1];
function bot(dt) {
  if (G.tut) return tutBot(dt);
  if (!G.event) G.e.axe -= (1 - BOT_AXE[G.ai]) * axeRate() * dt;
  smartBot("e", dt, botCfg());
}
