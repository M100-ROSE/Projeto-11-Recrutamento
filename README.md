# Plataforma de Recrutamento - Projeto 11

API REST em **Express** + **MongoDB (Mongoose)** para gerenciar vagas, candidatos, candidaturas e estoque, com autenticação JWT. O frontend React permite login, dashboard e CRUD de vagas.

Não há cálculo de compatibilidade/match entre candidato e vaga, entrevistas, e-mails automáticos nem upload de currículo nesta versão.

## Tecnologias

- **Frontend:** React 18, React Router, Axios, CSS próprio
- **Backend:** Node.js 18+, Express, Helmet, CORS, Mongoose
- **Banco:** MongoDB
- **Autenticação:** JWT (`jsonwebtoken`) e hash com `bcryptjs`
- **Testes:** Jest (estruturais e de integração com MongoDB)

## Estrutura

```
backend/
  server.js                 # app Express, rotas e conexão MongoDB
  src/
    controllers/
    middleware/auth.js
    models/
    routes/
    utils/
  tests/
    recrutamento.test.js
    api.test.js
frontend/
  src/
    config.js
    pages/
    services/
  public/
```

## Configuração

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm start        # ou npm run dev
```

Variáveis de ambiente:

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `JWT_SECRET` | Sim | Segredo para assinar/validar tokens JWT. O servidor não inicia sem ela. |
| `MONGO_URI` | Recomendada | URI do MongoDB. Padrão: `mongodb://localhost:27017/recrutamento_db`. |
| `PORT` | Não | Porta HTTP do backend. Padrão: `5000`. |

O backend precisa de um MongoDB acessível. Exemplo com Docker:

```bash
docker run -d --name recrutamento-mongo -p 27017:27017 mongo:7
```

### Frontend

```bash
cd frontend
npm install
npm start        # http://localhost:3000
```

O frontend usa `REACT_APP_API_URL` (padrão `http://localhost:5000`). A tela de login autentica em `/api/auth/login`; o usuário pode ser criado via `POST /api/auth/register`. A rota `/vagas` lista, cria, edita e remove vagas usando `/api/vagas`.

## API

Exceto `/api/health` e `/api/auth/*`, todas as rotas exigem `Authorization: Bearer <token>` e retornam `401` com `{ "error": "..." }` quando o token falta ou é inválido.

### Autenticação

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/health` | Verifica se o servidor está online. |
| `POST` | `/api/auth/register` | Cria usuário (`name`, `email`, `password`, `role` opcional: `admin`, `gerente`, `funcionario`, `cliente`). Retorna `201` com token e usuário sem senha. |
| `POST` | `/api/auth/login` | Autentica com `email` e `password`. Retorna `200` com token JWT (validade de 1h) e usuário. |

### Vagas (`Job`)

Campos: `title` e `description` obrigatórios; `company`, `location`, `type` (`CLT`, `PJ`, `Estágio`; padrão `CLT`), `salary` (não negativo), `requirements` e `benefits` (listas de strings), `status` (`aberta`, `fechada`, `cancelada`; padrão `aberta`).

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/vagas` | Lista vagas; aceita `?status=`. |
| `GET` | `/api/vagas/{id}` | Busca vaga por ID. |
| `POST` | `/api/vagas` | Cria vaga. |
| `PUT` | `/api/vagas/{id}` | Atualiza vaga. |
| `DELETE` | `/api/vagas/{id}` | Remove vaga. |

### Candidatos (`Candidate`)

Campos: `name` e `email` (único) obrigatórios; `phone`, `skills` (lista), `experience` (não negativo), `cv` (texto/URL), `status` (`ativo`, `inativo`; padrão `ativo`).

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/candidatos` | Lista candidatos; aceita `?status=`. |
| `GET` | `/api/candidatos/{id}` | Busca candidato por ID. |
| `POST` | `/api/candidatos` | Cria candidato. |
| `PUT` | `/api/candidatos/{id}` | Atualiza candidato. |
| `DELETE` | `/api/candidatos/{id}` | Remove candidato. |

### Candidaturas (`Application`)

Campos: `job` e `candidate` (ObjectIds obrigatórios, devem existir), `message`, `status` (`pendente`, `aceita`, `recusada`, `encerrada`; padrão `pendente`), `appliedAt`. A API impede candidatura duplicada para a mesma vaga/candidato enquanto o status for `pendente` ou `aceita`.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/candidaturas` | Lista candidaturas com vaga/candidato populados; aceita `?job=` e `?candidate=`. |
| `GET` | `/api/candidaturas/{id}` | Busca candidatura por ID. |
| `POST` | `/api/candidaturas` | Cria candidatura (`job`, `candidate`, `message` opcional). |
| `PUT` | `/api/candidaturas/{id}` | Atualiza `status` e/ou `message`. |
| `DELETE` | `/api/candidaturas/{id}` | Remove candidatura. |

### Estoque (`Inventory`)

Campos: `name` e `sku` (obrigatórios; `sku` único), `quantity` (padrão `0`), `minQuantity` (padrão `5`), `maxQuantity` (padrão `100`), `unit` (padrão `un`), `category` (`eletronico`, `moveis`, `alimentos`, `vestuario`, `oficina`, `outros`; padrão `outros`), `price`, `supplier`, `status` (`ativo`, `inativo`, `esgotado`; padrão `ativo`).

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/estoque` | Lista itens; aceita `?category=` e `?lowStock=true`. |
| `GET` | `/api/estoque/{id}` | Busca item por ID. |
| `POST` | `/api/estoque` | Cria item. |
| `PUT` | `/api/estoque/{id}` | Atualiza item. |
| `DELETE` | `/api/estoque/{id}` | Remove item. |
| `PUT` | `/api/estoque/{id}/stock` | Define a quantidade (`{ "quantity": 10 }`, número não negativo). |

## Testes

```bash
cd backend
npm test
```

- Sem `MONGO_URI`, executam os 6 testes estruturais (models/controllers/rotas Express e exportação do servidor).
- Com `MONGO_URI`, executam também os 5 testes de integração contra MongoDB (health/autenticação, CRUD de vagas, candidatos, candidaturas e estoque).

Exemplo:

```bash
MONGO_URI=mongodb://127.0.0.1:27017/recrutamento_test npm test
```

No PowerShell:

```powershell
$env:MONGO_URI="mongodb://127.0.0.1:27017/recrutamento_test"; npm test
```

Build do frontend:

```bash
cd frontend
npm run build
```

## Limitações conhecidas

- Não há cálculo de match/compatibilidade, agendamento de entrevistas, notificações por e-mail nem upload real de currículo (o campo `cv` é texto/URL).
- O frontend cobre login, dashboard e CRUD de vagas; candidatos, candidaturas e estoque são acessíveis apenas pela API.
- Não há tela de cadastro de usuário no frontend (use `POST /api/auth/register`).
- O `role` do usuário é armazenado no token, mas não há autorização por perfil nas rotas (qualquer usuário autenticado pode gerenciar os cadastros).
- Excluir uma vaga ou candidato não remove em cascata as candidaturas vinculadas.
