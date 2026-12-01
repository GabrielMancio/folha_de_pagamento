# Código-fonte

Este é o diretório de trabalho da aplicação. Requisitos: Node.js 22.13 ou superior e npm (a aplicação usa `node:sqlite`).

```bash
npm install
npm run dev
```

Abra `http://localhost:5173`. Comandos adicionais: `npm test`, `npm run test:coverage`, `npm run build`, `npm start`. O servidor usa SQLite embutido no Node.js e cria o banco automaticamente no diretório `data/`.
