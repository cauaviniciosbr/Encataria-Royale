// Emotes durante a batalha
"use strict";
const EMOTES = [
  { k: "saci", img: "rig/saci_perere_f_head", txt: "Hahaha!" },
  { k: "curupira", img: "rig/cur_f_head", txt: "Grrr!" },
  { k: "iara", img: "rig/iara_f_head", txt: "♪ Lá-lá-lá" },
  { k: "boa", e: "👍", txt: "Boa!" },
  { k: "ops", e: "😅", txt: "Ops!" },
  { k: "uau", e: "😮", txt: "Uau!" },
  { k: "quadrilha", e: "💃", txt: "Olha a cobra!", ev: 1 }
];
function emoteHTML(m) {
  return (m.img ? `<img src="img/${m.img}.webp" alt="">` : `<em>${m.e}</em>`) + `<span>${m.txt}</span>`;
}
function showEmote(side, k) {
  const m = EMOTES.find(e => e.k == k);
  if (!G || !m) return;
  const b = document.createElement("div"),
    r = cv.getBoundingClientRect(),
    v = $("bv").getBoundingClientRect();
  b.className = "emo " + side;
  b.innerHTML = emoteHTML(m);
  b.style.left = r.left - v.left + offX + 180 * scale + "px";
  b.style.top = r.top - v.top + offY + (side == "p" ? TY.pK - 80 : TY.eK + 40) * scale + "px";
  $("bv").appendChild(b);
  sfx("pick");
  setTimeout(() => b.remove(), 2300);
}
function botEmote(k) {
  if (G && !G.over) showEmote("e", k);
}
let lastEmote = -1e4;
$("emoBtn").onclick = e => {
  e.stopPropagation();
  ensureEvent();
  const p = $("emoPanel");
  p.innerHTML = EMOTES.filter(m => !m.ev || S.ev.emote)
    .map(m => `<button data-k="${m.k}">${emoteHTML(m)}</button>`)
    .join("");
  p.classList.toggle("on");
  p.querySelectorAll("[data-k]").forEach(
    b =>
      (b.onclick = ev => {
        ev.stopPropagation();
        p.classList.remove("on");
        const now = performance.now();
        if (now - lastEmote < 2500) return;
        lastEmote = now;
        showEmote("p", b.dataset.k);
        if (Math.random() < 0.4) setTimeout(() => botEmote(pick(["saci", "uau", "boa", "iara"])), 1200);
      })
  );
};
document.addEventListener("pointerdown", e => {
  if (!e.target.closest("#emoPanel,#emoBtn")) $("emoPanel").classList.remove("on");
});
