// Configurações, laboratório de animações e instalação como app
"use strict";
// [campo do save, título, explicação, o que fazer ao mudar]
const SWITCHES = [
  ["sfx", "Efeitos sonoros", "toques, invocações, torres", () => sfx("pick")],
  [
    "bgm",
    "Música ambiente",
    "melodia suave da mata",
    v => {
      auWake();
      v ? bgmStart() : bgmStop();
    }
  ],
  ["cb", "Modo daltônico", "área de jogo em azul e laranja, com listras"],
  ["shk", "Tremor de tela", "desligue se o movimento incomodar"]
];
// só para testar: aparecem com 5 toques no título "Configurações"
const TEST_SWITCHES = [
  ["fast", "Modo teste dos baús", "tempos ÷ 360 (3 h = 30 s)", () => renderSlots()],
  [
    "unlockAll",
    "Desbloquear todas as cartas",
    "para testar; desligado segue a progressão por arena",
    v => {
      if (!v) dropLockedCards();
      renderPage();
    }
  ]
];
let testMode = false;
$("gearBtn").onclick = openSettings;
function openSettings() {
  const action = (id, cls, label, t, s, style = "") =>
    `<div class="setRow" style="${style}"><div>${t}<small id="${id}Txt">${s}</small></div><button class="btn ${cls}" id="${id}">${label}</button></div>`;
  const showTest = testMode || S.fast || S.unlockAll,
    switches = showTest ? [...SWITCHES, ...TEST_SWITCHES] : SWITCHES;
  $("mSetBox").innerHTML = `<h3 id="setTitle">Configurações</h3>
 <div class="setRow"><div>Nome</div><input type="text" id="setName" maxlength="18" value="${escapeHtml(S.name)}" autocomplete="off" spellcheck="false"></div>
 ${switches.map(([k, t, s]) => `<div class="setRow"><div>${t}<small>${s}</small></div><div class="sw ${S[k] ? "on" : ""}" data-k="${k}" role="switch" aria-checked="${S[k]}"></div></div>`).join("")}
 ${action("setTut", "g", "Refazer", "Tutorial", "refaz a primeira partida guiada")}
 ${action("setInst", "y", "Instalar", "Instalar no celular", "abre como app, em tela cheia")}
 ${action("setBkp", "g", "Abrir", "Backup do progresso", "guardar ou levar para outro aparelho")}
 ${action("setLab", "g", "Abrir", "Laboratório de animações", "veja os 20 personagens em movimento")}
 ${action("setReset", "r", "Apagar", "Apagar todo o progresso", "troféus, cartas, baús e ouro", "border:none")}
 <div class="mrow"><button class="btn" id="setX">Fechar</button></div>`;
  openModal("mSet");
  $("setX").onclick = () => closeModal("mSet");
  const name = $("setName");
  name.oninput = () => {
    S.name = name.value.replace(/[<>]/g, "").trim().slice(0, 18) || "Encantado";
    save();
    renderWho();
  };
  name.onblur = () => {
    name.value = S.name;
  };
  $("mSetBox")
    .querySelectorAll(".sw")
    .forEach(
      el =>
        (el.onclick = () => {
          const k = el.dataset.k,
            change = switches.find(s => s[0] == k)[3];
          S[k] = !S[k];
          el.classList.toggle("on", S[k]);
          el.setAttribute("aria-checked", S[k]);
          save();
          if (change) change(S[k]);
        })
    );
  $("setTut").onclick = () => {
    S.tutDone = false;
    save();
    closeModal("mSet");
    toast("O tutorial começa na próxima batalha");
  };
  let taps = 0;
  $("setTitle").onclick = () => {
    if (showTest || ++taps < 5) return;
    testMode = true;
    toast("Opções de teste liberadas");
    openSettings();
  };
  $("setBkp").onclick = openBackup;
  $("setInst").onclick = installApp;
  $("setLab").onclick = () => {
    closeModal("mSet");
    openLab();
  };
  $("setReset").onclick = e => {
    const b = e.target;
    if (!b.dataset.sure) {
      b.dataset.sure = 1;
      b.textContent = "Tocar de novo";
      sfx("err");
      setTimeout(() => {
        delete b.dataset.sure;
        b.textContent = "Apagar";
      }, 3000);
      return;
    }
    const { sfx: s, bgm, shk, cb } = S;
    S = { ...fresh(), sfx: s, bgm, shk, cb };
    deckSlot = -1;
    incoming = null;
    save();
    closeModal("mSet");
    toast("Progresso apagado");
    renderPage();
  };
}

// ---------- laboratório de animações ----------
const LAB_MODES = [
  ["idle", "Parado", "g", s => ({ t: s })],
  ["walk", "Andar", "g", s => ({ t: s, walk: 1, ph: s * 9 })],
  ["atk", "Atacar", "y", s => ({ t: s, beat: beatAt((s % 1.2) - 0.35), n: Math.floor(s / 1.2) })],
  ["slow", "Câmera lenta", "y", s => ({ t: s / 4, beat: beatAt(((s / 5) % 0.8) - 0.25), n: Math.floor(s / 4) })],
  ["hit", "Dano", "g", s => ({ t: s, hurt: 0.8 * Math.sin(clamp((s % 0.9) / 0.26) * Math.PI) })],
  ["die", "Cair", "r", s => ({ die: Math.min(s % 2.2, 1.2) })]
];
function openLab() {
  const actors = CARDS.filter(c => c.t != "s");
  let cur = actors[0],
    pose = LAB_MODES[1][3],
    t0 = performance.now();
  $("mCardBox").innerHTML =
    `<h3>Laboratório de Animações</h3><div style="font-size:12px">De frente (como o bot vê) e de costas (como você vê)</div>
 <div class="labChips" id="labChips">${actors.map(c => `<button class="btn ${c == cur ? "on" : ""}" data-n="${c.n}">${c.n}</button>`).join("")}</div>
 <canvas id="labc" width="640" height="320" style="width:100%;background:#4f7f3c;border-radius:8px;border:3px solid #2a170a"></canvas>
 <div class="mrow">${LAB_MODES.map(([k, l, cls]) => `<button class="btn ${cls}" data-m="${k}">${l}</button>`).join("")}</div>
 <div class="mrow"><button class="btn" id="labX">Fechar</button></div>`;
  openModal("mCard");
  $("labX").onclick = () => closeModal("mCard");
  for (const b of $("mCardBox").querySelectorAll("[data-m]"))
    b.onclick = () => {
      pose = LAB_MODES.find(m => m[0] == b.dataset.m)[3];
      t0 = performance.now();
    };
  for (const b of $("labChips").children)
    b.onclick = () => {
      cur = C(b.dataset.n);
      for (const x of $("labChips").children) x.classList.toggle("on", x == b);
    };
  const canvas = $("labc"),
    g = canvas.getContext("2d");
  const frame = now => {
    if (!canvas.isConnected || !$("mCard").classList.contains("on")) return; // janela fechada: para sozinho
    const st = pose(Math.max(0, now - t0) / 1000),
      im = spriteOf(cur, "e"),
      tall = Math.min(190, (230 * im.height) / im.width);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = "#4f7f3c";
    g.fillRect(0, 0, 640, 320);
    for (const [x, back, label] of [
      [170, false, "frente"],
      [470, true, "costas"]
    ]) {
      g.fillStyle = "#0005";
      g.beginPath();
      g.ellipse(x, 282, 60, 12, 0, 0, 7);
      g.fill();
      drawActor(g, cur, back, st, x, 282, tall);
      g.font = "bold 13px Nunito,sans-serif";
      g.fillStyle = "#fff";
      g.textAlign = "center";
      g.fillText(label, x, 312);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// ---------- app instalável ----------
let installPrompt = null;
window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  installPrompt = e;
});
window.addEventListener("appinstalled", () => {
  installPrompt = null;
  toast("Encantaria Royale instalado!");
});
function installApp() {
  if (matchMedia("(display-mode: standalone)").matches) return toast("O jogo já está instalado");
  if (installPrompt) {
    installPrompt.prompt();
    installPrompt.userChoice.finally(() => {
      installPrompt = null;
    });
    return;
  }
  $("setInstTxt").innerHTML = /iphone|ipad|ipod/i.test(navigator.userAgent)
    ? "No Safari: toque em <b>Compartilhar</b> e depois em <b>Adicionar à Tela de Início</b>."
    : location.protocol == "file:"
      ? "Publique a pasta do jogo num site (https) para instalar; aberto do computador não dá."
      : "No Chrome: menu <b>⋮</b> e depois <b>Instalar app</b> (ou Adicionar à tela inicial).";
}
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname))
  navigator.serviceWorker.register("sw.js").catch(() => {});
