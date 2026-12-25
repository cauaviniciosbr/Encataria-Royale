// Imagens: carregamento e desenho das cartas e dos baús
"use strict";
const IM = {}; // imagens carregadas, pelo nome do arquivo
const slug = n =>
  n
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
const BACKS = new Set([
  "curupira",
  "corpo_seco",
  "iara",
  "matinta_pereira",
  "cobra_norato",
  "surucucu",
  "enxame_de_anhangas",
  "lobisomem",
  "benzedeira",
  "saci_perere",
  "cuca",
  "ipupiara",
  "boto_cor_de_rosa",
  "mapinguari",
  "mula_sem_cabeca",
  "bumba_meu_boi"
]); // têm desenho de costas
// torres por arena: laterais, Oca e projétil
const TOWERSET = [
  { side: "t_totem", king: "t_oca", shot: "p_raio" },
  { side: "t_totem", king: "t_oca", shot: "p_raio" },
  { side: "t_cuca", king: "t_oca", shot: "p_pocao" },
  { side: "t_boto", king: "t_oca", shot: "p_agua" },
  { side: "t_boto", king: "t_oca_ancestral", shot: "p_rajada" }
];
const CARD_FRAME = {
  Comum: ["#b9b4a6", "#6d6a62"],
  Rara: ["#4fb3e8", "#1d5f8a"],
  Épica: ["#c66bf0", "#5e2384"],
  Lendária: ["#ffd45a", "#9a6a10"]
};

function preload() {
  const names = [
    "t_totem_f",
    "t_totem_b",
    "t_oca",
    "t_cuca_f",
    "t_cuca_b",
    "t_boto_f",
    "t_boto_b",
    "t_oca_ancestral",
    "c_palha",
    "c_barro",
    "c_arca",
    "c_reliquia",
    "v_onda",
    "v_fogo",
    "v_pe",
    "v_cura",
    "v_redemoinho",
    "p_raio",
    "p_pocao",
    "p_agua",
    "p_espirito",
    "p_rajada",
    ...ARENAS.map((_, i) => "arena_" + (i + 1))
  ];
  for (const c of CARDS) {
    const s = slug(c.n);
    names.push("card_" + s);
    if (c.t != "s") {
      names.push(`u_${s}_f`);
      if (BACKS.has(s)) names.push(`u_${s}_b`);
    }
  }
  return Promise.all([...names.map(k => loadImage(IM, k, `img/${k}.webp`)), preloadRigs()]);
}
function spriteOf(c, side) {
  const s = slug(c.n);
  return IM[`u_${s}_${side == "p" && BACKS.has(s) ? "b" : "f"}`] || IM[`u_${s}_f`];
}

// ---------- variações de cor ----------
// feitas com composição, e não com ctx.filter, que o Safari do iPhone não tem
const TINTS = {
  clarao: (g, im) => {
    // levou dano: soma a imagem com ela mesma
    g.globalCompositeOperation = "lighter";
    g.drawImage(im, 0, 0);
  },
  cinza: g => tintFill(g, "saturation", "#808080", 0.6), // atordoado
  apagada: g => tintFill(g, "saturation", "#808080", 0.4), // Oca dormindo
  escura: g => tintFill(g, "source-atop", "#000", 0.3) // patas do lado de lá
};
function tintFill(g, mode, color, alpha) {
  g.globalCompositeOperation = mode;
  g.globalAlpha = alpha;
  g.fillStyle = color;
  g.fillRect(0, 0, g.canvas.width, g.canvas.height);
}
const tintCache = new WeakMap(); // imagem -> { nome da variação: canvas }
function tinted(im, name) {
  if (!name || !im) return im;
  let made = tintCache.get(im);
  if (!made) tintCache.set(im, (made = {}));
  if (made[name]) return made[name];
  const c = document.createElement("canvas");
  c.width = im.width;
  c.height = im.height;
  const g = c.getContext("2d");
  g.drawImage(im, 0, 0);
  TINTS[name](g, im);
  // devolve a transparência original
  g.globalAlpha = 1;
  g.globalCompositeOperation = "destination-in";
  g.drawImage(im, 0, 0);
  return (made[name] = c);
}

const cardCache = {};
function cardCanvas(c, lv) {
  const k = c.n + "|" + lv;
  if (cardCache[k]) return cardCache[k];
  const cv = document.createElement("canvas");
  cv.width = CARD_W;
  cv.height = CARD_H;
  paintCardFace(cv.getContext("2d"), c, lv, cardStill);
  return (cardCache[k] = cv);
}
const CARD_W = 160,
  CARD_H = 200,
  ART = { x: 14, y: 34, w: CARD_W - 28, h: CARD_H - 70 }; // janela do desenho
// carta completa; art(g, c) desenha o que aparece na janela
function paintCardFace(g, c, lv, art) {
  const W = CARD_W,
    H = CARD_H;
  const [lt, dk] = CARD_FRAME[c.r];
  rr(g, 3, 3, W - 6, H - 6, 16);
  g.fillStyle = dk;
  g.fill();
  g.lineWidth = 5;
  g.strokeStyle = OUT;
  g.stroke();
  rr(g, 9, 9, W - 18, H - 18, 12);
  g.fillStyle = lt;
  g.fill();
  // fundo da janela e desenho
  g.save();
  rr(g, ART.x, ART.y, ART.w, ART.h, 10);
  g.clip();
  const bg = g.createRadialGradient(W / 2, H / 2 - 10, 10, W / 2, H / 2 - 10, 90);
  bg.addColorStop(0, lt);
  bg.addColorStop(1, dk);
  g.fillStyle = bg;
  g.fillRect(ART.x, ART.y, ART.w, ART.h);
  art(g, c);
  g.restore();
  rr(g, 14, 34, W - 28, H - 70, 10);
  g.lineWidth = 3;
  g.strokeStyle = OUT;
  g.stroke();
  // nome
  g.textAlign = "center";
  g.lineJoin = "round";
  let nm = c.n.toUpperCase();
  let fs = 15;
  while (fs > 9) {
    g.font = fs + "px 'Lilita One',sans-serif";
    if (g.measureText(nm).width < W - 24) break;
    fs--;
  }
  g.lineWidth = 4;
  g.strokeStyle = OUT;
  g.strokeText(nm, W / 2, 27);
  g.fillStyle = "#fff7e0";
  g.fillText(nm, W / 2, 27);
  // custo
  g.save();
  g.translate(W - 26, 50);
  g.beginPath();
  g.arc(0, 0, 15, 0, 7);
  g.fillStyle = "#2a1a10";
  g.fill();
  g.lineWidth = 3;
  g.strokeStyle = "#e8c27a";
  g.stroke();
  g.font = "20px 'Lilita One',sans-serif";
  g.fillStyle = "#fff";
  g.lineWidth = 3;
  g.strokeStyle = OUT;
  g.strokeText(c.c, 0, 7);
  g.fillText(c.c, 0, 7);
  g.restore();
  // placa de nível
  g.fillStyle = "#ecd6a6";
  rr(g, W / 2 - 34, H - 34, 68, 24, 6);
  g.fill();
  g.lineWidth = 2.5;
  g.strokeStyle = OUT;
  g.stroke();
  g.font = "15px 'Lilita One',sans-serif";
  g.fillStyle = "#3a2414";
  g.fillText("NV. " + lv, W / 2, H - 16);
}
// tamanho do personagem dentro da janela da carta
function artBox(im, pad) {
  const s = Math.min((ART.w - pad * 2) / im.width, (ART.h - pad * 2) / im.height);
  return [im.width * s, im.height * s];
}
function cardStill(g, c) {
  const spr = spriteOf(c, "e"),
    im = spr || IM["card_" + slug(c.n)];
  if (!im) return;
  if (!spr) return drawSpellArt(g, im, 1);
  const [w, h] = artBox(im, 10);
  g.shadowColor = "#0008";
  g.shadowBlur = 6;
  g.shadowOffsetY = 3;
  g.drawImage(im, ART.x + (ART.w - w) / 2, ART.y + (ART.h - h) / 2 + 4, w, h);
}
function drawSpellArt(g, im, zoom) {
  const s = Math.max(ART.w / im.width, ART.h / im.height) * zoom,
    w = im.width * s,
    h = im.height * s;
  g.drawImage(im, ART.x + (ART.w - w) / 2, ART.y + (ART.h - h) / 2, w, h);
}
function chestDraw(g, k, x, y, s, open = 0) {
  const im = IM["c_" + k];
  if (!im) return;
  const w = s * 2.4,
    h = (w * im.height) / im.width;
  g.save();
  g.translate(x, y);
  if (open) g.rotate(Math.sin(open * 20) * 0.05 * (1 - open));
  g.drawImage(im, -w / 2, -h / 2 - open * 10, w, h);
  g.restore();
  if (open <= 0.6) return;
  g.globalAlpha = (open - 0.6) * 2.5;
  const gr = g.createRadialGradient(x, y, 4, x, y, s * 2);
  gr.addColorStop(0, "#fff6c0");
  gr.addColorStop(1, "#fff6c000");
  g.fillStyle = gr;
  g.fillRect(x - s * 2, y - s * 2, s * 4, s * 4);
  g.globalAlpha = 1;
}
