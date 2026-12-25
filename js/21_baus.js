// Baús: tempo, abertura e sorteio de cartas
"use strict";
const RARITY_ORDER = ["Comum", "Rara", "Épica", "Lendária"];
const chestMs = k => (CHESTS[k].h * 3600 * 1000) / (S.fast ? 360 : 1); // modo teste: 3 h viram 30 s
const chestLeft = s => s.t + chestMs(s.k) - Date.now();
const speedCost = s => Math.max(0, Math.ceil((chestLeft(s) / chestMs(s.k)) * CHESTS[s.k].h - 1e-9)) * 3; // 3 Muiraquitãs por hora
const chestOrGold = k => {
  if (giveChest(k)) return CHESTS[k].n;
  S.gold += 150;
  return "150 ouro (baús cheios)";
};
function chestModal(i) {
  const s = S.slots[i];
  if (!s) return;
  const ch = CHESTS[s.k];
  if (chestLeft(s) <= 0) return openChest(i);
  const inside = ch.c.map(([r, n, p]) => `${n}× ${r}${p < 1 ? " (" + Math.round(p * 100) + "%)" : ""}`).join(" · "),
    cost = speedCost(s);
  $("mChestBox").innerHTML =
    `<h3>${ch.n}</h3><canvas id="mcv" width="160" height="110" style="width:160px"></canvas><div style="font-size:13px;margin:6px 0">${ch.gold} ouro · ${inside}</div><div style="font-weight:800">Abre em ${fmt(chestLeft(s))}</div>
 <div class="mrow"><button class="btn p" id="spd" ${S.mui < cost ? "disabled" : ""}>Abrir agora · 💚 ${cost}</button><button class="btn" id="mcx">Fechar</button></div><div class="note">3 Muiraquitãs por hora restante.</div>`;
  chestDraw($("mcv").getContext("2d"), s.k, 80, 65, 40);
  openModal("mChest");
  $("mcx").onclick = () => closeModal("mChest");
  $("spd").onclick = () => {
    const now = speedCost(s);
    if (S.mui < now || S.slots[i] !== s) return;
    S.mui -= now;
    openChest(i);
  };
}
// só cartas desbloqueadas; se não houver da raridade, cai para a de baixo
function rollCards(rar, n, ai) {
  let pool = [];
  for (let k = RARITY_ORDER.indexOf(rar == "Lendária" && ai < 2 ? "Épica" : rar); k >= 0 && !pool.length; k--)
    pool = CARDS.filter(c => c.r == RARITY_ORDER[k] && c.a <= ai + 1);
  return Array.from({ length: n }, () => pick(pool).n);
}
function openChest(i) {
  const s = S.slots[i];
  if (!s) return;
  const ch = CHESTS[s.k],
    ai = arenaOf(S.tro),
    got = {};
  S.slots[i] = null;
  S.gold += ch.gold;
  sfx("chest");
  for (const [r, n, p] of ch.c) if (Math.random() < p) for (const name of rollCards(r, n, ai)) got[name] = (got[name] || 0) + 1;
  const cards = Object.entries(got)
    .map(([n, q]) => ({ c: C(n), q, conv: S.col[n].lv >= RAR[C(n).r].max ? q * RAR[C(n).r].conv : 0 }))
    .sort((a, b) => RARITY_ORDER.indexOf(a.c.r) - RARITY_ORDER.indexOf(b.c.r));
  for (const { c, q, conv } of cards)
    if (conv) S.mui += conv;
    else S.col[c.n].cp += q; // no nível máximo, cópias viram Muiraquitãs
  save();
  closeModal("mChest");
  revealChest(s.k, ch, cards);
}
function revealChest(k, ch, cards) {
  const box = $("chestOpen"),
    art = $("coCard");
  let step = 0;
  box.classList.add("on");
  $("coTitle").textContent = ch.n;
  $("coInfo").innerHTML = `🪙 +${ch.gold} ouro`;
  art.innerHTML = "<canvas width='240' height='200'></canvas>";
  const g = art.firstChild.getContext("2d");
  let open = 0;
  const lid = () => {
    g.clearRect(0, 0, 240, 200);
    chestDraw(g, k, 120, 120, 60, open);
    open = Math.min(1, open + 0.08);
    if (open < 1) requestAnimationFrame(lid);
  };
  lid();
  box.onclick = () => {
    const it = cards[step++];
    if (!it) {
      box.classList.remove("on");
      box.onclick = null;
      renderPage();
      return;
    }
    $("coTitle").innerHTML = `<span style="color:${RAR[it.c.r].col}">${it.c.r}</span>`;
    const ray = { Épica: "#d79bff66", Lendária: "#ffe08a88" }[it.c.r];
    art.innerHTML = `${ray ? `<div class="rays" style="--ray:${ray}"></div>` : ""}<div class="liveCard"><canvas></canvas>${shineHtml(it.c)}</div>`;
    liveCard(art.querySelector("canvas"), it.c, S.col[it.c.n].lv);
    art.querySelector("canvas").onclick = null; // aqui o toque passa para a próxima carta
    $("coInfo").innerHTML =
      `${it.c.n} <span style="color:#ffd45a">×${it.q}</span>${it.conv ? `<br><small>nível máximo → 💚 +${it.conv}</small>` : ""}`;
  };
}
