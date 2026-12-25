// Feira do Pajé: loja diária de cartas (ouro e Muiraquitãs)
"use strict";
// Preços calibrados na simulação de economia (ferramentas/balanco/econ.py, cfg "limitado").
// Ouro: o preço sobe a cada cópia comprada no dia (base × n). Muiraquitã: preço fixo.
const FEIRA = {
  gift: 5, // presente grátis: cópias de uma carta Comum
  ouro: { Comum: [25, 6], Rara: [250, 3], Épica: [2500, 1] }, // [preço base, máximo por dia]
  mui: { Rara: [40, 3], Épica: [200, 1], Lendária: [800, 1] },
  lendP: 0.25 // chance de a oferta de Muiraquitã ser Lendária (a partir da Arena 3)
};
function feiraRng(seed) {
  let h = hashText(seed);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function feiraPool(r, usados) {
  return CARDS.filter(c => c.r == r && unlocked(c) && S.col[c.n].lv < RAR[c.r].max && !usados.includes(c.n));
}
function feiraNova() {
  const dia = today();
  if (!S.feiraId) S.feiraId = Math.random().toString(36).slice(2, 8);
  const rnd = feiraRng(dia + S.feiraId),
    pick = a => a[Math.floor(rnd() * a.length)],
    usados = [],
    ofertas = [];
  const add = (r, moeda) => {
    const p = feiraPool(r, usados);
    if (!p.length) return false;
    const c = pick(p);
    usados.push(c.n);
    ofertas.push({ n: c.n, m: moeda, k: 0 });
    return true;
  };
  add("Comum", "ouro");
  add("Comum", "ouro");
  add("Rara", "ouro");
  add("Rara", "ouro");
  add("Épica", "ouro") || add("Rara", "ouro");
  // oferta de Muiraquitã: Lendária (às vezes) → Épica → Rara, conforme o que já estiver liberado
  const lend = arenaOf(S.tro) >= 2 && rnd() < FEIRA.lendP;
  (lend && add("Lendária", "mui")) || add("Épica", "mui") || add("Rara", "mui");
  const g = feiraPool("Comum", []);
  S.feira = { dia, ofertas, gift: g.length ? pick(g).n : null, giftOk: false };
  save();
}
const feiraOfertaOk = o => {
  const c = o && C(o.n),
    precos = o && { ouro: FEIRA.ouro, mui: FEIRA.mui }[o.m];
  return !!(c && precos && precos[c.r] && Number.isInteger(o.k) && o.k >= 0);
};
function feiraOk() {
  const F = S.feira;
  if (!F || F.dia != today() || !Array.isArray(F.ofertas) || !F.ofertas.every(feiraOfertaOk) || (F.gift && !C(F.gift))) feiraNova();
  return S.feira;
}
function feiraPreco(o) {
  const c = C(o.n);
  return o.m == "ouro" ? FEIRA.ouro[c.r][0] * (o.k + 1) : FEIRA.mui[c.r][0];
}
function feiraMax(o) {
  const c = C(o.n);
  return (o.m == "ouro" ? FEIRA.ouro : FEIRA.mui)[c.r][1];
}
// "!" na aba enquanto o presente do dia não foi pego
function renderFeiraBadge() {
  const b = document.querySelector('#nav button[data-p="pgFeira"]'),
    f = feiraOk(),
    old = b.querySelector(".bdg");
  if (old) old.remove();
  if (f.gift && !f.giftOk) b.insertAdjacentHTML("beforeend", `<div class="bdg g">!</div>`);
}
function feiraFalta() {
  const n = new Date(),
    a = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1),
    m = Math.max(0, Math.round((a - n) / 60000));
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}min` : `${m}min`;
}
function feiraTile(c, extra, button) {
  return `<div class="fo"><div class="fart"><canvas width="160" height="200" data-c="${c.n}"></canvas>${shineHtml(c)}${extra}</div>${progressBar(c)}${button}</div>`;
}
function renderFeira() {
  const f = feiraOk(),
    el = $("pgFeira");
  let h = `<div class="ttl">FEIRA DO PAJÉ</div><div class="fsub">Novas ofertas em <b>${feiraFalta()}</b></div>`;
  if (f.gift) {
    const c = C(f.gift);
    h += `<div class="parch fgift">${feiraTile(c, `<div class="fqt">×${FEIRA.gift}</div>`, "")}<div class="fgtx"><div class="disp" style="font-size:20px;color:#3a2414;text-shadow:none">Presente do dia</div>
  <div style="font-weight:800">${FEIRA.gift} cópias de ${c.n}</div>
  <button class="btn g" id="fGift" ${f.giftOk ? "disabled" : ""}>${f.giftOk ? "Volte amanhã" : "Pegar grátis"}</button></div></div>`;
  }
  h += `<div class="fsec">Cartas por ouro</div><div class="fgrid">`;
  f.ofertas.forEach((o, i) => {
    if (o.m != "ouro") return;
    h += feiraOffer(o, i);
  });
  h += `</div><div class="fsec">Oferta do Encantado</div><div class="fgrid">`;
  f.ofertas.forEach((o, i) => {
    if (o.m != "mui") return;
    h += feiraOffer(o, i);
  });
  h += `</div><div class="note">Cartas por ouro ficam mais caras a cada cópia comprada no dia. Só aparecem cartas já liberadas que ainda podem evoluir. As ofertas mudam todo dia à meia-noite.</div>`;
  el.innerHTML = h;
  el.querySelectorAll("canvas[data-c]").forEach(cv => {
    const c = C(cv.dataset.c);
    paintCard(cv, c);
    cv.parentElement.onclick = () => cardModal(c, S.deck.includes(c.n));
  });
  if ($("fGift"))
    $("fGift").onclick = () => {
      if (f.giftOk) return;
      S.col[f.gift].cp += FEIRA.gift;
      f.giftOk = true;
      save();
      sfx("up");
      toast(`+${FEIRA.gift} cópias de ${f.gift}`);
      renderPage();
    };
  el.querySelectorAll("[data-buy]").forEach(b => (b.onclick = () => feiraCompra(+b.dataset.buy)));
}
function feiraOffer(o, i) {
  const c = C(o.n),
    mx = feiraMax(o),
    fim = o.k >= mx,
    p = feiraPreco(o),
    moeda = o.m == "ouro" ? "i_ouro" : "i_mui",
    tem = o.m == "ouro" ? S.gold : S.mui;
  const bt = fim
    ? `<button class="btn" disabled>Esgotado</button>`
    : `<button class="btn ${o.m == "ouro" ? "y" : "p"} fbuy" data-buy="${i}" ${tem >= p ? "" : "disabled"}><img class="ico" src="img/${moeda}.webp"> ${p.toLocaleString("pt-BR")}</button>`;
  return feiraTile(c, `<div class="fqt">${mx - o.k}/${mx}</div>`, bt);
}
function feiraCompra(i) {
  const f = feiraOk(),
    o = f.ofertas[i];
  if (!o || o.k >= feiraMax(o)) return;
  const p = feiraPreco(o),
    key = o.m == "ouro" ? "gold" : "mui";
  if (S[key] < p) {
    sfx("err");
    toast(o.m == "ouro" ? "Ouro insuficiente" : "Muiraquitãs insuficientes");
    return;
  }
  S[key] -= p;
  S.col[o.n].cp++;
  o.k++;
  save();
  sfx("chest");
  toast(`+1 ${o.n}`);
  renderPage();
}
