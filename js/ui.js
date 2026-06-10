// ============================================================
// js/ui.js — Camada de Renderização e Componentes de Interface
// ============================================================
// Responsabilidades:
//   - Renderizar resultados de conversão
//   - Renderizar histórico
//   - Atualizar painel de estatísticas
//   - Exibir notificações Toast
//   - Controlar modal de confirmação
//   - Atualizar área de perfil do usuário
// ============================================================

// ── Referências a elementos do DOM ───────────────────────────
// (Usamos funções getter para garantir que o DOM esteja pronto)

const $ = (id) => document.getElementById(id);

// ── Toast Notifications ───────────────────────────────────────

/**
 * Exibe uma notificação toast temporária.
 *
 * @param {string} mensagem - Texto a exibir
 * @param {'success'|'error'|'info'|'warning'} tipo - Tipo visual
 * @param {number} duracao - Duração em ms (padrão: 3500)
 */
function mostrarToast(mensagem, tipo = "info", duracao = 3500) {
  const container = $("toastContainer");
  if (!container) return;

  const icones = {
    success: '<i class="fa-solid fa-circle-check" style="color: var(--clr-green)"></i>',
    error:   '<i class="fa-solid fa-circle-xmark" style="color: var(--clr-red)"></i>',
    info:    '<i class="fa-solid fa-circle-info" style="color: var(--clr-primary-h)"></i>',
    warning: '<i class="fa-solid fa-triangle-exclamation" style="color: var(--clr-yellow)"></i>'
  };

  const toast = document.createElement("div");
  toast.className = `toast ${tipo}`;
  toast.setAttribute("role", "alert");
  toast.innerHTML = `
    <span class="toast-icon">${icones[tipo] || icones.info}</span>
    <span class="toast-msg">${mensagem}</span>
  `;

  container.appendChild(toast);

  // Remove após duração + animação de saída
  setTimeout(() => {
    toast.classList.add("hide");
    setTimeout(() => toast.remove(), 350);
  }, duracao);
}

// ── Modal de Confirmação ──────────────────────────────────────

/**
 * Exibe o modal de confirmação genérico.
 *
 * @param {Object} config
 * @param {string} config.titulo
 * @param {string} config.descricao
 * @param {string} [config.textoBotao] - Texto do botão de confirmação
 * @param {function} config.onConfirmar - Callback ao confirmar
 */
function mostrarModal({ titulo, descricao, textoBotao = "Confirmar", onConfirmar }) {
  const overlay  = $("modalOverlay");
  const titleEl  = $("modalTitle");
  const descEl   = $("modalDesc");
  const btnConf  = $("modalConfirm");
  const btnCanc  = $("modalCancel");

  titleEl.textContent = titulo;
  descEl.textContent  = descricao;
  btnConf.textContent = textoBotao;

  overlay.classList.remove("hidden");
  overlay.setAttribute("aria-hidden", "false");

  // Foca o botão de cancelar para acessibilidade
  setTimeout(() => btnCanc.focus(), 50);

  // Handler de confirmação (dispara uma vez)
  const confirmar = async () => {
    fecharModal();
    await onConfirmar();
  };

  // Handler de cancelamento
  const cancelar = () => fecharModal();

  // Fecha ao clicar fora do box
  const clickFora = (e) => {
    if (e.target === overlay) fecharModal();
  };

  btnConf.addEventListener("click",   confirmar,  { once: true });
  btnCanc.addEventListener("click",   cancelar,   { once: true });
  overlay.addEventListener("click",   clickFora,  { once: true });

  // Fecha com Escape
  document.addEventListener(
    "keydown",
    (e) => { if (e.key === "Escape") fecharModal(); },
    { once: true }
  );
}

/** Fecha o modal de confirmação. */
function fecharModal() {
  const overlay = $("modalOverlay");
  if (overlay) {
    overlay.classList.add("hidden");
    overlay.setAttribute("aria-hidden", "true");
  }
}

// ── Resultados da Conversão ───────────────────────────────────

/**
 * Exibe os resultados de uma conversão na seção de resultados.
 * @param {{ decimal, binario, hexadecimal }} dados
 */
function renderizarResultados(dados) {
  const empty   = $("resultsEmpty");
  const content = $("resultsContent");

  if (empty)   empty.classList.add("hidden");
  if (content) content.classList.remove("hidden");

  // Atualiza valores com animação
  const campos = [
    { id: "resultadoDecimal",     valor: dados.decimal },
    { id: "resultadoBinario",     valor: dados.binario },
    { id: "resultadoHexadecimal", valor: dados.hexadecimal }
  ];

  campos.forEach(({ id, valor }) => {
    const el = $(id);
    if (!el) return;
    el.textContent = valor;
    // Re-dispara animação
    el.closest(".result-item")?.classList.remove("anim");
    void el.closest(".result-item")?.offsetWidth; // reflow
    el.closest(".result-item")?.classList.add("anim");
  });
}

/**
 * Limpa os resultados exibidos (ex: após erro).
 */
function limparResultados() {
  const content = $("resultsContent");
  const empty   = $("resultsEmpty");

  if (content) content.classList.add("hidden");
  if (empty)   empty.classList.remove("hidden");

  ["resultadoDecimal", "resultadoBinario", "resultadoHexadecimal"].forEach((id) => {
    const el = $(id);
    if (el) el.textContent = "—";
  });
}

/**
 * Exibe erro no campo de input (borda vermelha).
 * @param {string} [mensagem] - Mensagem opcional (usa toast)
 */
function mostrarErroInput(mensagem) {
  const input = $("numeroEntrada");
  if (input) {
    input.classList.add("error");
    setTimeout(() => input.classList.remove("error"), 2500);
  }
  if (mensagem) mostrarToast(mensagem, "error");
}

// ── Perfil do Usuário ─────────────────────────────────────────

/**
 * Atualiza o header para o estado logado.
 * @param {firebase.User} user
 */
function renderizarPerfil(user) {
  $("areaDeslogado")?.classList.add("hidden");
  $("areaLogado")?.classList.remove("hidden");

  const avatar    = $("userAvatar");
  const nome      = $("userName");
  const fallback  = $("userAvatarFallback");

  if (user.photoURL && avatar) {
    avatar.src = user.photoURL;
    avatar.style.display = "block";
    if (fallback) fallback.style.display = "none";
  } else {
    if (avatar) avatar.style.display = "none";
    if (fallback) fallback.style.display = "flex";
  }

  if (nome) {
    // Usa apenas o primeiro nome para caber no header
    nome.textContent = user.displayName?.split(" ")[0] || user.email || "Usuário";
  }
}

/**
 * Atualiza o header para o estado deslogado.
 */
function renderizarDeslogado() {
  $("areaDeslogado")?.classList.remove("hidden");
  $("areaLogado")?.classList.add("hidden");
}

// ── Histórico ─────────────────────────────────────────────────

/**
 * Renderiza a lista de conversões no histórico.
 * @param {Array} conversoes - Array do Firestore
 * @param {string} userId - Para ações de deletar
 */
function renderizarHistorico(conversoes, userId) {
  // Controla visibilidade das seções do histórico
  $("historyLoginState")?.classList.add("hidden");
  $("historyLoadingState")?.classList.add("hidden");

  const listEl     = $("historyList");
  const emptyEl    = $("historyEmptyState");
  const countEl    = $("historyCount");
  const actionsEl  = $("historyActions");

  if (!listEl) return;

  if (conversoes.length === 0) {
    listEl.classList.add("hidden");
    emptyEl?.classList.remove("hidden");
    if (countEl)   { countEl.textContent = "0"; countEl.classList.add("hidden"); }
    if (actionsEl) actionsEl.style.display = "none";
    return;
  }

  emptyEl?.classList.add("hidden");
  listEl.classList.remove("hidden");
  if (countEl)   { countEl.textContent = conversoes.length; countEl.classList.remove("hidden"); }
  if (actionsEl) actionsEl.style.display = "flex";

  // Ícone por tipo
  const tipoConfig = {
    decimal:     { label: "DEC", classe: "type-dec" },
    binario:     { label: "BIN", classe: "type-bin" },
    hexadecimal: { label: "HEX", classe: "type-hex" }
  };

  listEl.innerHTML = conversoes.map((c) => {
    const tc       = tipoConfig[c.tipoEntrada] || tipoConfig.decimal;
    const dataStr  = formatarDataRelativa(c.dataHora);
    const dataFull = formatarDataCompleta(c.dataHora);

    return `
      <div class="history-item" data-id="${c.id}" role="listitem">
        <div class="history-type-badge ${tc.classe}" aria-label="Tipo: ${labelTipo(c.tipoEntrada)}">
          ${tc.label}
        </div>
        <div class="history-info">
          <div class="history-value" title="${c.valorOriginal}">${c.valorOriginal}</div>
          <div class="history-meta" title="${dataFull}">
            ${labelTipo(c.tipoEntrada)} · ${dataStr}
          </div>
          <div class="history-results">
            Dec: ${c.resultadoDecimal} | Bin: ${truncar(c.resultadoBinario, 20)} | Hex: ${c.resultadoHexadecimal}
          </div>
        </div>
        <div class="history-actions">
          <button
            class="btn-icon del-btn"
            data-id="${c.id}"
            title="Excluir"
            aria-label="Excluir conversão"
            onclick="handleDeletarConversao('${userId}', '${c.id}', '${escaparHTML(c.valorOriginal)}')"
          >
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    `;
  }).join("");
}

/**
 * Exibe o estado de carregamento no histórico.
 */
function mostrarHistoricoCarregando() {
  $("historyLoginState")?.classList.add("hidden");
  $("historyLoadingState")?.classList.remove("hidden");
  $("historyEmptyState")?.classList.add("hidden");
  $("historyList")?.classList.add("hidden");
}

/**
 * Exibe o estado não-logado no histórico.
 */
function mostrarHistoricoDeslogado() {
  $("historyLoginState")?.classList.remove("hidden");
  $("historyLoadingState")?.classList.add("hidden");
  $("historyEmptyState")?.classList.add("hidden");
  $("historyList")?.classList.add("hidden");
  $("historyCount")?.classList.add("hidden");
  const actEl = $("historyActions");
  if (actEl) actEl.style.display = "none";
}

// ── Estatísticas ──────────────────────────────────────────────

/**
 * Renderiza o painel de estatísticas.
 * @param {Object} stats - Retorno de calcularEstatisticas()
 */
function renderizarEstatisticas(stats) {
  $("statsLoginPrompt")?.classList.add("hidden");
  $("statsPanel")?.classList.remove("hidden");

  // Total de conversões (com animação de contador)
  animarContador("statTotal", stats.total);

  // Tipo mais utilizado
  const tipoEl = $("statTipoMaisUsado");
  if (tipoEl) tipoEl.textContent = stats.tipoMaisUsadoLabel;

  // Última conversão
  const ultimaEl     = $("statUltimaConversao");
  const ultimaValEl  = $("statUltimaValor");

  if (ultimaEl) {
    if (stats.ultimaConversao) {
      ultimaEl.textContent  = formatarDataRelativa(stats.ultimaConversao.dataHora);
      if (ultimaValEl) {
        ultimaValEl.textContent = `${stats.ultimaConversao.valorOriginal} (${labelTipo(stats.ultimaConversao.tipoEntrada)})`;
      }
    } else {
      ultimaEl.textContent  = "—";
      if (ultimaValEl) ultimaValEl.textContent = "";
    }
  }
}

/**
 * Oculta o painel de estatísticas (estado deslogado).
 */
function mostrarStatsDeslogado() {
  $("statsLoginPrompt")?.classList.remove("hidden");
  $("statsPanel")?.classList.add("hidden");
}

// ── Utilitários de UI ─────────────────────────────────────────

/**
 * Anima um contador numérico de 0 até o valor final.
 * @param {string} elementId
 * @param {number} valorFinal
 * @param {number} duracao - ms (padrão: 600)
 */
function animarContador(elementId, valorFinal, duracao = 600) {
  const el = $(elementId);
  if (!el) return;

  const inicio    = parseInt(el.textContent) || 0;
  const diferenca = valorFinal - inicio;
  const passos    = 30;
  const intervalo = duracao / passos;
  let passo = 0;

  const timer = setInterval(() => {
    passo++;
    el.textContent = Math.round(inicio + (diferenca * (passo / passos)));
    if (passo >= passos) {
      el.textContent = valorFinal;
      clearInterval(timer);
    }
  }, intervalo);
}

/**
 * Trunca uma string longa com reticências.
 * @param {string} str
 * @param {number} max
 * @returns {string}
 */
function truncar(str, max) {
  if (!str) return "—";
  return str.length > max ? str.substring(0, max) + "…" : str;
}

/**
 * Escapa HTML para evitar XSS ao inserir strings do usuário no DOM.
 * @param {string} str
 * @returns {string}
 */
function escaparHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
