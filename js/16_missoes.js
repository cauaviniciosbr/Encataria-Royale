// Missões diárias
"use strict";
const CARD_TAGS = {
  agua: ["Iara", "Boto-cor-de-rosa", "Ipupiara", "Mãe-d'Água", "Vitória-Régia", "Cobra-Norato"],
  fogo: ["Boitatá", "Mula-sem-Cabeça", "Curupira"],
  espirito: ["Assombração", "Enxame de Anhangás", "Encruzilhada", "Corpo-Seco", "Matinta Pereira"]
};
// prettier-ignore
const MISSOES=[
 {id:"win2",t:"Vença 2 batalhas",n:2,ev:"win",r:{gold:80}},
 {id:"play12",t:"Jogue 12 cartas",n:12,ev:"play",r:{gold:50}},
 {id:"tow3",t:"Derrube 3 torres",n:3,ev:"tower",r:{gold:70}},
 {id:"spell4",t:"Lance 4 feitiços",n:4,ev:"spell",r:{mui:2}},
 {id:"agua",t:"Vença com 3 cartas de água no deck",n:1,ev:"winAgua",r:{mui:3}},
 {id:"fogo",t:"Jogue 5 cartas de fogo",n:5,ev:"fogo",r:{gold:60}},
 {id:"dmg",t:"Cause 6.000 de dano",n:6000,ev:"dmg",r:{gold:90}},
 {id:"anc",t:"Jogue a carta Âncora 3 vezes",n:3,ev:"anchor",r:{mui:2}},
 {id:"esp",t:"Jogue 6 cartas de espírito",n:6,ev:"espirito",r:{gold:60}}];
const missionBy = id => MISSOES.find(m => m.id == id);
function ensureMissions() {
  const day = today(),
    M = S.mis;
  if (M && M.day == day && Array.isArray(M.list) && M.list.every(m => missionBy(m.id))) return;
  const ids = MISSOES.map(m => m.id)
    .sort((a, b) => hashText(day + a) - hashText(day + b))
    .slice(0, 3);
  S.mis = { day, list: ids.map(id => ({ id, p: 0, c: 0 })), bonus: 0 };
  save(); // p: progresso · c: recebida
}
function misEv(ev, k = 1) {
  ensureMissions();
  let changed = false;
  for (const m of S.mis.list) {
    const d = missionBy(m.id);
    if (d.ev != ev || m.c || m.p >= d.n) continue;
    m.p = Math.min(d.n, m.p + k);
    changed = true;
    if (m.p >= d.n && G && !G.over) banner(`<small>📜 Missão completa: ${d.t}</small>`, 1400);
  }
  if (changed) save();
}
function missionPlay(c, i) {
  misEv("play");
  if (c.t == "s") misEv("spell");
  if (i === "A") misEv("anchor");
  for (const tag of ["fogo", "espirito"]) if (CARD_TAGS[tag].includes(c.n)) misEv(tag);
}
const missionsAllDone = () => S.mis.list.every(m => m.c);
const missionsReady = () => S.mis.list.filter(m => !m.c && m.p >= missionBy(m.id).n).length + (missionsAllDone() && !S.mis.bonus ? 1 : 0);
function openMissions() {
  ensureMissions();
  const rw = r => (r.gold ? `🪙 ${r.gold}` : `<img src="img/i_mui.webp" style="height:16px;vertical-align:-3px"> ${r.mui}`);
  $("mRoadBox").innerHTML =
    `<h3>Missões do dia</h3><div style="text-align:center;font-size:12px;font-weight:800">Novas missões todo dia à meia-noite</div>` +
    S.mis.list
      .map((m, i) => {
        const d = missionBy(m.id),
          pc = Math.min(100, (m.p / d.n) * 100),
          ok = m.p >= d.n;
        return `<div class="mis ${m.c ? "done" : ""}"><div class="mt"><b>${d.t}</b><span>${rw(d.r)}</span></div>
  <div class="mb"><div style="width:${pc}%"></div><span>${d.n >= 1000 ? Math.floor(m.p).toLocaleString("pt-BR") + " / " + d.n.toLocaleString("pt-BR") : m.p + " / " + d.n}</span></div>
  ${m.c ? `<div class="mc">✔ Recebida</div>` : `<button class="btn g" data-mi="${i}" ${ok ? "" : "disabled"}>${ok ? "Receber" : "Em andamento"}</button>`}</div>`;
      })
      .join("") +
    `<div class="mis bonus ${S.mis.bonus ? "done" : ""}"><div class="mt"><b>Bônus: complete as 3</b><span>🎁 Baú de Barro</span></div>
  ${S.mis.bonus ? `<div class="mc">✔ Recebido</div>` : `<button class="btn y" id="misBonus" ${missionsAllDone() ? "" : "disabled"}>Receber</button>`}</div>
  <div class="mrow"><button class="btn" id="roadX">Fechar</button></div>`;
  openModal("mRoad");
  $("roadX").onclick = () => {
    closeModal("mRoad");
    renderPage();
  };
  $("mRoadBox")
    .querySelectorAll("[data-mi]")
    .forEach(
      b =>
        (b.onclick = () => {
          const m = S.mis.list[+b.dataset.mi],
            d = missionBy(m.id);
          if (m.c || m.p < d.n) return;
          m.c = 1;
          if (d.r.gold) S.gold += d.r.gold;
          if (d.r.mui) S.mui += d.r.mui;
          save();
          sfx("up");
          topbar();
          openMissions();
        })
    );
  const bb = $("misBonus");
  if (bb)
    bb.onclick = () => {
      if (S.mis.bonus || !missionsAllDone()) return;
      S.mis.bonus = 1;
      const n = chestOrGold("barro");
      save();
      sfx("chest");
      toast("Bônus: " + n);
      openMissions();
    };
}
