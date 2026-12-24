// Lendas: a mecânica própria de cada personagem, reunida numa tabela
"use strict";
// txt: explicação na carta · aoAcertar(u, alvo, atingidos) · aoChegar(u): 1 s depois de entrar
// aoMorrer(u) · aCadaQuadro(u, dt) · espinhos: dano devolvido a quem bate de perto
const LENDAS = {
  Curupira: {
    txt: "Pés virados: o alvo fica confuso e anda para trás por 1,2 s (no máximo a cada 3,5 s).",
    aoAcertar(u, t) {
      if (t.confCd > G.t || t.tower || t.bld) return;
      addStatus(t, "conf", 1.2);
      t.confCd = G.t + 3.5;
    }
  },
  "Saci-Pererê": {
    txt: "Redemoinho: a cada 6 s some e reaparece ao lado do alvo; o 1º golpe dá dano dobrado.",
    aCadaQuadro(u, dt) {
      if (u.dep > 0 || u.stun > 0) return;
      u.tp = (u.tp ?? 2.5) - dt;
      if (u.tp > 0) return;
      u.tp = 0.4;
      const t = u.tgt && u.tgt.hp > 0 ? u.tgt : laneTarget(u);
      if (!t) return;
      const d = dist(t, u);
      if (d <= 2.5 * TILE || d >= 7 * TILE) return;
      const swirl = () => G.fx.push({ k: "vfx", img: "v_redemoinho", x: u.x, y: u.y, r: 16, t: 0.5, T: 0.5 }),
        k = (t.r + u.r + 4) / d;
      swirl();
      u.x = t.x + (u.x - t.x) * k;
      u.y = t.y + (u.y - t.y) * k;
      u._lx = u.x;
      u._ly = u.y;
      swirl();
      u.dbl = true;
      u.tp = 6;
      u.cd = Math.min(u.cd, 0.15);
      u.tgt = t;
      u.locked = true;
    }
  },
  Iara: {
    txt: "Canto: a cada 3 ataques, encanta a tropa atingida por 1,5 s.",
    aoAcertar(u, t) {
      u.hits = (u.hits || 0) + 1;
      if (u.hits % 3 || t.tower || t.bld) return;
      addStatus(t, "charm", 1.5);
      floatText(t.x, t.y - 16, "♪", "#8fe0ff");
    }
  },
  "Boto-cor-de-rosa": {
    txt: "Encanto: ao chegar, encanta a tropa inimiga mais próxima por 2 s.",
    aoChegar(u) {
      const t = troopsNear(otherSide(u.side), u.x, u.y, 4.5 * TILE).sort((a, b) => dist(a, u) - dist(b, u))[0];
      if (!t) return;
      addStatus(t, "charm", 2);
      floatText(t.x, t.y - 18, "♥", "#ff9ac4");
      ring(t, 18, "#ff9ac4", 0.5);
    }
  },
  Mapinguari: {
    txt: "Urro: ao chegar, atordoa as tropas inimigas em volta por 1 s.",
    aoChegar(u) {
      for (const t of troopsNear(otherSide(u.side), u.x, u.y, 3 * TILE)) addStatus(t, "stun", 1);
      ring(u, 3 * TILE, "#e0e0a0", 0.5);
      shake(0.2);
      sfx("boom");
    }
  },
  Cuca: {
    txt: "Poção: tudo o que a poção atinge fica lento por 1,5 s.",
    aoAcertar(u, t, all) {
      for (const e of all) if (!e.tower) addSlow(e, 1.5);
    }
  },
  "Mula-sem-Cabeça": {
    txt: "Brasa: o alvo queima por 3 s e fica lento.",
    aoAcertar(u, t) {
      addSlow(t, 1.2);
      burn(t, u.dmg * 0.15, 3, "fogo");
    }
  },
  Boitatá: {
    txt: "Fogo-fátuo: o que ele atinge queima por 3 s.",
    aoAcertar(u, t, all) {
      for (const e of all) burn(e, u.dmg * 0.15, 3, "fogo");
    }
  },
  "Cobra-Norato": {
    txt: "Troca de pele: uma vez, ao chegar à metade da vida, recupera 25%.",
    aCadaQuadro(u) {
      if (u.shed || u.hp <= 0 || u.hp >= u.max * 0.5) return;
      u.shed = true;
      u.hp = Math.min(u.max, u.hp + u.max * 0.25);
      floatText(u.x, u.y - 24, "Troca de pele!", "#c8e05a");
      for (let i = 0; i < 14; i++)
        G.parts.push({ x: u.x, y: u.y, vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 90, t: 0.6, col: "#c8e05a", r: 3 });
    }
  },
  "Corpo-Seco": {
    txt: "A terra rejeita: na primeira vez que cai, levanta de novo com 40% da vida.",
    aoMorrer(u) {
      if (u.risen) return;
      const { side, c, lv, x, y } = u;
      schedule(1.1, () => {
        const n = spawnUnit(side, c, x, y, lv, 0.35);
        n.hp = n.max * 0.4;
        n.risen = true;
        floatText(x, y - 20, "Levantou!", "#c8f5a0");
      });
    }
  },
  "Matinta Pereira": {
    txt: "Assobio: o alvo atingido fica lento por 1 s.",
    aoAcertar(u, t) {
      if (!t.tower) addSlow(t, 1);
    }
  },
  Benzedeira: { txt: "Benzeção: além de curar, tira lentidão, atordoamento, queimadura e confusão dos aliados." }, // cleanse()
  "Bumba-meu-boi": {
    txt: "Festa: ao chegar, anima os aliados próximos (+25% de velocidade e de ataque por 4 s).",
    aoChegar(u) {
      for (const a of troopsNear(u.side, u.x, u.y, 4 * TILE)) addStatus(a, "fest", 4);
      ring(u, 4 * TILE, "#ffd000", 0.6);
    }
  },
  Lobisomem: {
    txt: "Fúria: com menos da metade da vida, ataca 40% mais rápido.",
    aCadaQuadro(u, dt) {
      if (u.hp < u.max * 0.5 && !(u.stun > 0)) u.cd -= dt * 0.4;
    }
  },
  Surucucu: {
    txt: "Veneno: o alvo perde vida por 2 s.",
    aoAcertar(u, t) {
      burn(t, u.dmg * 0.25, 2, "veneno");
    }
  },
  Ipupiara: {
    txt: "Arrasto: a cada golpe puxa o alvo para perto.",
    aoAcertar(u, t) {
      if (t.tower || t.bld || u.hp <= 0) return;
      const d = dist(u, t) || 1,
        k = Math.min(14, d - u.r - t.r);
      if (k > 0) {
        t.x += ((u.x - t.x) / d) * k;
        t.y += ((u.y - t.y) / d) * k;
      }
    }
  },
  Mandacaru: { txt: "Espinhos: quem o ataca corpo a corpo leva dano de volta.", espinhos: 22 },
  Assombração: {
    txt: "Susto: o primeiro toque empurra o alvo para trás.",
    aoAcertar(u, t) {
      if (u.scared || t.tower || t.bld) return;
      u.scared = true;
      const d = dist(t, u) || 1;
      t.x += ((t.x - u.x) / d) * 24;
      t.y += ((t.y - u.y) / d) * 24;
      floatText(t.x, t.y - 16, "!", "#dfe8f2");
    }
  },
  "Enxame de Anhangás": { txt: "Revoada: espíritos rápidos, ótimos para distrair." },
  Encruzilhada: { txt: "Ponto de encontro: chama Assombrações a cada 7 s." }
};
const NO_LEGEND = {};
const legendOf = u => (u.c && LENDAS[u.c.n]) || NO_LEGEND;

// ---------- estados: conf, charm, fest e stun em segundos restantes ----------
function addStatus(e, k, t) {
  if (!e.tower && !e.bld && e.hp > 0) e[k] = Math.max(e[k] || 0, t);
}
function addSlow(e, t) {
  e.slow = Math.max(e.slow || 0, t);
}
function burn(e, dps, dur, kind) {
  if (e.hp <= 0) return;
  e.burnT = Math.max(e.burnT || 0, dur);
  e.burnD = Math.max(e.burnD || 0, dps);
  e.burnK = kind;
}
function ring(e, r, col, t) {
  G.fx.push({ k: "ring", x: e.x, y: e.y, r, col, t, T: t });
}
function cleanse(u) {
  for (const a of friendsNear(u)) {
    if (a.slow > 0 || a.burnT > 0 || a.conf > 0 || a.stun > 0) floatText(a.x, a.y - 14, "✚", "#fff2a0");
    a.slow = a.burnT = a.conf = a.charm = a.stun = 0;
  }
}
// confuso ou encantado: a unidade não age neste quadro
function holdCharmed() {
  for (const u of G.ents) if ((u.conf > 0 || u.charm > 0) && !(u.dep > 0)) u.stun = Math.max(u.stun || 0, 1e-4);
}
function updateLegends(dt) {
  for (const u of G.ents) {
    if (u.tower || u.hp <= 0) continue;
    const each = legendOf(u).aCadaQuadro;
    if (u.conf > 0) {
      u.conf -= dt;
      const ny = u.y + (u.side == "p" ? 1 : -1) * SPD[u.c.sp] * 0.5 * dt,
        onBridge = Math.abs(u.x - BRX[0]) < 20 || Math.abs(u.x - BRX[1]) < 20;
      if (u.air || onBridge || Math.abs(ny - RIVER) >= 14) u.y = clamp(ny, 10, H - 10);
    }
    if (u.charm > 0) u.charm -= dt;
    if (u.fest > 0) {
      u.fest -= dt;
      if (!(u.stun > 0)) u.cd -= dt * 0.25;
    }
    if (u.burnT > 0) updateBurn(u, dt);
    if (each) each(u, dt);
  }
}
function updateBurn(u, dt) {
  u.burnT -= dt;
  u.burnAcc = (u.burnAcc || 0) + u.burnD * dt;
  if (Math.random() < dt * 14)
    G.parts.push({
      x: u.x + (Math.random() - 0.5) * u.r,
      y: u.y - u.r * 0.6,
      vx: 0,
      vy: -30,
      t: 0.4,
      col: u.burnK == "veneno" ? "#7aff6a" : Math.random() < 0.5 ? "#ffb02a" : "#ff5a1a",
      r: 2.5
    });
  if (u.burnAcc >= 12 || u.burnT <= 0) {
    const d = u.burnAcc;
    u.burnAcc = 0;
    if (d >= 1) hurt(u, d);
  } // o dano sai em parcelas
}
