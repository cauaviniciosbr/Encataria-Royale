// Pajé: Balaio diário de Muiraquitãs e evolução
"use strict";
function pajeBadge() {
  if (S.pajeDay != today()) return `<div class="bdg g" title="Balaio disponível">!</div>`;
  if (S.paje < 10 && S.gold >= PAJE_GOLD[S.paje]) return `<div class="bdg y" title="Pajé pode evoluir">▲</div>`;
  return "";
}
function renderPaje() {
  const lv = S.paje,
    cost = PAJE_GOLD[lv],
    gift = PAJE_MUI[lv - 1],
    can = S.pajeDay != today();
  $("pgPaje").innerHTML = `<div class="ttl">PAJÉ</div><div class="parch" style="text-align:center">
 <img src="img/i_balaio.webp" style="width:150px;filter:drop-shadow(0 6px 4px #0006)">
 <div class="disp" style="font-size:26px;color:#3a2414;text-shadow:none">Nível ${lv}</div>
 <div style="font-weight:800;color:#3a2414">Balaio do Pajé: <img class="ico" src="img/i_mui.webp"> ${gift} por dia</div>
 <div class="mrow"><button class="btn g" id="pjClaim" ${can ? "" : "disabled"}>${can ? "Pegar o Balaio" : "Volte amanhã"}</button>
 ${lv < 10 ? `<button class="btn y" id="pjUp" ${S.gold >= cost ? "" : "disabled"}>Subir · <img class="ico" src="img/i_ouro.webp"> ${cost}</button>` : ""}</div></div>
 <table class="pj"><tr><th>Nível</th><th>Ouro</th><th>Muiraquitãs/dia</th></tr>${PAJE_GOLD.map((g, i) => `<tr class="${i + 1 == lv ? "cur" : ""}"><td>${i + 1}</td><td>${g || "—"}</td><td>${PAJE_MUI[i]}</td></tr>`).join("")}</table>
 <div class="note">Muiraquitãs aceleram baús (3 por hora restante). Cópias além do nível máximo viram Muiraquitãs (Comum 1, Rara 5, Épica 20, Lendária 50).</div>`;
  $("pjClaim").onclick = () => {
    if (S.pajeDay == today()) return;
    S.mui += gift;
    S.pajeDay = today();
    save();
    sfx("up");
    toast(`+${gift} Muiraquitãs`);
    renderPage();
  };
  if ($("pjUp"))
    $("pjUp").onclick = () => {
      if (S.gold < cost) return;
      S.gold -= cost;
      S.paje++;
      save();
      sfx("up");
      toast(`Pajé subiu para o nível ${S.paje}!`);
      renderPage();
    };
}
