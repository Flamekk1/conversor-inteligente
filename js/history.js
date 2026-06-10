// ============================================================
// js/history.js — CRUD do Histórico e Favoritos no Firestore
// ============================================================
// Responsabilidades:
//   - Salvar conversões no Firestore
//   - Escutar mudanças em tempo real (listeners)
//   - Deletar conversões individuais ou todo o histórico
//   - Marcar/desmarcar conversões como favoritas
// ============================================================
// Estrutura no Firestore:
//   conversoes/{userId}/registros/{docId}
// ============================================================

// ── Referência da coleção de um usuário ──────────────────────

/**
 * Retorna a referência da subcoleção de registros de um usuário.
 * @param {string} userId
 * @returns {firebase.firestore.CollectionReference}
 */
function colecaoRegistros(userId) {
  return db.collection("conversoes").doc(userId).collection("registros");
}

// ── Salvar ────────────────────────────────────────────────────

/**
 * Salva uma conversão no Firestore para o usuário.
 * @param {string} userId - UID do usuário autenticado
 * @param {Object} dados - Dados da conversão (retorno de converter())
 * @returns {Promise<string>} ID do documento criado
 */
async function salvarConversao(userId, dados) {
  try {
    const docRef = await colecaoRegistros(userId).add({
      usuarioId:            userId,
      valorOriginal:        dados.valorOriginal,
      tipoEntrada:          dados.tipoEntrada,
      resultadoDecimal:     dados.decimal,
      resultadoBinario:     dados.binario,
      resultadoHexadecimal: dados.hexadecimal,
      dataHora:             firebase.firestore.FieldValue.serverTimestamp()
    });
    console.log("✅ Conversão salva. ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("❌ Erro ao salvar conversão:", error);
    throw new Error("Não foi possível salvar a conversão no histórico.");
  }
}

// ── Ler (listener em tempo real) ─────────────────────────────

/**
 * Escuta mudanças no histórico do usuário em tempo real.
 * O callback é chamado sempre que o histórico mudar.
 *
 * @param {string} userId
 * @param {function(Array)} callback - Recebe array de documentos
 * @returns {function} Unsubscribe — chame para parar de escutar
 */
function escutarHistorico(userId, callback) {
  return colecaoRegistros(userId)
    .orderBy("dataHora", "desc")
    .onSnapshot(
      (snapshot) => {
        const conversoes = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }));
        callback(conversoes);
      },
      (error) => {
        console.error("❌ Erro ao escutar histórico:", error);
        // Trata especialmente o erro de índice ausente
        if (error.code === "failed-precondition") {
          mostrarToast(
            "Índice do Firestore ausente. Verifique o console para o link de criação.",
            "warning"
          );
        }
      }
    );
}



// ── Deletar ───────────────────────────────────────────────────

/**
 * Deleta uma conversão específica do histórico.
 * @param {string} userId
 * @param {string} docId - ID do documento Firestore
 * @returns {Promise<void>}
 */
async function deletarConversao(userId, docId) {
  try {
    await colecaoRegistros(userId).doc(docId).delete();
    console.log("✅ Conversão deletada:", docId);
  } catch (error) {
    console.error("❌ Erro ao deletar conversão:", error);
    throw new Error("Não foi possível excluir a conversão.");
  }
}

/**
 * Deleta TODAS as conversões do usuário (batch delete).
 * Processa em lotes de até 500 para respeitar limite do Firestore.
 * @param {string} userId
 * @returns {Promise<number>} Número de documentos deletados
 */
async function limparHistorico(userId) {
  try {
    const snapshot = await colecaoRegistros(userId).get();

    if (snapshot.empty) return 0;

    // Processa em lotes de 500 (limite do Firestore)
    const LOTE_MAX = 500;
    const docs = snapshot.docs;
    let deletados = 0;

    for (let i = 0; i < docs.length; i += LOTE_MAX) {
      const lote = db.batch();
      docs.slice(i, i + LOTE_MAX).forEach((doc) => lote.delete(doc.ref));
      await lote.commit();
      deletados += Math.min(LOTE_MAX, docs.length - i);
    }

    console.log(`✅ ${deletados} conversão(ões) deletada(s).`);
    return deletados;
  } catch (error) {
    console.error("❌ Erro ao limpar histórico:", error);
    throw new Error("Não foi possível limpar o histórico.");
  }
}

// ── Favoritos ─────────────────────────────────────────────────


