# Requisições para testar a API no Insomnia

- **Base URL padrão:** `http://localhost:3000` (definida em `src/main.ts`, usa `process.env.PORT ?? 3000`)
- **Swagger UI:** `http://localhost:3000/api`
- **Importação rápida no Insomnia:** use o arquivo `insomnia-collection.json` (`Import` → `From File`).

---

## Valores de `StatusTarefa`

- `PENDENTE` (padrão na criação)
- `EM_ANDAMENTO`
- `CONCLUIDA`

---

## 1. App

### Health check (`GET /`)

- **Método:** `GET`
- **URL:** `http://localhost:3000/`
- **Resposta esperada:** `200 OK`

---

## 2. Tarefas

### Listar todas as tarefas (`GET /tarefas`)

- **Método:** `GET`
- **URL:** `http://localhost:3000/tarefas`
- **Query Params (opcional):**
  - `status`: `PENDENTE` | `EM_ANDAMENTO` | `CONCLUIDA`
  - Exemplo com filtro: `http://localhost:3000/tarefas?status=PENDENTE`
- **Resposta esperada:** `200 OK` (lista de tarefas)

### Buscar tarefa por ID (`GET /tarefas/:id`)

- **Método:** `GET`
- **URL:** `http://localhost:3000/tarefas/1`
- **Path Params:**
  - `id`: número inteiro da tarefa
- **Resposta esperada:** `200 OK`

### Criar tarefa (`POST /tarefas`)

- **Método:** `POST`
- **URL:** `http://localhost:3000/tarefas`
- **Headers:**
  - `Content-Type: application/json`
- **Body (JSON):**

```json
{
  "titulo": "Estudar NestJS com Prisma",
  "descricao": "Configurar Prisma 8 com SQLite"
}
```

> `titulo` é obrigatório; `descricao` é opcional. O campo `status` inicia como `PENDENTE` no banco.

- **Resposta esperada:** `201 Created`

### Atualizar tarefa (`PATCH /tarefas/:id`)

- **Método:** `PATCH`
- **URL:** `http://localhost:3000/tarefas/1`
- **Path Params:**
  - `id`: número inteiro da tarefa
- **Headers:**
  - `Content-Type: application/json`
- **Body (JSON — todos os campos são opcionais):**

```json
{
  "titulo": "Estudar NestJS com Prisma 8",
  "descricao": "Testando atualização parcial",
  "status": "EM_ANDAMENTO"
}
```

- **Resposta esperada:** `200 OK`

### Remover tarefa (`DELETE /tarefas/:id`)

- **Método:** `DELETE`
- **URL:** `http://localhost:3000/tarefas/1`
- **Path Params:**
  - `id`: número inteiro da tarefa
- **Resposta esperada:** `204 No Content`
