# 🔢 Conversor Numérico Inteligente

> Aplicação web completa para conversão entre sistemas numérico **Decimal**, **Binário** e **Hexadecimal** — com autenticação Google, histórico em nuvem, favoritos e estatísticas em tempo real via Firebase.

---

## ✨ Funcionalidades

| Funcionalidade          | Descrição |
|-------------------------|-----------|
| 🔄 **Conversão**        | Decimal ↔ Binário ↔ Hexadecimal com validação robusta |
| 🔐 **Login Google**     | Autenticação via Firebase Authentication |
| 📜 **Histórico**        | Conversões salvas em nuvem, ordenadas por data |
| ⭐ **Favoritos**         | Marque e visualize conversões favoritas |
| 📊 **Estatísticas**     | Painel com totais, tipo mais usado e última conversão |
| 🗑️ **Exclusão**         | Individual ou limpeza total com confirmação |
| 📋 **Copiar**           | Copiar resultados com um clique |
| 📱 **Responsivo**       | Layout adaptado para mobile e desktop |

---

## 🏗️ Estrutura de Pastas

```
Conversor-binario/
├── index.html              # Dashboard principal
├── firestore.rules         # Regras de segurança do Firestore
├── README.md               # Esta documentação
├── css/
│   └── style.css           # Design system completo (tema escuro)
└── js/
    ├── firebase.js         # ⚠️  Configuração do Firebase (edite este!)
    ├── converter.js        # Lógica pura de conversão numérica
    ├── auth.js             # Login Google, logout, observer de estado
    ├── history.js          # CRUD do histórico e favoritos no Firestore
    ├── stats.js            # Cálculo de estatísticas dinâmicas
    ├── ui.js               # Renderização de componentes na tela
    └── app.js              # Orquestrador principal
```

---

## 🚀 Configuração do Firebase (passo a passo)

### 1. Criar o Projeto Firebase

1. Acesse [console.firebase.google.com](https://console.firebase.google.com/)
2. Clique em **"Adicionar projeto"**
3. Escolha um nome (ex: `conversor-numerico`)
4. Desative o Google Analytics (opcional)
5. Clique em **"Criar projeto"**

---

### 2. Ativar o Firebase Authentication

1. No menu lateral, clique em **Authentication**
2. Clique em **"Começar"**
3. Na aba **"Sign-in method"**, clique em **Google**
4. Ative o provedor e informe um **e-mail de suporte**
5. Clique em **"Salvar"**

---

### 3. Criar o Banco de Dados Firestore

1. No menu lateral, clique em **Firestore Database**
2. Clique em **"Criar banco de dados"**
3. Selecione **"Começar no modo de produção"**
4. Escolha a localização mais próxima (ex: `southamerica-east1`)
5. Clique em **"Ativar"**

---

### 4. Publicar as Regras de Segurança

1. No Firestore, clique na aba **"Regras"**
2. Substitua o conteúdo pelo conteúdo do arquivo `firestore.rules`
3. Clique em **"Publicar"**

---

### 5. Obter as Credenciais do Projeto

1. No menu lateral, clique na engrenagem ⚙️ → **"Configurações do projeto"**
2. Role até a seção **"Seus aplicativos"**
3. Clique no ícone **`</>`** (Web)
4. Registre o app com um apelido (ex: `conversor-web`)
5. **Não** marque Firebase Hosting por enquanto
6. Clique em **"Registrar app"**
7. Copie o objeto `firebaseConfig` exibido

---

### 6. Editar `js/firebase.js`

Abra o arquivo `js/firebase.js` e substitua os valores abaixo:

```javascript
const firebaseConfig = {
  apiKey:            "SUA_API_KEY_AQUI",        // ← substitua
  authDomain:        "SEU_PROJECT_ID.firebaseapp.com", // ← substitua
  projectId:         "SEU_PROJECT_ID",          // ← substitua
  storageBucket:     "SEU_PROJECT_ID.appspot.com", // ← substitua
  messagingSenderId: "SEU_MESSAGING_SENDER_ID", // ← substitua
  appId:             "SEU_APP_ID"               // ← substitua
};
```

---

### 7. Adicionar Domínio Autorizado (para login funcionar)

1. No Firebase Console → **Authentication** → aba **"Settings"**
2. Em **"Domínios autorizados"**, adicione:
   - `localhost` (para desenvolvimento local)
   - Seu domínio de produção (ex: `meusite.com`)

---

## 🌐 Como Executar Localmente

Como a aplicação usa autenticação Google, **não pode ser aberta diretamente** como arquivo (`file://`). Use um servidor local:

### Opção A — VS Code Live Server (recomendado)
1. Instale a extensão **Live Server** no VS Code
2. Clique com o botão direito em `index.html`
3. Selecione **"Open with Live Server"**
4. A aplicação abrirá em `http://127.0.0.1:5500`

### Opção B — Python
```bash
# Python 3
python -m http.server 8080
# Abra: http://localhost:8080
```

### Opção C — Node.js (npx serve)
```bash
npx serve .
# Abra o endereço indicado no terminal
```

---

## ☁️ Deploy com Firebase Hosting

1. Instale o Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Faça login:
```bash
firebase login
```

3. Inicialize o Hosting:
```bash
firebase init hosting
# Selecione seu projeto
# Public directory: . (ponto)
# Configure as single-page app: N
# Overwrite index.html: N
```

4. Faça o deploy:
```bash
firebase deploy --only hosting
```

5. Sua aplicação estará disponível em:
```
https://SEU_PROJECT_ID.web.app
```

> ⚠️ Após o deploy, adicione o domínio `.web.app` nos domínios autorizados do Firebase Authentication.

---

## 🔒 Variáveis que Devem Ser Substituídas

| Arquivo          | Variável              | Onde encontrar |
|------------------|-----------------------|----------------|
| `js/firebase.js` | `apiKey`              | Console Firebase → Configurações do projeto |
| `js/firebase.js` | `authDomain`          | Console Firebase → Configurações do projeto |
| `js/firebase.js` | `projectId`           | Console Firebase → Configurações do projeto |
| `js/firebase.js` | `storageBucket`       | Console Firebase → Configurações do projeto |
| `js/firebase.js` | `messagingSenderId`   | Console Firebase → Configurações do projeto |
| `js/firebase.js` | `appId`               | Console Firebase → Configurações do projeto |

---

## 🛠️ Tecnologias Utilizadas

- **HTML5** — Estrutura semântica
- **CSS3** — Design system com variáveis, grid, animações
- **JavaScript ES6+** — Módulos, async/await, destructuring
- **Firebase Authentication** — Login Google
- **Cloud Firestore** — Banco NoSQL em tempo real
- **Firebase Hosting** — Deploy estático
- **Font Awesome 6** — Ícones
- **Google Fonts (Inter + JetBrains Mono)** — Tipografia

---

## 📁 Estrutura do Firestore

```
conversoes/
└── {userId}/
    └── registros/
        └── {docId}/
            ├── usuarioId          (string)
            ├── valorOriginal      (string)
            ├── tipoEntrada        ('decimal' | 'binario' | 'hexadecimal')
            ├── resultadoDecimal   (string)
            ├── resultadoBinario   (string)
            ├── resultadoHexadecimal (string)
            ├── favorito           (boolean)
            └── dataHora           (Timestamp)
```

---

## 👤 Autor

Projeto desenvolvido como trabalho final de curso de Aplicações com IA.
