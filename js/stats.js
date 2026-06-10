// ============================================================
// js/stats.js — Cálculo de Estatísticas Dinâmicas
// ============================================================
// Responsabilidades:
//   - Calcular totais e métricas a partir do array do Firestore
//   - Identificar o tipo de entrada mais utilizado
//   - Formatar valores para exibição no painel
// ============================================================
// Este módulo é SÍNCRONO: recebe dados já carregados e calcula.
// Os dados chegam via listeners do history.js.
// ============================================================

/**
 * Calcula as estatísticas do usuário com base em suas conversões.
 *
 * @param {Array} conversoes - Array de objetos do Firestore (histórico completo)
 * @returns {{
 *   total: number,
 *   totalFavoritos: number,
 *   tipoMaisUsado: string,
 *   tipoMaisUsadoLabel: string,
 *   ultimaConversao: Object|null,
 *   contagens: Object
 * }}
 */
function calcularEstatisticas(conversoes) {
  const total = conversoes.length;

  // Conta ocorrências por tipo de entrada
  const contagens = conversoes.reduce(
    (acc, c) => {
      const tipo = c.tipoEntrada || "decimal";
      acc[tipo] = (acc[tipo] || 0) + 1;
      return acc;
    },
    { decimal: 0, binario: 0, hexadecimal: 0 }
  );

  // Determina o tipo mais utilizado
  let tipoMaisUsado = "—";
  if (total > 0) {
    tipoMaisUsado = Object.entries(contagens).reduce(
      (max, [tipo, qtd]) => (qtd > max[1] ? [tipo, qtd] : max),
      ["decimal", 0]
    )[0];
  }

  // Conversão mais recente (primeiro do array, já ordenado por dataHora desc)
  const ultimaConversao = conversoes.length > 0 ? conversoes[0] : null;

  return {
    total,
    tipoMaisUsado,
    tipoMaisUsadoLabel: tipoMaisUsado !== "—" ? labelTipo(tipoMaisUsado) : "—",
    ultimaConversao,
    contagens
  };
}

/**
 * Formata um Timestamp do Firestore para uma string legível relativa.
 * Ex: "agora", "há 5 min", "há 2 horas", "há 3 dias", "10/06/2026"
 *
 * @param {firebase.firestore.Timestamp|null} timestamp
 * @returns {string}
 */
function formatarDataRelativa(timestamp) {
  if (!timestamp) return "—";

  let data;
  try {
    data = timestamp.toDate();
  } catch {
    return "—";
  }

  const agora    = new Date();
  const diffMs   = agora - data;
  const diffSec  = Math.floor(diffMs / 1000);
  const diffMin  = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay  = Math.floor(diffHour / 24);

  if (diffSec < 60)       return "agora";
  if (diffMin < 60)       return `há ${diffMin} min`;
  if (diffHour < 24)      return `há ${diffHour}h`;
  if (diffDay < 7)        return `há ${diffDay} dia${diffDay > 1 ? "s" : ""}`;

  // Para datas mais antigas, exibe a data formatada
  return data.toLocaleDateString("pt-BR", {
    day:   "2-digit",
    month: "2-digit",
    year:  "numeric"
  });
}

/**
 * Formata um Timestamp do Firestore para data e hora completa.
 * @param {firebase.firestore.Timestamp|null} timestamp
 * @returns {string}
 */
function formatarDataCompleta(timestamp) {
  if (!timestamp) return "—";

  let data;
  try {
    data = timestamp.toDate();
  } catch {
    return "—";
  }

  return data.toLocaleString("pt-BR", {
    day:    "2-digit",
    month:  "2-digit",
    year:   "numeric",
    hour:   "2-digit",
    minute: "2-digit"
  });
}
