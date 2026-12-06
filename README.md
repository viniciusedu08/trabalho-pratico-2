# 🚗 Sistema Web de Aluguel de Automóveis 👨‍💻

> [!NOTE]
> Sistema web para apoiar a **gestão de pedidos de aluguel de automóveis**: cadastro de
> usuários, automóveis e pedidos, com acompanhamento e avaliação financeira dos pedidos
> por agentes autorizados. Desenvolvido em **Node.js + Express + Mongoose** sobre
> **MongoDB**, seguindo a arquitetura **MVC**.

---

## 🚧 Status do Projeto

![Versão](https://img.shields.io/badge/Versão-v1.0.0-blue?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-20+-007ec6?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-007ec6?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-18-007ec6?style=for-the-badge&logo=react&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-007ec6?style=for-the-badge&logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-8.x-007ec6?style=for-the-badge&logo=mongoose&logoColor=white)

Protótipo funcional (interface React + back-end MVC). Status por sprint na seção
[Evolução por Sprint](#-evolução-por-sprint).

---

## 📚 Índice
- [Sobre o Projeto](#-sobre-o-projeto)
- [Funcionalidades Principais](#-funcionalidades-principais)
- [Perfis de Usuário](#-perfis-de-usuário)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Arquitetura](#-arquitetura)
- [Modelos UML](#-modelos-uml)
- [Instalação e Execução](#-instalação-e-execução)
  - [Pré-requisitos](#pré-requisitos)
  - [Variáveis de Ambiente](#variáveis-de-ambiente)
  - [Instalação e Banco de Dados](#instalação-e-banco-de-dados)
  - [Como Executar](#como-executar)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [API — Endpoints](#-api--endpoints)
- [Exemplo de Fluxo Completo](#-exemplo-de-fluxo-completo)
- [Regras de Negócio](#-regras-de-negócio)
- [Dados de Exemplo](#-dados-de-exemplo)
- [Evolução por Sprint](#-evolução-por-sprint)
- [Funcionalidades Implementadas e Pendências](#-funcionalidades-implementadas-e-pendências)
- [Autores](#-autores)
- [Licença](#-licença)

---

## 📝 Sobre o Projeto

O sistema apoia a gestão de pedidos de aluguel de automóveis. Clientes cadastram-se,
mantêm seus dados e criam pedidos de aluguel associados a um automóvel e a um período.
Agentes (empresas ou bancos) analisam financeiramente esses pedidos, registram um parecer
(aprovado/reprovado) e atualizam o status. Um pedido aprovado pode entrar em execução de
contrato e, opcionalmente, receber um contrato de crédito concedido por um agente do tipo
banco.

O projeto foi desenvolvido para a disciplina de Desenvolvimento e Integração de
Aplicações Web, aplicando modelagem UML e um protótipo funcional com persistência em
MongoDB.

---

## ✨ Funcionalidades Principais

- 🖥️ **Interface web** — telas de login/cadastro e painéis para cliente e agente.
- 🔐 **Acesso com cadastro prévio** — autenticação por sessão, com perfis `cliente` e `agente`.
- 👤 **CRUD de clientes** — nome, CPF, RG, endereço, profissão e até **três** vínculos de empregador/rendimento.
- 🏢 **CRUD de agentes** — identificados como `empresa` ou `banco` (razão social, CNPJ, endereço).
- 🚗 **CRUD de automóveis** — com proprietário identificado (cliente, empresa ou banco).
- 📄 **Pedidos de aluguel** — cliente cria, consulta, edita e cancela os próprios pedidos.
- 💰 **Avaliação financeira** — agente registra parecer e justificativa e atualiza o status.
- 🏦 **Contrato de crédito (opcional)** — concedido por agente do tipo banco.
- 🔎 **Consulta de status** — cliente acompanha a situação dos próprios pedidos.

---

## 👥 Perfis de Usuário

| Perfil | Responsabilidades |
| :--- | :--- |
| **Cliente** | Realiza o cadastro, consulta e mantém seus próprios pedidos de aluguel. |
| **Agente** | Representa uma empresa ou banco. Analisa financeiramente os pedidos e altera seu status. |

O acesso exige cadastro prévio; o perfil determina as operações permitidas.

---

## 🛠 Tecnologias Utilizadas

### 🖥️ Back-end
- **Runtime:** Node.js 20+
- **Framework:** Express 4
- **Banco de Dados:** MongoDB (Atlas)
- **ODM:** Mongoose 8
- **Autenticação:** `express-session` + `bcryptjs` (hash de senha)

### 🎨 Front-end
- **React 18** com **JSX** servido direto do navegador (Babel standalone, sem passo de build).
- CSS próprio, sem framework de UI.

### ⚙️ Ferramentas
- npm (gerenciador de pacotes)
- REST Client / Postman (`requests.http`)

---

## 🏗 Arquitetura

Arquitetura **MVC** sobre Express:

- **Model** (`src/models`) — schemas Mongoose (`Usuario`, `Automovel`, `Pedido`,
  `ContratoCredito`) com validações e regras de dados.
- **Controller** (`src/controllers`) — regras de negócio e orquestração das operações.
- **View** — duas camadas de apresentação sobre a mesma API: **(1)** a interface web em
  React (`public/`, com `pages/` e `app.jsx`) que consome a API via `fetch`, e **(2)**
  respostas **JSON** (REST) consumidas diretamente por `requests.http`/Postman.
- **Rotas** (`src/routes`) e **middlewares** (`src/middlewares/auth.js`) conectam as
  requisições aos controllers, aplicando autenticação e autorização por perfil.

O relacionamento entre documentos usa referências por `ObjectId` e `populate()` para
recuperar os dados associados (ex.: um pedido carrega cliente, automóvel e agente).

---

## 📐 Modelos UML

Os diagramas estão em [`docs/`](docs) e são renderizados pelo GitHub (Mermaid):

- [Casos de Uso](docs/uml/casos-de-uso.md)
- [Classes](docs/uml/classes.md)
- [Pacotes](docs/uml/pacotes.md)
- [Componentes](docs/uml/componentes.md)
- [Histórias de Usuário](docs/historias-de-usuario.md)

---

## 🔧 Instalação e Execução

### Pré-requisitos
- **Node.js** 20 ou superior
- **npm**
- Uma conta no **MongoDB Atlas** com um cluster e um usuário de banco

### Variáveis de Ambiente

Copie `.env.example` para `.env` e preencha os valores:

```bash
cp .env.example .env
```

| Variável | Descrição | Exemplo |
| :--- | :--- | :--- |
| `PORT` | Porta da aplicação. | `3000` |
| `MONGODB_URI` | URI de conexão do MongoDB Atlas (inclua o nome do banco após a `/`). | `mongodb+srv://usuario:senha@cluster.mongodb.net/locadora?retryWrites=true&w=majority` |
| `SESSION_SECRET` | Segredo para assinar a sessão. | `uma-chave-longa-e-aleatoria` |

> ⚠️ **Não** versione o `.env` com credenciais reais. O arquivo já está no `.gitignore`;
> use o `.env.example` como referência.

### Instalação e Banco de Dados

```bash
npm install     # instala as dependências
npm run seed    # (opcional) popula o banco com dados de exemplo
```

### Como Executar

```bash
npm run dev     # modo desenvolvimento (watch)
# ou
npm start       # modo normal
```

A aplicação sobe em `http://localhost:3000`.

- **Interface web:** abra `http://localhost:3000/` no navegador para usar o sistema pelas
  telas (login/cadastro, painel do cliente e painel do agente).
- **API / healthcheck:** `GET http://localhost:3000/api/health`.

---

## 📂 Estrutura de Pastas

```
.
├── .env.example                 # 🧩 Exemplo de variáveis (sem segredos)
├── .gitignore                   # 🧹 Ignora node_modules, .env, etc.
├── package.json                 # 📦 Dependências e scripts
├── requests.http                # 🔌 Exemplos de requisição (REST Client/Postman)
├── README.md                    # 📘 Este arquivo
├── docs/                         # 📚 Documentação e modelos UML
│   ├── historias-de-usuario.md
│   └── uml/
│       ├── casos-de-uso.md
│       ├── classes.md
│       ├── pacotes.md
│       └── componentes.md
├── public/                       # 🖥️ Interface web em React (View)
│   ├── index.html               # Carrega React/Babel (JSX sem build) e os helpers
│   ├── app.jsx                  # Componente principal (sessão + roteamento)
│   ├── pages/                   # Páginas
│   │   ├── Login.jsx            # Login e cadastro
│   │   ├── Cliente.jsx          # Painel do cliente
│   │   └── Agente.jsx           # Painel do agente
│   ├── componentes/ui.jsx       # Componentes compartilhados (topbar, status, modal)
│   ├── css/estilo.css
│   └── favicon.svg
├── scripts/
│   └── seed.js                  # 🌱 Carga de dados de exemplo
└── src/
    ├── app.js                   # 🚦 App Express, sessão e registro de rotas
    ├── server.js                # ▶️ Inicialização (conexão + listen)
    ├── config/
    │   └── database.js          # 🔌 Conexão com o MongoDB Atlas
    ├── middlewares/
    │   └── auth.js              # 🛡️ Autenticação e autorização por perfil
    ├── models/                  # 🧬 Model (schemas Mongoose)
    │   ├── Usuario.js
    │   ├── Automovel.js
    │   ├── Pedido.js
    │   └── ContratoCredito.js
    ├── controllers/             # 🎮 Controller (regras de negócio)
    │   ├── authController.js
    │   ├── clienteController.js
    │   ├── agenteController.js
    │   ├── automovelController.js
    │   ├── pedidoController.js
    │   └── contratoController.js
    ├── routes/                  # 🛣️ Rotas
    │   ├── authRoutes.js
    │   ├── clienteRoutes.js
    │   ├── agenteRoutes.js
    │   ├── automovelRoutes.js
    │   ├── pedidoRoutes.js
    │   └── contratoRoutes.js
    └── utils/
        └── erro.js              # 🧯 Tratamento padronizado de erros
```

---

## 🔌 API — Endpoints

### Autenticação (`/api/auth`)
| Método | Rota | Descrição |
| :--- | :--- | :--- |
| POST | `/registrar` | Cadastra cliente ou agente. |
| POST | `/login` | Autentica e cria a sessão. |
| POST | `/logout` | Encerra a sessão. |
| GET | `/eu` | Retorna o usuário autenticado. |

### Clientes (`/api/clientes`)
| Método | Rota | Acesso | Descrição |
| :--- | :--- | :--- | :--- |
| POST | `/` | Público | Cadastra um cliente. |
| GET | `/` | Autenticado | Lista clientes. |
| GET | `/:id` | Autenticado | Detalha um cliente. |
| PUT | `/:id` | Autenticado | Atualiza um cliente. |
| DELETE | `/:id` | Autenticado | Remove um cliente. |

### Agentes (`/api/agentes`)
CRUD análogo ao de clientes. Cadastro (`POST /`) público; demais autenticados.

### Automóveis (`/api/automoveis`)
CRUD completo (todas as operações autenticadas). O proprietário é `cliente` (com
referência ao usuário), `empresa` ou `banco` (com nome).

### Pedidos (`/api/pedidos`)
| Método | Rota | Acesso | Descrição |
| :--- | :--- | :--- | :--- |
| GET | `/` | Autenticado | Cliente vê os próprios; agente vê todos. |
| GET | `/:id` | Autenticado | Detalhe/status (cliente só o próprio). |
| POST | `/` | Cliente | Cria um pedido. |
| PUT | `/:id` | Cliente | Edita o próprio pedido (em análise). |
| POST | `/:id/cancelar` | Cliente | Cancela o próprio pedido. |
| POST | `/:id/avaliar` | Agente | Registra avaliação e atualiza status. |
| POST | `/:id/executar` | Agente | Coloca pedido aprovado em execução. |

### Contratos de Crédito (`/api/contratos`)
| Método | Rota | Acesso | Descrição |
| :--- | :--- | :--- | :--- |
| GET | `/` | Agente | Lista contratos. |
| GET | `/:id` | Agente | Detalha um contrato. |
| POST | `/` | Agente **banco** | Cria um contrato para um pedido. |
| PUT | `/:id` | Agente **banco** | Atualiza um contrato. |

---

## ▶️ Exemplo de Fluxo Completo

Com o servidor rodando e o banco populado (`npm run seed`):

### Pela interface web (recomendado)

1. Abra `http://localhost:3000/` e faça **login como cliente** (`ana@exemplo.com` / `senha123`).
2. No painel do cliente, escolha um automóvel, informe o período e **crie o pedido**.
3. Saia e **entre como agente** (`banco@exemplo.com` / `senha123`).
4. No painel do agente, clique em **Avaliar**, registre o parecer e confirme.
5. Com o pedido aprovado, clique em **Executar contrato**.

### Pela API (`requests.http` / Postman)

1. `POST /api/auth/login` (cliente) → 2. `GET /api/automoveis` → 3. `POST /api/pedidos`
→ 4. `POST /api/auth/login` (agente) → 5. `POST /api/pedidos/:id/avaliar`
→ 6. `POST /api/pedidos/:id/executar` → 7. `POST /api/contratos` (opcional).

Todas as requisições prontas estão em [`requests.http`](requests.http).

---

## 📏 Regras de Negócio

- Apenas usuários cadastrados usam o sistema.
- Um cliente cria, edita, consulta e cancela **apenas os seus** pedidos.
- Um pedido **cancelado** não pode ser aprovado nem colocado em execução.
- Apenas **agentes** realizam avaliações financeiras; a avaliação registra o agente.
- Um cliente possui **no máximo três** vínculos de empregador/rendimento.
- Um **contrato de crédito** só pode ser concedido por um agente do tipo **banco**.
- Um automóvel possui um proprietário identificado: cliente, empresa ou banco.

### Status do pedido
`em_analise` → `aprovado` | `reprovado` → (`aprovado`) `contrato_em_execucao`;
`cancelado` (pelo cliente, enquanto não estiver em execução).

---

## 🌱 Dados de Exemplo

`npm run seed` cria usuários, automóveis e um pedido de exemplo. Senha padrão de todos:
**`senha123`**.

| Email | Perfil | Tipo |
| :--- | :--- | :--- |
| `ana@exemplo.com` | cliente | — |
| `bruno@exemplo.com` | cliente | — |
| `banco@exemplo.com` | agente | banco |
| `locadora@exemplo.com` | agente | empresa |

O seed é idempotente: não duplica registros já existentes.

---

## 📈 Evolução por Sprint

- **Sprint 1 — Modelagem:** casos de uso, histórias de usuário, diagrama de classes e de
  pacotes (em `docs/`).
- **Sprint 2 — Revisão e primeiro incremento:** diagrama de componentes; CRUD de clientes;
  persistência no MongoDB; estrutura MVC da aplicação.
- **Sprint 3 — Protótipo funcional:** cadastro/consulta de clientes; criação de pedidos
  por clientes; consulta de status; avaliação financeira por agentes; atualização de
  status conforme a avaliação.

As versões dos diagramas acompanham o código no repositório; alterações no modelo são
refletidas nos arquivos de `docs/`.

---

## ✅ Funcionalidades Implementadas e Pendências

**Implementado:**
- Interface web (telas de login/cadastro, painel do cliente e painel do agente).
- Autenticação por sessão com perfis (cliente/agente).
- CRUD de clientes, agentes e automóveis.
- Pedidos de aluguel (criar, consultar, editar, cancelar) pelo cliente dono.
- Avaliação financeira pelo agente, com atualização de status.
- Execução de contrato para pedidos aprovados.
- Contrato de crédito (opcional) por agente do tipo banco.
- Todas as regras de negócio da seção correspondente.

**Pendências conhecidas / fora de escopo:**
- CRUD de clientes/agentes e gestão de contratos têm cobertura parcial na interface web
  (disponíveis de forma completa pela API); o foco das telas são os fluxos principais.
- Controle de disponibilidade/estoque de automóveis por período.
- Transações multi-documento e tratamento avançado de concorrência.

---

## 👤 Autores

Projeto acadêmico — PUC / Desenvolvimento e Integração de Aplicações Web.

---

## 📄 Licença

Projeto acadêmico, distribuído para fins educacionais.
