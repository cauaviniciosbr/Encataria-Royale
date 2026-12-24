// Backup: o progresso vira um código de texto para guardar ou levar a outro aparelho
"use strict";
const BACKUP_TAG = "ENCANTARIA1";
const BACKUP_KEEP = ["sfx", "bgm", "shk", "cb"]; // preferências do aparelho não vão no código

function backupCode() {
  const data = { ...S, col: {} };
  for (const k of BACKUP_KEEP) delete data[k];
  // só as cartas que saíram do começo, como [nível, cópias]
  for (const n in S.col) if (S.col[n].lv > 1 || S.col[n].cp > 0) data.col[n] = [S.col[n].lv, S.col[n].cp];
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  const body = btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return [BACKUP_TAG, body, hashText(body).toString(36)].join(".");
}
// devolve o progresso do código, ou null se ele estiver errado ou incompleto
function readBackup(text) {
  // aplicativos de mensagem podem quebrar a linha ou juntar outro texto em volta
  const m = text.replace(/\s+/g, "").match(new RegExp(BACKUP_TAG + "\\.([\\w-]+)\\.([0-9a-z]+)"));
  if (!m || !m[2].startsWith(hashText(m[1]).toString(36))) return null;
  try {
    const raw = atob(m[1].replace(/-/g, "+").replace(/_/g, "/"));
    const data = JSON.parse(new TextDecoder().decode(Uint8Array.from(raw, c => c.charCodeAt(0))));
    if (!data || typeof data.col != "object" || !data.col) return null;
    for (const n in data.col) data.col[n] = { lv: data.col[n][0], cp: data.col[n][1] };
    return data;
  } catch (e) {
    return null;
  }
}
function restoreBackup(data) {
  const prefs = {};
  for (const k of BACKUP_KEEP) prefs[k] = S[k];
  S = { ...data, ...prefs };
  sanitize();
  save();
  deckSlot = -1;
  incoming = null;
}

async function copyText(text, area) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    area.focus();
    area.select();
    area.setSelectionRange(0, text.length);
    return document.execCommand("copy");
  }
}
const progressLine = (s, wins) =>
  `<b>${escapeHtml(s.name || "Encantado")}</b> · 🏆 ${Number(s.tro) || 0} · ${wins} vitória${wins == 1 ? "" : "s"}`;

function openBackup() {
  const code = backupCode();
  $("mSetBox").innerHTML = `<h3>Backup do progresso</h3>
 <div class="bkpTxt">O progresso fica só neste aparelho. Guarde este código (numa conversa com você mesmo, por exemplo) para não perder nada.</div>
 <div class="bkpNow">${progressLine(S, S.wins)}</div>
 <textarea id="bkpOut" class="bkp" readonly rows="3" aria-label="Seu código">${code}</textarea>
 <div class="mrow"><button class="btn g" id="bkpCopy">Copiar código</button>${navigator.share ? `<button class="btn y" id="bkpShare">Enviar</button>` : ""}</div>
 <div class="bkpSep">Restaurar</div>
 <textarea id="bkpIn" class="bkp" rows="3" placeholder="Cole aqui o código guardado" aria-label="Código para restaurar" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>
 <div class="bkpNow" id="bkpInfo"></div>
 <div class="mrow"><button class="btn r" id="bkpGo" disabled>Restaurar</button><button class="btn" id="bkpBack">Voltar</button></div>`;
  openModal("mSet");
  $("bkpBack").onclick = openSettings;
  $("bkpCopy").onclick = async () => toast((await copyText(code, $("bkpOut"))) ? "Código copiado" : "Selecione o código e copie");
  if ($("bkpShare")) $("bkpShare").onclick = () => navigator.share({ title: "Backup do Encantaria Royale", text: code }).catch(() => {});
  let data = null;
  $("bkpIn").oninput = () => {
    const text = $("bkpIn").value;
    data = readBackup(text);
    $("bkpGo").disabled = !data;
    $("bkpInfo").innerHTML = data
      ? `Este código tem: ${progressLine(data, Number(data.wins) || 0)}<br>Ele <b>substitui</b> o progresso deste aparelho.`
      : text.trim()
        ? "Código incompleto ou errado. Copie ele inteiro."
        : "";
  };
  $("bkpGo").onclick = () => {
    if (!data) return;
    restoreBackup(data);
    closeModal("mSet");
    sfx("up");
    toast("Progresso restaurado");
    renderPage();
  };
}
// instalado como app: pede ao aparelho para não apagar o progresso sozinho
if (matchMedia("(display-mode: standalone)").matches && navigator.storage && navigator.storage.persist)
  navigator.storage.persist().catch(() => {});
