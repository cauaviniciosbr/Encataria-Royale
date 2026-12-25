// Menu: navegação, tela de batalha (lobby), espaços de baú e Caminho de Troféus
"use strict";
let navPage = "pgBattle";
const PAGES = { pgFeira: () => renderFeira(), pgCards: () => renderCards(), pgBattle: () => renderLobby(), pgPaje: () => renderPaje() };
function goPage(id) {
  navPage = id;
  document.querySelectorAll("#nav button").forEach(b => b.classList.toggle("on", b.dataset.p == id));
  document.querySelectorAll(".page").forEach(p => p.classList.toggle("on", p.id == id));
  renderPage();
}
document.querySelectorAll("#nav button").forEach(b => (b.onclick = () => goPage(b.dataset.p)));
function renderPage() {
  topbar();
  PAGES[navPage]();
  renderFeiraBadge();
}
function topbar() {
  $("tTro").textContent = S.tro;
  // a partir de 10 mil não cabe inteiro
  $("tGold").textContent = S.gold < 1e4 ? S.gold.toLocaleString("pt-BR") : Math.floor(S.gold / 1000) + " mil";
  $("tMui").textContent = S.mui;
  $("tLv").textContent = S.paje;
}
// tocar fora da caixa fecha a janela
for (const id of ["mSet", "mRoad", "mCard", "mChest"])
  $(id).addEventListener("click", e => {
    if (e.target.id == id) closeModal(id);
  });

// ---------- tela de batalha ----------
function renderLobby() {
  ensureMissions();
  ensureEvent();
  const ai = arenaOf(S.tro),
    A = ARENAS[ai],
    next = ARENAS[ai + 1],
    ready = missionsReady(),
    pct = next ? Math.min(100, ((S.tro - A.min) / (next.min - A.min)) * 100) : 100;
  $("pgBattle").innerHTML = `
 <div class="parch">
  <div class="who"></div>
  <div class="balaioBtn" id="goPaje">${pajeBadge()}<img src="img/i_balaio.webp" alt=""><span>NV. ${S.paje}</span></div>
  <div class="arenaFrame"><img src="img/arena_${ai + 1}.webp" alt="">${towerMinis(ai)}<div class="plaque">ARENA ${ai + 1}</div></div>
  <div class="arName">${A.n}${A.fx ? " · " + A.fxN : ""}</div>
  <div class="trophyBar" id="goRoad" role="button" aria-label="Caminho de Troféus"><div style="width:${pct}%"></div><span>🏆 ${S.tro}${next ? " / " + next.min + " · Arena " + (ai + 2) : " · arena máxima"}</span><i class="tba">▸</i></div>
  <div class="lobRow">
   <button class="sideBtn" id="goMis">📜<span>Missões</span>${ready ? `<i class="bdg g">${ready}</i>` : ""}</button>
   <div id="btnSlot"><button class="bigBtn" id="goBattle">BATALHAR</button></div>
   <button class="sideBtn ev" id="goEv">🎉<span>Arraial</span><i class="fita">${Math.min(S.ev.fitas, 5)}/5</i></button></div>
 </div>
 <div class="shelf"><div class="slots" id="slots"></div></div>`;
  renderWho();
  renderSlots();
  $("goBattle").onclick = () => startBattle();
  $("goPaje").onclick = () => goPage("pgPaje");
  $("goRoad").onclick = openRoad;
  $("goMis").onclick = openMissions;
  $("goEv").onclick = openEvent;
}
function renderWho() {
  const w = document.querySelector("#pgBattle .who");
  if (w) w.innerHTML = `<b>${escapeHtml(S.name)}</b> · ${S.wins} vitória${S.wins == 1 ? "" : "s"}`;
}
function towerMinis(ai) {
  const { side, king } = TOWERSET[ai],
    t = (src, cls, x, y) => `<img class="tw ${cls}" src="img/${src}.webp" style="left:${x}%;top:${y}%" alt="">`;
  return (
    t(king, "k", 50, 25) +
    t(side + "_f", "s", 25, 34) +
    t(side + "_f", "s", 75, 34) +
    t(side + "_b", "s", 25, 77) +
    t(side + "_b", "s", 75, 77) +
    t(king, "k", 50, 86)
  );
}

// ---------- espaços de baú ----------
const slotLabel = s => {
  const left = chestLeft(s);
  return left <= 0 ? "PRONTO!" : fmt(left);
};
function renderSlots() {
  const el = $("slots");
  if (!el) return;
  el.innerHTML = "";
  S.slots.forEach((s, i) => {
    const d = document.createElement("div");
    d.className = s ? "slot" : "slot emp";
    if (!s) d.innerHTML = SVG_CHEST + "<div class='empty'>VAZIO</div>";
    else {
      d.classList.toggle("ready", chestLeft(s) <= 0);
      d.onclick = () => chestModal(i);
      d.innerHTML = `<div class="cn">${CHESTS[s.k].n.toUpperCase()}</div><img src="img/c_${s.k}.webp" alt=""><div class="tm">${slotLabel(s)}</div>`;
    }
    el.appendChild(d);
  });
}
// a cada segundo só o texto muda: refazer os espaços aqui engolia toques
setInterval(() => {
  if (G || navPage != "pgBattle" || !$("slots")) return;
  [...$("slots").children].forEach((d, i) => {
    const s = S.slots[i];
    if (!s || !d.querySelector(".tm")) return;
    d.querySelector(".tm").textContent = slotLabel(s);
    d.classList.toggle("ready", chestLeft(s) <= 0);
  });
}, 1000);

// ---------- Caminho de Troféus ----------
function openRoad() {
  const ai = arenaOf(S.tro);
  $("mRoadBox").innerHTML =
    `<h3>Caminho de Troféus</h3><div style="text-align:center;font-weight:800;font-size:13px">🏆 ${S.tro} troféus</div>` +
    ARENAS.map((A, i) => {
      const nx = ARENAS[i + 1],
        done = nx && S.tro >= nx.min,
        cur = i == ai,
        lock = i > ai;
      const st = done
        ? `<span class="st ok">Concluída</span>`
        : cur
          ? `<span class="st now">Atual</span>`
          : `<span class="st lk">🏆 ${A.min}</span>`;
      const cards = CARDS.filter(c => c.a == i + 1)
        .map(c => `<span class="chip ${lock && !S.unlockAll ? "lk" : ""}"><img src="img/card_${slug(c.n)}.webp" alt="">${c.n}</span>`)
        .join("");
      return `<div class="road ${cur ? "cur" : ""}" id="road${i}"><div class="rh"><img src="img/arena_${i + 1}.webp" alt=""><div><b>Arena ${i + 1}</b><small>${A.n}</small></div>${st}</div>
  <div class="ri">🪙 ${A.gold} ouro por vitória · ${A.fx ? "Clima: " + A.fxN : "Sem clima especial"}${lock ? ` · faltam ${A.min - S.tro} troféus` : ""}<div class="chips">${cards}</div></div></div>`;
    }).join("") +
    `<div class="mrow"><button class="btn" id="roadX">Fechar</button></div>`;
  openModal("mRoad");
  $("roadX").onclick = () => closeModal("mRoad");
  const c = $("road" + ai);
  if (c) c.scrollIntoView({ block: "center" });
}
// ---------- ícones ----------
const SVG_CARDS = `<svg viewBox="0 0 48 48" aria-hidden="true"><defs>
<linearGradient id="v4w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8743e"/><stop offset="1" stop-color="#5a3818"/></linearGradient>
<linearGradient id="v4o" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".5" stop-color="#f0b832"/><stop offset="1" stop-color="#b07414"/></linearGradient>
<radialGradient id="v4v" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#7ee05a"/><stop offset="1" stop-color="#1d5a22"/></radialGradient></defs>
<g transform="rotate(-16 18 26)"><rect x="6" y="10" width="22" height="30" rx="4" fill="url(#v4w)" stroke="#2a170a" stroke-width="2"/><rect x="9" y="13" width="16" height="24" rx="2.5" fill="none" stroke="#e8c27a" stroke-width="1.5"/><path d="M17 19l3 6-3 6-3-6z" fill="#e8c27a" opacity=".8"/></g>
<g transform="rotate(10 30 26)"><rect x="18" y="8" width="23" height="31" rx="4" fill="url(#v4o)" stroke="#2a170a" stroke-width="2"/><rect x="21" y="11" width="17" height="25" rx="2.5" fill="url(#v4v)" stroke="#7a4a14" stroke-width="1.2"/>
<path d="M29.5 14c5 3 5 12 0 18-5-6-5-15 0-18z" fill="#c8f5a0" stroke="#1d5a22" stroke-width="1"/><path d="M29.5 15v16" stroke="#1d5a22" stroke-width="1"/></g>
<path d="M41 5l1.4 3.6L46 10l-3.6 1.4L41 15l-1.4-3.6L36 10l3.6-1.4z" fill="#fff6c0" stroke="#c88a10" stroke-width=".8"/></svg>`;
const SVG_CHEST = `<svg viewBox="0 0 64 48" aria-hidden="true"><path d="M8 20c0-9 7-14 24-14s24 5 24 14v4H8z" fill="#2a170a"/><rect x="6" y="24" width="52" height="20" rx="3" fill="#2a170a"/><rect x="6" y="22" width="52" height="4" fill="#e8c99a" opacity=".55"/><rect x="28" y="20" width="8" height="10" rx="2" fill="#e8c99a" opacity=".7"/><path d="M14 8v36M50 8v36" stroke="#e8c99a" stroke-width="2" opacity=".35"/></svg>`;
const SVG_FEIRA = `<svg viewBox="0 0 48 48"><path d="M6 20h36v22H6z" fill="#8a5a2a" stroke="#2a170a" stroke-width="2.5"/><path d="M11 27h26v15H11z" fill="#4a2c12"/>
<path d="M4 8h40l3 12H1z" fill="#f3e2bd" stroke="#2a170a" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M10 8l-3 12h6.6l2.4-12zM22 8l-1 12h6.6L27 8zM34 8l1 12h6.6L38 8z" fill="#d8402a"/>
<path d="M1 20a3.3 3.3 0 0 0 6.6 0 3.3 3.3 0 0 0 6.6 0 3.3 3.3 0 0 0 6.6 0 3.3 3.3 0 0 0 6.6 0 3.3 3.3 0 0 0 6.6 0 3.3 3.3 0 0 0 6.6 0 3.3 3.3 0 0 0 6.6 0" fill="#f3e2bd" stroke="#2a170a" stroke-width="2"/>
<circle cx="17" cy="33" r="4" fill="#ffd45a" stroke="#2a170a" stroke-width="1.5"/><circle cx="29" cy="35" r="4" fill="#3fd08a" stroke="#2a170a" stroke-width="1.5"/></svg>`;
document.querySelector('#nav button[data-p="pgCards"] .ni').innerHTML = SVG_CARDS;
document.querySelector('#nav button[data-p="pgFeira"] .ni').innerHTML = SVG_FEIRA;
