# Manual técnico

## Arquitetura

Aplicação web em camadas: interface React + TypeScript + Vite; API REST em Express; regras de remuneração e consolidação separadas; persistência SQLite pelo módulo `node:sqlite` do Node.js.

## Modelo de dados

A tabela `colaboradores` armazena matrícula única, nome, tipo, salário base e parâmetros opcionais de comissão ou produção. Restrições SQL reforçam tipo permitido e valores não negativos. O script de criação é `06_Banco_Dados/schema.sql`.

## Estrutura de código

- `src/client/ui`: formulários, relatórios e estilos.
- `src/server/domain/remuneracao.ts`: validação e cálculos por categoria.
- `src/server/services/folha.ts`: folha individual e consolidação.
- `src/server/repository.ts`: operações parametrizadas no SQLite.
- `src/server/app.ts`: rotas REST e tratamento de erros.
- `tests`: testes unitários e de integração.

## API

`GET /api/health`; `GET /api/colaboradores`; `GET /api/colaboradores/:matricula`; `POST /api/colaboradores`; `PUT /api/colaboradores/:matricula`; `DELETE /api/colaboradores/:matricula`; `GET /api/folha`; `GET /api/folha/:matricula`.

## Build, execução e manutenção

Na pasta `05_Codigo_Fonte`, use `npm install`, `npm run dev`, `npm run build`, `npm test` e `npm run test:coverage`. A variável `DB_PATH` permite selecionar outro caminho para o arquivo SQLite; `PORT` altera a porta da API. Atualizações de esquema devem ser versionadas em scripts SQL e acompanhadas de testes de migração.
