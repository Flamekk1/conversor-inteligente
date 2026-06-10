// ============================================================
// js/auth.js — Autenticação Firebase com Google
// ============================================================
// Responsabilidades:
//   - Login via popup Google
//   - Logout
//   - Observer de estado de autenticação (onAuthStateChanged)
//   - Atualização da UI do header via ui.js
// ============================================================

// ── Provedor Google ───────────────────────────────────────────
const googleProvider = new firebase.auth.GoogleAuthProvider();

// Solicita email e perfil ao autenticar
googleProvider.addScope("email");
googleProvider.addScope("profile");

// ── Funções Públicas ──────────────────────────────────────────

/**
 * Abre o popup de login com Google.
 * Em caso de erro exibe um toast amigável via ui.js.
 * @returns {Promise<void>}
 */
async function loginComGoogle() {
  try {
    // Verifica se Firebase está configurado antes de tentar login
    if (!isFirebaseConfigured()) {
      mostrarToast(
        "Configure o Firebase antes de usar o login. Veja o README.md.",
        "warning"
      );
      return;
    }

    await auth.signInWithPopup(googleProvider);
    // Sucesso: onAuthStateChanged tratará o estado novo automaticamente
  } catch (error) {
    const mensagens = {
      "auth/popup-closed-by-user":     "Login cancelado. O popup foi fechado.",
      "auth/network-request-failed":   "Erro de rede. Verifique sua conexão.",
      "auth/popup-blocked":            "Popup bloqueado pelo navegador. Libere popups para este site.",
      "auth/cancelled-popup-request":  "Outra janela de login já estava aberta.",
      "auth/unauthorized-domain":      "Domínio não autorizado no Firebase Console."
    };
    const msg = mensagens[error.code] || `Erro ao fazer login: ${error.message}`;
    console.error("❌ Erro de autenticação:", error.code, error.message);
    mostrarToast(msg, "error");
  }
}

/**
 * Encerra a sessão do usuário atual.
 * @returns {Promise<void>}
 */
async function logout() {
  try {
    await auth.signOut();
    // onAuthStateChanged notificará o restante do app
    mostrarToast("Você saiu da sua conta.", "info");
  } catch (error) {
    console.error("❌ Erro ao fazer logout:", error);
    mostrarToast("Não foi possível sair. Tente novamente.", "error");
  }
}

/**
 * Retorna o usuário atualmente autenticado (ou null).
 * @returns {firebase.User|null}
 */
function usuarioAtual() {
  return auth.currentUser;
}

/**
 * Registra um callback chamado sempre que o estado de autenticação mudar.
 * @param {function(firebase.User|null)} callback
 * @returns {function} Função para cancelar o listener
 */
function observarAutenticacao(callback) {
  return auth.onAuthStateChanged((user) => {
    callback(user);
  });
}
