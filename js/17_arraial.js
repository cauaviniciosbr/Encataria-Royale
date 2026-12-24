// Evento Arraial da Encantaria: Axé em dobro, bot com o deck da festa e fitas como prêmio
"use strict";
const ARRAIAL = {
  nome: "Arraial da Encantaria",
  deck: ["Bumba-meu-boi", "Boitatá", "Saci-Pererê", "Curupira", "Mula-sem-Cabeça", "Iara", "Boto-cor-de-rosa", "Vitória-Régia"]
};
const PARTY_COLORS = ["#e03a3a", "#ffd000", "#2f8fff", "#3aa82a", "#ff7ac0", "#ff8a1a"];
function ensureEvent() {
  if (!S.ev || typeof S.ev != "object") S.ev = { fitas: 0, arca: 0, emote: 0, jogos: 0 };
}
function startEvent() {
  ensureEvent();
  startBattle({ event: true });
}
const arraialDeck = () => shuffle([...ARRAIAL.deck]);
// o bot acompanha o seu deck: cartas um nível abaixo da média (as torres ficam no nível 1)
function arraialLevel() {
  const avg = S.deck.reduce((a, n) => a + S.col[n].lv, 0) / 8;
  return n => clamp(Math.round(avg - 1), 1, RAR[C(n).r].max);
}
function arraialReward(win) {
  S.ev.jogos++;
  if (!win) return ["Sem perda de troféus no Arraial"];
  const gold = ARENAS[G.ai].gold,
    lines = ["🎀 +1 fita do Arraial", `🪙 +${gold} ouro`];
  S.ev.fitas++;
  S.gold += gold;
  countWin();
  if (S.ev.fitas >= 3 && !S.ev.arca) {
    S.ev.arca = 1;
    lines.push("🎁 " + chestOrGold("arca"));
  }
  if (S.ev.fitas >= 5 && !S.ev.emote) {
    S.ev.emote = 1;
    lines.push('<span style="color:#ffd45a">💃 Emote Quadrilha liberado!</span>');
  }
  return lines;
}
function openEvent() {
  ensureEvent();
  const f = S.ev.fitas;
  $("mRoadBox").innerHTML = `<h3>🎉 ${ARRAIAL.nome}</h3>
 <div class="evBanner"><svg viewBox="0 0 300 40">${partyFlagsSvg()}</svg></div>
 <div style="font-size:13px;font-weight:700;line-height:1.45;margin:6px 2px">Festa junina na mata! Nas partidas do Arraial o <b>Axé corre em dobro a partida inteira</b> e a arena ganha bandeirinhas e fogueira. O bot joga com o deck da festa: Bumba-meu-boi, Boitatá, Saci e companhia.<br>Não vale troféus. <b>Cada vitória dá 1 fita.</b></div>
 <div class="mis"><div class="mt"><b>3 fitas</b><span>🎁 Arca Bandeirante</span></div><div class="mb"><div style="width:${Math.min(100, (f / 3) * 100)}%"></div><span>${Math.min(f, 3)} / 3</span></div>${S.ev.arca ? `<div class="mc">✔ Recebida</div>` : ""}</div>
 <div class="mis"><div class="mt"><b>5 fitas</b><span>💃 Emote Quadrilha</span></div><div class="mb"><div style="width:${Math.min(100, (f / 5) * 100)}%"></div><span>${Math.min(f, 5)} / 5</span></div>${S.ev.emote ? `<div class="mc">✔ Liberado</div>` : ""}</div>
 <div class="mrow"><button class="btn" id="roadX">Fechar</button><button class="btn y" id="evGo">Jogar Arraial</button></div>`;
  openModal("mRoad");
  $("roadX").onclick = () => closeModal("mRoad");
  $("evGo").onclick = () => {
    closeModal("mRoad");
    startEvent();
  };
}
function partyFlagsSvg() {
  let s = `<path d="M0 6 Q150 30 300 6" stroke="#5a3818" stroke-width="1.5" fill="none"/>`;
  for (let i = 0; i < 15; i++) {
    const x = 10 + i * 19.5,
      t = x / 300,
      y = 6 + (1 - (2 * t - 1) ** 2) * 12;
    s += `<path d="M${x - 6} ${y} L${x + 6} ${y} L${x} ${y + 14}Z" fill="${PARTY_COLORS[i % 6]}" stroke="#2a170a" stroke-width=".8"/>`;
  }
  return s;
}
// bandeirinhas e fogueiras, por baixo das unidades
function drawParty(g) {
  g.save();
  g.fillStyle = "rgba(40,10,60,.22)";
  g.fillRect(0, 0, W, H);
  for (const [y0, sag] of [
    [34, 26],
    [RIVER - 58, 18],
    [RIVER + 60, 18],
    [H - 60, 26]
  ]) {
    g.strokeStyle = "#3a2414";
    g.lineWidth = 1.2;
    g.beginPath();
    for (let x = 0; x <= W; x += 6) {
      const t = x / W,
        y = y0 + (1 - (2 * t - 1) ** 2) * sag;
      x ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
    for (let i = 0; i < 18; i++) {
      const x = 10 + i * 20,
        t = x / W,
        y = y0 + (1 - (2 * t - 1) ** 2) * sag,
        sw = Math.sin(G.t * 3 + i) * 1.5;
      g.fillStyle = PARTY_COLORS[i % 6];
      g.beginPath();
      g.moveTo(x - 6, y);
      g.lineTo(x + 6, y);
      g.lineTo(x + sw, y + 13);
      g.closePath();
      g.fill();
      g.strokeStyle = "#2a170a88";
      g.lineWidth = 0.8;
      g.stroke();
    }
  }
  // fogueiras nos cantos do rio
  for (const fx of [22, W - 22]) {
    const fy = RIVER,
      fl = 0.7 + 0.3 * Math.sin(G.t * 14 + fx);
    const gr = g.createRadialGradient(fx, fy, 2, fx, fy, 40);
    gr.addColorStop(0, `rgba(255,190,80,${0.45 * fl})`);
    gr.addColorStop(1, "rgba(255,120,30,0)");
    g.fillStyle = gr;
    g.fillRect(fx - 40, fy - 40, 80, 80);
    g.fillStyle = "#5a3818";
    g.fillRect(fx - 9, fy + 4, 18, 4);
    g.fillStyle = "#ff8a1a";
    g.beginPath();
    g.moveTo(fx - 7, fy + 5);
    g.quadraticCurveTo(fx, fy - 16 * fl, fx + 7, fy + 5);
    g.fill();
    g.fillStyle = "#ffe04a";
    g.beginPath();
    g.moveTo(fx - 3, fy + 5);
    g.quadraticCurveTo(fx, fy - 8 * fl, fx + 3, fy + 5);
    g.fill();
  }
  g.restore();
}
