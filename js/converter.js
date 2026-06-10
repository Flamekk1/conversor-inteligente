// ============================================================
// js/converter.js — Lógica Pura de Conversão Numérica
// ============================================================
// Este módulo é 100% independente de UI, Firebase e DOM.
// Funções puras: mesmo input sempre retorna o mesmo output.
// ============================================================

// ── Limites ──────────────────────────────────────────────────
/** Valor decimal máximo suportado (2^53 - 1, limite seguro do JS) */
const MAX_DECIMAL = Number.MAX_SAFE_INTEGER; // 9.007.199.254.740.991

// ── Funções de Validação ─────────────────────────────────────

/**
 * Valida se uma string representa um número decimal inteiro não-negativo.
 * @param {string} valor
 * @throws {Error} Se inválido
 */
function validarDecimal(valor) {
  if (!/^\d+$/.test(valor.trim())) {
    throw new Error("Número decimal inválido. Use apenas dígitos de 0 a 9.");
  }
  const num = parseInt(valor, 10);
  if (num > MAX_DECIMAL) {
    throw new Error(`Número muito grande. Máximo suportado: ${MAX_DECIMAL.toLocaleString('pt-BR')}`);
  }
}

/**
 * Valida se uma string representa um número binário.
 * @param {string} valor
 * @throws {Error} Se inválido
 */
function validarBinario(valor) {
  if (!/^[01]+$/.test(valor.trim())) {
    throw new Error("Número binário inválido. Use apenas os dígitos 0 e 1.");
  }
  if (valor.length > 53) {
    throw new Error("Número binário muito longo (máximo: 53 bits).");
  }
}

/**
 * Valida se uma string representa um número hexadecimal.
 * @param {string} valor
 * @throws {Error} Se inválido
 */
function validarHexadecimal(valor) {
  if (!/^[0-9A-Fa-f]+$/.test(valor.trim())) {
    throw new Error("Número hexadecimal inválido. Use dígitos 0-9 e letras A-F.");
  }
}

// ── Funções de Conversão Unitárias ───────────────────────────

/**
 * Converte decimal para binário.
 * @param {number} decimal
 * @returns {string}
 */
function decimalParaBinario(decimal) {
  if (!Number.isInteger(decimal) || decimal < 0) {
    throw new Error("Esperado um número inteiro não-negativo.");
  }
  return (decimal >>> 0).toString(2);
}

/**
 * Converte decimal para hexadecimal (maiúsculas).
 * @param {number} decimal
 * @returns {string}
 */
function decimalParaHexadecimal(decimal) {
  if (!Number.isInteger(decimal) || decimal < 0) {
    throw new Error("Esperado um número inteiro não-negativo.");
  }
  return decimal.toString(16).toUpperCase();
}

/**
 * Converte binário para decimal.
 * @param {string} binario
 * @returns {number}
 */
function binarioParaDecimal(binario) {
  validarBinario(binario);
  return parseInt(binario, 2);
}

/**
 * Converte hexadecimal para decimal.
 * @param {string} hexadecimal
 * @returns {number}
 */
function hexadecimalParaDecimal(hexadecimal) {
  validarHexadecimal(hexadecimal);
  return parseInt(hexadecimal, 16);
}

// ── Função Principal Unificada ────────────────────────────────

/**
 * Converte um valor entre os sistemas decimal, binário e hexadecimal.
 *
 * @param {string} valor - O valor a ser convertido (como string)
 * @param {'decimal'|'binario'|'hexadecimal'} tipo - O sistema de origem
 * @returns {{ decimal: string, binario: string, hexadecimal: string }}
 *   Objeto com os três resultados como strings
 * @throws {Error} Em caso de entrada inválida
 */
function converter(valor, tipo) {
  // Sanitiza: remove espaços e converte hex para maiúsculas
  const v = valor.trim().toUpperCase();

  if (!v) {
    throw new Error("Por favor, insira um número para converter.");
  }

  let decNum; // Valor decimal intermediário (número JS)
  let decStr, binStr, hexStr;

  switch (tipo) {
    case "decimal":
      validarDecimal(v);
      decNum = parseInt(v, 10);
      decStr = decNum.toString();
      binStr = decimalParaBinario(decNum);
      hexStr = decimalParaHexadecimal(decNum);
      break;

    case "binario":
      validarBinario(v);
      decNum = binarioParaDecimal(v);
      decStr = decNum.toString();
      binStr = v;
      hexStr = decimalParaHexadecimal(decNum);
      break;

    case "hexadecimal":
      validarHexadecimal(v);
      decNum = hexadecimalParaDecimal(v);
      decStr = decNum.toString();
      binStr = decimalParaBinario(decNum);
      hexStr = v.toUpperCase();
      break;

    default:
      throw new Error(`Tipo de entrada desconhecido: "${tipo}"`);
  }

  return {
    decimal:      decStr,
    binario:      binStr,
    hexadecimal:  hexStr,
    valorOriginal: valor.trim(),
    tipoEntrada:  tipo
  };
}

// ── Utilitários ───────────────────────────────────────────────

/**
 * Retorna o rótulo amigável de um tipo de entrada.
 * @param {string} tipo
 * @returns {string}
 */
function labelTipo(tipo) {
  const labels = {
    decimal:      "Decimal",
    binario:      "Binário",
    hexadecimal:  "Hexadecimal"
  };
  return labels[tipo] || tipo;
}
