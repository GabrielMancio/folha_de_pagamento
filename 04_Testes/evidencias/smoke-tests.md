# Smoke tests de execução

Data: 30/11/2026.

## Modo de desenvolvimento

- `npm run dev`: aprovado; frontend respondeu em `http://127.0.0.1:5173/` e API em `http://127.0.0.1:3001/api/health`.
- Resposta da API: `{"status":"ok","sistema":"Folha Tech - protótipo acadêmico"}`.

## Modo de produção local

- `npm run build`: aprovado; Vite gerou `dist/index.html` e os assets JS/CSS.
- `npm start`: aprovado; frontend servido no mesmo processo da API.
- `GET /`: HTML contém o título Folha Tech.
- `GET /api/health`: status `ok`.
- `GET /api/folha`: resposta válida com folha vazia e totais zerados no banco de smoke test.

Os bancos usados para smoke test foram temporários e não contêm dados de demonstração ou pessoais.
