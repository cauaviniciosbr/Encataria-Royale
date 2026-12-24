// Cartas: baralho, coleção, janela da carta e evolução
"use strict";
let deckSlot = -1; // posição do baralho que vai receber outra carta
let incoming = null; // carta da coleção esperando a escolha de quem sai
const copiesNeeded = c => {
  const up = UPG[c.r][S.col[c.n].lv - 1];
  return up ? up[0] : 0;
};
const canUpgrade = c => {
  const st = S.col[c.n],
    up = UPG[c.r][st.lv - 1];
  return !!up && unlocked(c) && st.cp >= up[0] && S.gold >= up[1];
};
function progressBar(c) {
  const cp = S.col[c.n].cp,
    need = copiesNeeded(c),
    full = !need || cp >= need;
  return `<div class="pb ${full ? "full" : ""}"><div style="width:${full ? 100 : (cp / need) * 100}%"></div><span>${need ? cp + "/" + need : "MÁX"}</span></div>`;
}
function paintCard(canvas, c) {
  canvas.getContext("2d").drawImage(cardCanvas(c, S.col[c.n].lv), 0, 0);
}

function cardTile(c, inDeck) {
  const d = document.createElement("div"),
    open = unlocked(c);
  d.className = "cc" + (open ? "" : " locked") + (canUpgrade(c) ? " up" : "");
  d.innerHTML =
    `<canvas width="160" height="200"></canvas>` + (open ? progressBar(c) : `<div class="lk"><span>🔒</span>Arena ${c.a}</div>`);
  paintCard(d.firstChild, c);
  d.onclick = () => tapCard(c, inDeck);
  return d;
}
function tapCard(c, inDeck) {
  if (incoming && inDeck) swapCard(S.deck.indexOf(c.n), incoming);
  else cardModal(c, inDeck);
}
function swapCard(i, n) {
  S.deck[i] = n;
  deckSlot = -1;
  incoming = null;
  save();
  closeModal("mCard");
  goPage("pgCards");
}
function renderCards() {
  const avg = (S.deck.reduce((s, n) => s + C(n).c, 0) / 8).toFixed(1),
    hint = deckSlot >= 0 ? "Toque numa carta da coleção para trocar" : incoming ? "Toque na carta do baralho que sai" : "";
  $("pgCards").innerHTML = `<div class="ttl">BARALHO ATIVO</div><div class="cgrid" id="dg"></div>
 <div class="woodbar">AXÉ MÉDIO: ${avg}</div>${hint ? `<div class="hint">${hint}</div>` : ""}
 <div class="banner2">COLEÇÃO</div><div class="parch2"><div class="cgrid" id="cg"></div></div>
 <div class="note">Cartas novas chegam ao subir de arena. Baús só trazem cartas já desbloqueadas.</div>`;
  S.deck.forEach((n, i) => {
    const t = cardTile(C(n), true);
    t.classList.toggle("pick", i == deckSlot);
    $("dg").appendChild(t);
  });
  CARDS.filter(c => !S.deck.includes(c.n))
    .sort((a, b) => unlocked(b) - unlocked(a) || a.a - b.a || a.c - b.c)
    .forEach(c => $("cg").appendChild(cardTile(c, false)));
}
function statsOf(c, lv) {
  const m = lvMult(c, lv),
    o = [],
    add = (ok, name, v) => {
      if (ok) o.push([name, v]);
    };
  add(c.hp, "Vida", Math.round(c.hp * m));
  add(c.dmg, c.t == "s" ? "Dano em área" : "Dano", Math.round(c.dmg * m) + (c.aoe ? " (área)" : ""));
  add(c.heal, "Cura", Math.round(c.heal * m));
  add(c.hs && c.dmg, "Velocidade de ataque", c.hs + " s");
  add(c.rg, "Alcance", c.rg < 1.5 ? "Corpo a corpo" : c.rg);
  add(c.sp, "Movimento", { slow: "Lenta", med: "Média", fast: "Rápida", vfast: "Muito rápida" }[c.sp]);
  add(c.tg, "Alvos", { g: "Terrestres", a: "Ar e terra", B: "Construções" }[c.tg]);
  add(c.ct > 1, "Quantidade", "×" + c.ct);
  add(c.life, "Duração", c.life + " s");
  add(c.rad, "Raio", c.rad);
  return o;
}
function cardModal(c, inDeck) {
  const st = S.col[c.n],
    R = RAR[c.r],
    open = unlocked(c),
    up = UPG[c.r][st.lv - 1],
    legend = LENDAS[c.n];
  const next = !open
    ? `<div>🔒 Desbloqueia na Arena ${c.a}</div>`
    : up
      ? `<div style="font-size:12px">Próximo nível: ${st.cp}/${up[0]} cópias · 🪙 ${up[1]}</div>`
      : "<div>Nível máximo</div>";
  $("mCardBox").innerHTML =
    `<h3 style="color:${R.col}">${c.n}</h3><div style="font-size:12px;opacity:.8">${c.r} · Nível ${st.lv}/${R.max}</div>
 <canvas id="mcc" width="160" height="200" style="width:120px;margin:8px auto;display:block"></canvas>
 <div style="font-size:13px">${c.d}${legend ? " " + legend.txt : ""}</div><div class="stats">${statsOf(c, st.lv)
   .map(([a, b]) => `<div><b>${a}</b>${b}</div>`)
   .join("")}</div>${next}
 <div class="mrow">${open && up ? `<button class="btn g" id="mUp" ${canUpgrade(c) ? "" : "disabled"}>Evoluir · 🪙 ${up[1]}</button>` : ""}
 ${open ? `<button class="btn y" id="mUse">${inDeck ? "Trocar" : deckSlot >= 0 ? "Colocar no deck" : "Usar"}</button>` : ""}<button class="btn" id="mX">Fechar</button></div>`;
  paintCard($("mcc"), c);
  openModal("mCard");
  $("mX").onclick = () => closeModal("mCard");
  if ($("mUp"))
    $("mUp").onclick = () => {
      if (!canUpgrade(c)) return;
      st.cp -= up[0];
      S.gold -= up[1];
      st.lv++;
      save();
      sfx("up");
      toast(`${c.n} subiu para o nível ${st.lv}!`);
      closeModal("mCard");
      renderPage();
    };
  if ($("mUse"))
    $("mUse").onclick = () => {
      if (!inDeck && deckSlot >= 0) return swapCard(deckSlot, c.n);
      closeModal("mCard");
      deckSlot = inDeck ? S.deck.indexOf(c.n) : -1;
      incoming = inDeck ? null : c.n;
      toast(inDeck ? "Escolha na coleção a carta que entra" : "Escolha no deck a carta que sai");
      goPage("pgCards");
    };
}
