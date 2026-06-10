// ============================================================
// js/app.js — Orquestrador Principal da Aplicação
// ============================================================
// Responsabilidades:
//   - Inicializar todos os módulos
//   - Configurar event listeners da UI
//   - Reagir a mudanças de estado (autenticação)
//   - Gerenciar listeners do Firestore (subscribe/unsubscribe)
//   - Expor handlers globais chamados pelo HTML inline
// ============================================================

// ── Estado Global da Aplicação ────────────────────────────────
const Estado = {
  usuarioAtual:        null,   // firebase.User | null
  ultimaConversao:     null,   // resultado da última conversão
  ultimoDocId:         null,   // ID do doc Firestore da última conversão
  unsubHistorico:      null,   // função de cancelamento do listener de histórico
  historicoCache:      [],     // cache local do histórico
};

// ── Inicialização ─────────────────────────────────────────────

/**
 * Ponto de entrada: executado quando o DOM estiver pronto.
 */
document.addEventListener("DOMContentLoaded", () => {
  inicializarUI();
  inicializarListeners();
  inicializarAutenticacao();
  console.log("🚀 Conversor Numérico Inteligente inicializado.");
});

/**
 * Configura o estado inicial da UI (antes do login ser verificado).
 */
function inicializarUI() {
  // Botão Converter já está visível; demais seções mostram estado "não logado"
  mostrarHistoricoDeslogado();
  mostrarStatsDeslogado();

  // Garante que resultados estejam limpos
  limparResultados();
}

/**
 * Registra todos os event listeners de interação do usuário.
 */
function inicializarListeners() {
  // ── Autenticação ──────────────────────────────────────────
  document.getElementById("btnLogin")?.addEventListener("click", loginComGoogle);
  document.getElementById("btnLogout")?.addEventListener("click", () => {
    mostrarModal({
      titulo:      "Sair da conta",
      descricao:   "Tem certeza que deseja sair? Seu histórico ficará salvo na nuvem.",
      textoBotao:  "Sair",
      onConfirmar: logout
    });
  });

  // Links de login em prompts espalhados pela página
  ["btnLoginHistory"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", loginComGoogle);
  });

  // ── Tipo de Entrada (botões radio personalizados) ─────────
  document.querySelectorAll(".type-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      // Atualiza visuais
      document.querySelectorAll(".type-btn").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-checked", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-checked", "true");

      // Limpa o campo de entrada ao trocar de tipo
      const input = document.getElementById("numeroEntrada");
      if (input) {
        input.value = "";
        input.focus();
        input.placeholder = placeholderPorTipo(btn.dataset.type);
      }

      // Se havia resultado, limpa para evitar confusão
      limparResultados();
      Estado.ultimaConversao = null;
      Estado.ultimoDocId     = null;
    });
  });

  // ── Conversão ────────────────────────────────────────────
  document.getElementById("btnConverter")?.addEventListener("click", realizarConversao);

  // Permite converter pressionando Enter
  document.getElementById("numeroEntrada")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") realizarConversao();
  });

  // Limpa erro visual ao digitar
  document.getElementById("numeroEntrada")?.addEventListener("input", () => {
    document.getElementById("numeroEntrada").classList.remove("error");
  });

  // ── Botão Copiar ─────────────────────────────────────────
  const copias = [
    { btnId: "copyDecimal",     resultId: "resultadoDecimal" },
    { btnId: "copyBinario",     resultId: "resultadoBinario" },
    { btnId: "copyHex",         resultId: "resultadoHexadecimal" }
  ];

  copias.forEach(({ btnId, resultId }) => {
    document.getElementById(btnId)?.addEventListener("click", async () => {
      const texto = document.getElementById(resultId)?.textContent;
      if (!texto || texto === "—") return;

      try {
        await navigator.clipboard.writeText(texto);
        mostrarToast(`"${texto}" copiado!`, "success", 2000);
      } catch {
        mostrarToast("Não foi possível copiar. Copie manualmente.", "warning");
      }
    });
  });

  // ── Limpar Histórico ─────────────────────────────────────
  document.getElementById("btnLimparHistorico")?.addEventListener("click", () => {
    if (!Estado.usuarioAtual) return;
    const total = Estado.historicoCache.length;

    mostrarModal({
      titulo:      "Limpar histórico",
      descricao:   `Tem certeza? Isso irá excluir ${total} conversão(ões) permanentemente.`,
      textoBotao:  "Limpar tudo",
      onConfirmar: async () => {
        try {
          await limparHistorico(Estado.usuarioAtual.uid);
          mostrarToast("Histórico limpo com sucesso.", "success");
        } catch (error) {
          mostrarToast(error.message, "error");
        }
      }
    });
  });
}

// ── Autenticação ──────────────────────────────────────────────

/**
 * Observa o estado de autenticação e reage a mudanças.
 */
function inicializarAutenticacao() {
  observarAutenticacao((user) => {
    if (user) {
      onLogin(user);
    } else {
      onLogout();
    }
  });
}

/**
 * Executado quando o usuário faz login.
 * @param {firebase.User} user
 */
function onLogin(user) {
  Estado.usuarioAtual = user;
  console.log("✅ Usuário logado:", user.displayName || user.email);

  // Atualiza UI do header
  renderizarPerfil(user);

  // Carrega histórico em tempo real
  mostrarHistoricoCarregando();
  iniciarListenersFirestore(user.uid);

  mostrarToast(`Bem-vindo, ${user.displayName?.split(" ")[0] || ""}! 👋`, "success");
}

/**
 * Executado quando o usuário faz logout.
 */
function onLogout() {
  Estado.usuarioAtual    = null;
  Estado.ultimoDocId     = null;
  Estado.historicoCache  = [];

  // Cancela listener do Firestore para evitar vazamento de memória
  if (Estado.unsubHistorico) { Estado.unsubHistorico(); Estado.unsubHistorico = null; }

  // Restaura UI
  renderizarDeslogado();
  mostrarHistoricoDeslogado();
  mostrarStatsDeslogado();

  console.log("👋 Usuário deslogado.");
}

// ── Listeners Firestore ───────────────────────────────────────

/**
 * Inicia os listeners em tempo real do Firestore para um usuário.
 * @param {string} userId
 */
function iniciarListenersFirestore(userId) {
  // Cancela anterior se existir
  if (Estado.unsubHistorico) Estado.unsubHistorico();

  // Listener do histórico completo
  Estado.unsubHistorico = escutarHistorico(userId, (conversoes) => {
    Estado.historicoCache = conversoes;
    renderizarHistorico(conversoes, userId);

    // Atualiza estatísticas com base no histórico
    const stats = calcularEstatisticas(conversoes);
    renderizarEstatisticas(stats);
  });
}

// ── Conversão ─────────────────────────────────────────────────

/**
 * Obtém o tipo de entrada selecionado pelos botões radio.
 * @returns {'decimal'|'binario'|'hexadecimal'}
 */
function obterTipoSelecionado() {
  const btn = document.querySelector(".type-btn.active");
  return btn?.dataset?.type || "decimal";
}

/**
 * Realiza a conversão e atualiza a UI + Firestore.
 */
async function realizarConversao() {
  const valor = document.getElementById("numeroEntrada")?.value?.trim();
  const tipo  = obterTipoSelecionado();

  if (!valor) {
    mostrarErroInput("Por favor, insira um número para converter.");
    return;
  }

  try {
    // Executa a conversão (pode lançar erro se inválido)
    const resultado = converter(valor, tipo);

    // Salva no estado local
    Estado.ultimaConversao = resultado;
    Estado.ultimoDocId     = null;

    // Atualiza UI com resultados
    renderizarResultados(resultado);

    // Salva no Firestore se logado
    if (Estado.usuarioAtual) {
      try {
        const docId = await salvarConversao(Estado.usuarioAtual.uid, resultado);
        Estado.ultimoDocId = docId;
        // Listener do Firestore atualizará o histórico automaticamente
      } catch (error) {
        mostrarToast(`Conversão feita, mas não foi salva: ${error.message}`, "warning");
      }
    }

  } catch (error) {
    // Erro de validação da entrada
    mostrarErroInput(error.message);
    limparResultados();
    Estado.ultimaConversao = null;
  }
}

// ── Handlers de Ações (chamados pelo HTML inline) ─────────────

/**
 * Handler para deletar uma conversão individual (com confirmação).
 * @param {string} userId
 * @param {string} docId
 * @param {string} valorOriginal - Para exibir na mensagem de confirmação
 */
function handleDeletarConversao(userId, docId, valorOriginal) {
  mostrarModal({
    titulo:      "Excluir conversão",
    descricao:   `Excluir a conversão de "${valorOriginal}"? Esta ação não pode ser desfeita.`,
    textoBotao:  "Excluir",
    onConfirmar: async () => {
      try {
        await deletarConversao(userId, docId);
        if (Estado.ultimoDocId === docId) {
          Estado.ultimoDocId     = null;
          Estado.ultimaConversao = null;
        }
        mostrarToast("Conversão excluída.", "success");
      } catch (error) {
        mostrarToast(error.message, "error");
      }
    }
  });
}


// ── Utilitários de UI ─────────────────────────────────────────

/**
 * Retorna o placeholder correto para cada tipo de entrada.
 * @param {string} tipo
 * @returns {string}
 */
function placeholderPorTipo(tipo) {
  const placeholders = {
    decimal:     "Ex: 255, 1024, 65535",
    binario:     "Ex: 11111111, 1010",
    hexadecimal: "Ex: FF, A3, 1F4"
  };
  return placeholders[tipo] || "Digite um número";
}
