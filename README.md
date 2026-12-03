# Gestão de TCCs - Front-end

Front-end em React para o Sistema de Gestão de TCCs, com listagem, busca, cadastro e acompanhamento de trabalhos de conclusão de curso, além de um dashboard de estatísticas.

Trabalho prático da disciplina GAC116 - Programação Web da Universidade Federal de Lavras (UFLA).

## Integrantes

* Gabriel Moraes de Oliveira
* Arthur Catarino Oliveira
* Luiz Felipe de Souza Marques

## Tecnologias Utilizadas

* React 19 com Vite 8
* React Router 7 (navegação entre páginas)
* Material UI 9 e Material Icons (componentes e tema da interface), com Emotion e fonte Roboto
* Axios (comunicação com a API)
* Recharts (gráficos do dashboard)
* Oxlint (análise estática do código)
* Docker e Docker Compose

## Organização do Front-end

```text
frontend/
├── Dockerfile
├── index.html
├── package.json
├── vite.config.js
├── .env.example          # URL da API (VITE_API_URL)
├── public/
└── src/
    ├── main.jsx          # ponto de entrada e fontes
    ├── App.jsx           # tema, notificações e rotas
    ├── components/       # componentes reutilizáveis (layout, tabela, estados de carregando/erro/vazio, diálogos, status)
    ├── constants/        # opções aceitas pela API (status, tipo, idioma e semestre do TCC)
    ├── hooks/            # useLookups (mapas ID → nome) e useNotify (notificações)
    ├── pages/            # uma pasta por tela
    │   ├── tccs/         # listagem, detalhe e formulário de cadastro/edição
    │   ├── alunos/
    │   ├── professores/
    │   ├── cursos/
    │   ├── departamentos/
    │   ├── unidades-academicas/
    │   └── dashboard/
    ├── services/         # instância do Axios configurada com a URL da API
    └── theme/            # tema do Material UI e cores dos status
```

## Execução com Docker

Antes de começar, abra o Docker. Na raiz do repositório:

```bash
docker compose up --build
```

O comando sobe dois containers: o back-end e o front-end. Na primeira execução, o banco é criado e populado automaticamente.

Acesse no navegador:

* Front-end: [http://localhost:5173](http://localhost:5173)
* API: [http://127.0.0.1:8000/api/](http://127.0.0.1:8000/api/)

Alterações em `frontend/src` e `frontend/public` aparecem na hora, sem reiniciar. Ao instalar uma nova dependência, rode `docker compose up --build` de novo.

Para encerrar, pressione `Ctrl+C` e remova os containers:

```bash
docker compose down
```

Para recomeçar com dados novos, pare os containers e apague o arquivo `projeto-gestao-tccs/db.sqlite3`.

## Estrutura do projeto

```text
projeto-web-livre/
├── README.md
├── docker-compose.yml
├── frontend/              # aplicação React
└── projeto-gestao-tccs/   # API disponibilizada
```
