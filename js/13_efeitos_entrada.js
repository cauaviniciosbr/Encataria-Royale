// Riscos dos golpes e entrada em campo: cada raridade chega de um jeito
"use strict";
// ---------- riscos dos golpes: f é o efeito, p vai de 0 a 1 ----------
function drawArc(g, r, from, to, thick, col) {
  // meia-lua que afina nas pontas
  g.fillStyle = col;
  g.beginPath();
  const N = 14;
  for (let i = 0; i <= N; i++) {
    const a = from + ((to - from) * i) / N;
    g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  for (let i = N; i >= 0; i--) {
    const a = from + ((to - from) * i) / N,
      w = Math.sin((i / N) * Math.PI) * thick;
    g.lineTo(Math.cos(a) * (r - w), Math.sin(a) * (r - w));
  }
  g.closePath();
  g.fill();
}
const strikeFrame = (g, f, p, fn) => {
  g.save();
  g.translate(f.x, f.y);
  g.globalAlpha = p < 0.35 ? 1 : 1 - (p - 0.35) / 0.65;
  fn();
  g.restore();
};
const drawStrike = {
  arc(g, f, p) {
    strikeFrame(g, f, p, () => {
      g.rotate(f.ang);
      const sweep = Math.min(1, p * 4);
      drawArc(g, f.r * (1 + p * 0.25), -1.25 * f.side, (-1.25 + 2.5 * sweep) * f.side, f.r * 0.42 * (1 - p * 0.5), f.col);
      drawArc(g, f.r * (0.94 + p * 0.25), -1 * f.side, (-1 + 2 * sweep) * f.side, f.r * 0.18, "#ffffffcc");
    });
  },
  claws(g, f, p) {
    strikeFrame(g, f, p, () => {
      g.rotate(f.ang + 0.5 * f.side);
      const len = Math.min(1, p * 4);
      for (let i = -1; i <= 1; i++) {
        g.save();
        g.translate(i * f.r * 0.12, i * f.r * 0.42);
        drawArc(g, f.r * 1.15, -0.95 * f.side, (-0.95 + 1.9 * len) * f.side, f.r * 0.24 * (1 - p * 0.6), i ? f.col : "#fff");
        g.restore();
      }
    });
  },
  star(g, f, p) {
    strikeFrame(g, f, p, () => {
      g.rotate(f.ang + 0.4);
      const r = f.r * (0.55 + 0.6 * Math.min(1, p * 3));
      for (const [k, col] of [
        [1, f.col],
        [0.55, "#fff"]
      ]) {
        g.fillStyle = col;
        g.beginPath();
        for (let i = 0; i < 16; i++) {
          const a = (i * Math.PI) / 8,
            d = r * k * (i % 2 ? 0.42 : i % 4 ? 0.75 : 1.1);
          g.lineTo(Math.cos(a) * d, Math.sin(a) * d);
        }
        g.closePath();
        g.fill();
      }
    });
  },
  bite(g, f, p) {
    // duas presas que se fecham
    strikeFrame(g, f, p, () => {
      g.rotate(f.ang);
      const gap = f.r * 0.75 * (1 - Math.min(1, p * 4)) + 1;
      for (const d of [-1, 1])
        for (const k of [-0.45, 0.45]) {
          g.fillStyle = p < 0.3 ? "#fff" : f.col;
          g.strokeStyle = OUT;
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(k * f.r - f.r * 0.2, d * (gap + f.r * 0.55));
          g.lineTo(k * f.r + f.r * 0.2, d * (gap + f.r * 0.55));
          g.lineTo(k * f.r, d * gap);
          g.closePath();
          g.fill();
          g.stroke();
        }
    });
  },
  swirl(g, f, p) {
    // três voltas de vento em volta do golpe
    strikeFrame(g, f, p, () => {
      g.scale(1, 0.55);
      for (let i = 0; i < 3; i++) {
        const r = f.r * (0.55 + i * 0.32),
          a = p * 9 * f.side + i * 2;
        drawArc(g, r * (1 + p * 0.3), a, a + 3.2, f.r * 0.2 * (1 - p), i == 1 ? "#fff" : f.col);
      }
    });
  },
  slam(g, f, p) {
    // onda no chão com pedras saltando
    strikeFrame(g, f, p, () => {
      g.strokeStyle = f.col;
      g.lineWidth = 5 * (1 - p) + 0.5;
      g.beginPath();
      g.ellipse(0, 0, f.r * (0.7 + 1.1 * p), f.r * (0.28 + 0.44 * p), 0, 0, 7);
      g.stroke();
      g.fillStyle = f.col;
      for (let i = 0; i < 7; i++) {
        const a = i * 0.9 + 0.3,
          d = f.r * (0.6 + 1.1 * p);
        g.fillRect(Math.cos(a) * d - 2, Math.sin(a) * d * 0.4 - Math.sin(p * Math.PI) * (9 + (i % 3) * 6) - 2, 4 - (i % 2), 4 - (i % 2));
      }
    });
  },
  song(g, f, p) {
    // ondas de som saindo da boca
    strikeFrame(g, f, p, () => {
      g.rotate(f.ang);
      g.strokeStyle = f.col;
      g.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        const q = p * 1.5 - i * 0.2;
        if (q <= 0) continue;
        g.lineWidth = 3 * (1 - p) + 0.6;
        g.beginPath();
        g.arc(0, 0, f.r * (0.3 + q * 1.3), -0.6, 0.6);
        g.stroke();
      }
    });
  }
};

// ---------- entrada em campo ----------
// devolve como o corpo aparece neste quadro (null depois de entrar):
// up: altura acima do chão · sx, sy: achatar e esticar · fall: pose de queda · clip: saindo do chão · behind/front: desenho em volta
const STILL = { up: 0, sx: 1, sy: 1, alpha: 1, fall: 0, shadow: 1, clip: false, glow: false };
function entranceOf(u) {
  if (!(u.dep > 0)) return null;
  u._dep0 = Math.max(u._dep0 || 0, u.dep);
  const p = 1 - u.dep / u._dep0;
  if (u.bld) return entrance.brota(p, u);
  if (u._dep0 < 0.8) return entrance.levanta(p, u); // chamados pela Encruzilhada e o Corpo-Seco que volta
  return entrance[{ Rara: "folhas", Épica: "portal", Lendária: "raio" }[u.c.r] || "queda"](p, u);
}
// acontece uma vez, quando o pé toca o chão
function landing(u, on, fn) {
  if (on && !u._landed) {
    u._landed = true;
    fn();
  }
}
// achata no pouso e volta como mola
const squash = q => (q < 0 ? 0 : Math.cos(q * 16) * Math.exp(-q * 7));
function dust(u, n, col, speed) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    G.parts.push({
      x: u.x + Math.cos(a) * u.r * 0.6,
      y: u.y + u.r * 0.5,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed * 0.35 - 14,
      t: 0.45,
      col,
      r: 3
    });
  }
}
const entrance = {
  // Comum: cai do alto e amassa no pouso
  queda(p, u) {
    const T = 0.42,
      q = p - T,
      k = squash(q);
    landing(u, q >= 0, () => dust(u, 9, "#cdbb8f", 70));
    return {
      ...STILL,
      up: q < 0 ? 95 * (1 - (p / T) ** 2) : 0,
      sx: 1 + 0.26 * k,
      sy: q < 0 ? 1.08 : 1 - 0.3 * k,
      alpha: clamp(p * 6),
      fall: q < 0 ? 1 : 0,
      shadow: q < 0 ? 0.3 + 0.7 * (p / T) : 1
    };
  },
  // Rara: chega girando num redemoinho de folhas
  folhas(p, u) {
    const T = 0.55,
      f = clamp(p / T),
      q = p - T,
      k = squash(q);
    landing(u, q >= 0, () => dust(u, 8, "#8fc25a", 80));
    return {
      ...STILL,
      up: q < 0 ? 62 * (1 - f) ** 1.5 + Math.sin(f * Math.PI) * 10 : 0,
      sx: q < 0 ? spinAt(f, 0, 1, 2) : 1 + 0.2 * k,
      sy: q < 0 ? 1.04 : 1 - 0.22 * k,
      alpha: clamp(p * 5),
      fall: q < 0 ? 0.7 : 0,
      shadow: 0.35 + 0.65 * f,
      front(g, u, foot) {
        const fade = 1 - clamp((p - 0.5) / 0.4);
        if (fade <= 0) return;
        g.save();
        for (let i = 0; i < 12; i++) {
          const a = p * 15 + i * 2.4,
            hgt = ((i * 0.37 + p * 1.3) % 1) * 62,
            r = u.r * (0.9 + hgt / 60);
          g.globalAlpha = fade;
          g.fillStyle = i % 3 ? "#6fb33f" : "#d8a23a";
          g.save();
          g.translate(u.x + Math.cos(a) * r, foot - hgt + Math.sin(a) * r * 0.3);
          g.rotate(a * 1.7);
          g.beginPath();
          g.ellipse(0, 0, 4.2, 1.9, 0, 0, 7);
          g.fill();
          g.restore();
        }
        g.restore();
      }
    };
  },
  // Épica: um portal se abre no chão e a lenda sobe de dentro
  portal(p, u) {
    const open = ease(clamp(p / 0.22)) * (1 - ease(clamp((p - 0.74) / 0.26))),
      rise = clamp((p - 0.18) / 0.42),
      tall = 95,
      e = 1 - Math.pow(1 - rise, 2.4);
    landing(u, rise >= 1, () => dust(u, 9, "#c98aff", 75));
    return {
      ...STILL,
      up: -tall * (1 - e),
      clip: rise < 1,
      sy: 1 + 0.1 * Math.sin(rise * Math.PI),
      sx: 1 - 0.06 * Math.sin(rise * Math.PI),
      alpha: rise > 0 ? 1 : 0,
      fall: 0.5 * (1 - e),
      shadow: e,
      behind(g, u, foot) {
        const r = u.r * 1.9 * open;
        if (r < 0.5) return;
        g.save();
        g.translate(u.x, foot);
        g.scale(1, 0.42);
        const gr = g.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
        gr.addColorStop(0, "#1a0630");
        gr.addColorStop(0.65, "#5a1f9a");
        gr.addColorStop(1, "#d79bff");
        g.fillStyle = gr;
        g.beginPath();
        g.arc(0, 0, r, 0, 7);
        g.fill();
        g.rotate(p * 5);
        g.strokeStyle = "#f3dcff";
        g.lineWidth = 2;
        for (let i = 0; i < 8; i++) {
          g.rotate(Math.PI / 4);
          g.beginPath();
          g.moveTo(r * 0.8, 0);
          g.lineTo(r * 1.02, 0);
          g.stroke();
        }
        g.restore();
      },
      front(g, u, foot) {
        // fagulhas subindo do portal
        g.save();
        g.fillStyle = "#e6b8ff";
        for (let i = 0; i < 9; i++) {
          const q = (p * 1.8 + i * 0.137) % 1;
          g.globalAlpha = open * (1 - q);
          g.beginPath();
          g.arc(u.x + Math.sin(i * 2.6) * u.r * 1.4, foot - q * 60, 2.2 * (1 - q) + 0.6, 0, 7);
          g.fill();
        }
        g.restore();
      }
    };
  },
  // Lendária: um raio de luz desce do céu, a lenda vem dentro dele e o chão treme
  raio(p, u) {
    const T = 0.56,
      f = clamp((p - 0.1) / (T - 0.1)),
      q = p - T,
      k = squash(q),
      beam = ease(clamp(p / 0.16)) * (1 - ease(clamp((p - 0.6) / 0.3)));
    landing(u, q >= 0, () => {
      dust(u, 16, "#ffd45a", 130);
      shake(0.22);
      G.fx.push({ k: "strike", how: "slam", x: u.x, y: u.y + u.r * 0.5, ang: 0, r: u.r * 2.1, side: 1, col: "#ffe08a", t: 0.4, T: 0.4 });
    });
    return {
      ...STILL,
      up: q < 0 ? 78 * (1 - f * f) : 0,
      sx: 1 + 0.22 * k,
      sy: q < 0 ? 1.06 : 1 - 0.26 * k,
      alpha: clamp((p - 0.08) * 7),
      fall: q < 0 ? 0.8 : 0,
      shadow: 0.3 + 0.7 * f,
      glow: p < T + 0.1,
      behind(g, u, foot) {
        if (beam <= 0) return;
        const w = u.r * 1.7 * beam;
        g.save();
        g.globalCompositeOperation = "lighter";
        const gr = g.createLinearGradient(u.x - w, 0, u.x + w, 0);
        gr.addColorStop(0, "rgba(255,190,60,0)");
        gr.addColorStop(0.5, `rgba(255,232,160,${0.75 * beam})`);
        gr.addColorStop(1, "rgba(255,190,60,0)");
        g.fillStyle = gr;
        g.beginPath();
        g.moveTo(u.x - w * 0.55, foot - 330);
        g.lineTo(u.x + w * 0.55, foot - 330);
        g.lineTo(u.x + w, foot);
        g.ellipse(u.x, foot, w, w * 0.36, 0, 0, Math.PI);
        g.closePath();
        g.fill();
        // raios girando no chão
        g.translate(u.x, foot);
        g.scale(1, 0.4);
        g.rotate(p * 2);
        g.fillStyle = `rgba(255,214,110,${0.4 * beam})`;
        for (let i = 0; i < 10; i++) {
          g.rotate(Math.PI / 5);
          g.beginPath();
          g.moveTo(0, 0);
          g.lineTo(u.r * 3, -4);
          g.lineTo(u.r * 3, 4);
          g.closePath();
          g.fill();
        }
        g.restore();
      }
    };
  },
  // construção: brota do chão
  brota(p, u) {
    const q = clamp(p / 0.6),
      grow = 1 + 2.9 * Math.pow(q - 1, 3) + 1.9 * Math.pow(q - 1, 2); // passa um pouco do tamanho e volta
    landing(u, p > 0.05, () => dust(u, 10, "#a9824f", 60));
    return { ...STILL, sx: 0.55 + 0.45 * grow, sy: Math.max(0.03, grow), shadow: clamp(p * 3) };
  },
  levanta(p, u) {
    const e = 1 - Math.pow(1 - p, 2);
    landing(u, true, () => dust(u, 6, "#b8a88a", 45));
    return { ...STILL, up: -26 * (1 - e), clip: !u.air, alpha: u.air ? p : 1, sy: 0.8 + 0.2 * e, shadow: e };
  }
};
