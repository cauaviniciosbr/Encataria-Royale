// Utilidades gerais: atalhos de página, sorteio, datas e formas básicas de desenho
"use strict";
const $ = id => document.getElementById(id);
const OUT = "#1a120c"; // cor do contorno dos desenhos
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = list => list[Math.floor(Math.random() * list.length)];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const escapeHtml = t => String(t).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[m]);
// número fixo a partir de um texto (missões e ofertas do dia)
function hashText(s) {
  let h = 2166136261;
  for (const ch of s) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
// dia no relógio do aparelho, como AAAA-MM-DD
const today = () => {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
};
function fmt(ms) {
  if (ms <= 0) return "Pronto";
  const s = Math.ceil(ms / 1000),
    h = (s / 3600) | 0,
    m = ((s % 3600) / 60) | 0,
    ss = s % 60;
  return h ? `${h}h ${m}m` : m ? `${m}m ${ss}s` : `${ss}s`;
}

const openModal = id => $(id).classList.add("on");
const closeModal = id => $(id).classList.remove("on");
function toast(t, ms = 1800) {
  const e = $("toast");
  e.innerHTML = t;
  e.style.display = "block";
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (e.style.display = "none"), ms);
}

function loadImage(store, key, src) {
  return new Promise(ok => {
    const i = new Image();
    i.onload = () => {
      store[key] = i;
      ok();
    };
    i.onerror = () => ok();
    i.src = src;
  });
}
// retângulo de cantos arredondados (só o caminho)
function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function strokedText(g, t, x, y, fill, width = 3) {
  g.strokeStyle = OUT;
  g.lineWidth = width;
  g.strokeText(t, x, y);
  g.fillStyle = fill;
  g.fillText(t, x, y);
}
