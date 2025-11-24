## Conttare Contabilidade — Guia de Execução

Este diretório contém o frontend (React + Vite + Tailwind) e o backend (Node.js + Express + PostgreSQL).

### Pré‑requisitos
- Node.js 18+ e npm
- PostgreSQL 13+ (local ou serviço gerenciado)
- macOS, Linux ou Windows

### Estrutura
```
Codigo/
  frontend/   # Aplicação React (Vite)
  backend/    # API Express + PostgreSQL
```

---

## 1) Backend (API)

1. Entre na pasta do backend e instale as dependências:
```bash
cd Codigo/backend
npm install
```

2. Configure o banco de dados PostgreSQL:
- Edite `backend/config/database.js` com host, porta, database, user e password do seu ambiente.
- Opcional: crie um arquivo `.env` na pasta `backend` para sobrepor variáveis (ex.: `PORT=5176`). O `server.js` já lê `.env` via `dotenv`.

3. (Opcional, mas recomendado) Crie as tabelas usando os scripts disponíveis:
```bash
# Ainda em Codigo/backend
node scripts/setupAuthTables.js
node scripts/setupClientsTable.js
node scripts/setupEmployeesTable.js
node scripts/setupServiceExecutionsTable.js
# Há também scripts SQL em backend/scripts/*.sql caso prefira executar direto no PostgreSQL
```

4. Inicie a API:
```bash
npm start
# A API ficará em http://localhost:5176 (ou na porta definida em PORT)
```

---

## 2) Frontend (Web)

1. Em outro terminal, entre na pasta do frontend e instale as dependências:
```bash
cd Codigo/frontend
npm install
```

2. Rode o ambiente de desenvolvimento:
```bash
npm run dev
# Vite iniciará em http://localhost:5175
```

O frontend já está preparado para funcionar com a API local. O `vite.config.ts` faz proxy de `/api` para `http://localhost:5176`.

---

## 3) Rotas úteis
- Frontend (Vite): `http://localhost:5175`
  - Login: `/login`
  - Dashboard: `/dashboard`
  - Clientes: `/manage-clients`
  - Funcionários: `/manage-employees`
  - Serviços: `/manage-services`
  - Relatórios: `/reports`
  - Calculadoras: `/calculators`
  - Chatbot: `/chatbot`
  - Agenda Tributária: `/tax-calendar`

- Backend (Express): `http://localhost:5176`
  - Saúde: `GET /api/health`
  - Autenticação: `POST /api/auth/*`
  - Clientes: `GET/POST /api/clients/*` (requer token)
  - Funcionários: `GET/POST /api/employees/*` (requer token)
  - Serviços: `GET/POST /api/services/*` (requer token)
  - Dashboard: `GET /api/dashboard/*` (requer token)
  - Relatórios: `GET /api/reports/*` (requer token)
  - Notícias: `GET /api/news/*` (requer token)

Observação: As rotas protegidas usam JWT; após login (`/api/auth/login`) o token é salvo em `localStorage` como `auth_token`.

---

## 4) Problemas comuns
- "npm i" na pasta `Codigo/` falha: execute os comandos dentro de `Codigo/frontend` e `Codigo/backend` separadamente.
- Erros de conexão no PostgreSQL: verifique credenciais em `backend/config/database.js` e se o banco está acessível.
- Porta ocupada: defina `PORT=xxxx` ao iniciar o backend ou troque a porta do Vite em `frontend` (padrão 5175).
- CORS no backend: já está habilitado com `cors()`. Ao usar outro domínio, mantenha o proxy do Vite ou configure CORS.

---

## 5) Build de produção (frontend)
```bash
cd Codigo/frontend
npm run build
# saída em Codigo/frontend/dist
```

---

## 6) Scripts úteis (backend)
```bash
cd Codigo/backend
npm start                                  # inicia a API
node scripts/verifyTables.js               # verifica existência das tabelas
node scripts/setupAuthTables.js            # cria tabelas de autenticação
node scripts/setupClientsTable.js          # cria tabela de clientes
node scripts/setupEmployeesTable.js        # cria tabela de funcionários
node scripts/setupServiceExecutionsTable.js# cria tabela de execuções de serviços
```

---

## 7) Variáveis de ambiente
Crie `Codigo/backend/.env` (exemplo):
```
PORT=5176
JWT_SECRET=uma_chave_segura
```

## 8) Suporte
Para ajustar URLs, portas ou credenciais, veja `backend/server.js` (porta/API), `backend/config/database.js` (PostgreSQL) e `frontend/vite.config.ts` (proxy `/api`).


