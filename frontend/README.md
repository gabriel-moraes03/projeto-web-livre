# Gestão de TCCs: front-end

Front-end em React (Vite) do Sistema de Gestão de TCCs.

## Com Docker (backend e front-end)

Na raiz do repositório: `docker compose up --build`

- Front-end: http://localhost:5173
- API: http://127.0.0.1:8000/api/

Na primeira execução o banco é criado e populado. Para recomeçar com dados novos, pare os containers e apague `projeto-gestao-tccs/db.sqlite3`.

Alterações em `src/` e `public/` aparecem na hora. Ao instalar uma dependência, rode `docker compose up --build` de novo.

## Sem Docker

Requer Node 20.19+ ou 22.12+ e o backend rodando.

1. `npm install`
2. `cp .env.example .env` (opcional, só para mudar a URL da API)
3. `npm run dev`
