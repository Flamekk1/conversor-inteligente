// ============================================================
// js/firebase.js — Inicialização e Configuração do Firebase
// ============================================================
// INSTRUÇÃO: Substitua os valores abaixo pelas suas credenciais
// reais do Firebase Console (console.firebase.google.com).
// Veja o README.md para o passo a passo completo.
// ============================================================

/**
 * Configuração do seu projeto Firebase.
 * ⚠️  SUBSTITUA TODOS OS VALORES ABAIXO PELAS SUAS CREDENCIAIS!
 *     Nunca compartilhe essas credenciais publicamente.
 */
const firebaseConfig = {
    apiKey: "AIzaSyDEw_q2dkiW47A1uABiERr507fvYgj_kNM",
    authDomain: "conversor-inteligente-546db.firebaseapp.com",
    projectId: "conversor-inteligente-546db",
    storageBucket: "conversor-inteligente-546db.firebasestorage.app",
    messagingSenderId: "695968440580",
    appId: "1:695968440580:web:bb8987cd96a1b24c4ef051",
    measurementId: "G-SWGG5128K9"
};

// ── Inicializa o Firebase (compat mode SDK v10) ──────────────
try {
    firebase.initializeApp(firebaseConfig);
    console.log("✅ Firebase inicializado com sucesso.");
} catch (error) {
    console.error("❌ Erro ao inicializar Firebase:", error.message);
}

// ── Exporta instâncias globais ───────────────────────────────
// Essas constantes são usadas pelos demais módulos (auth.js, history.js, etc.)

/** Instância do Firebase Authentication */
const auth = firebase.auth();

/** Instância do Cloud Firestore */
const db = firebase.firestore();

/**
 * Configurações opcionais do Firestore:
 * - Habilita cache offline automático (dados disponíveis sem internet)
 */
db.settings({ merge: true });

// ── Helper: verifica se Firebase está configurado ─────────────
/**
 * Verifica se as credenciais Firebase foram preenchidas corretamente.
 * @returns {boolean} true se configurado, false se ainda usa valores padrão
 */
function isFirebaseConfigured() {
    return firebaseConfig.apiKey !== "SUA_API_KEY_AQUI";
}

// Avisa o desenvolvedor se as credenciais não foram substituídas
if (!isFirebaseConfigured()) {
    console.warn(
        "⚠️  Firebase não configurado!\n" +
        "   Abra js/firebase.js e substitua as credenciais pela sua configuração.\n" +
        "   Consulte o README.md para instruções detalhadas."
    );
}
