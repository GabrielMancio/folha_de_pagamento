import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { abrirBanco } from './db.js';
import { criarAplicacao } from './app.js';

const dbPath = resolve(process.env.DB_PATH ?? 'data/folha-tech.db');
mkdirSync(dirname(dbPath), { recursive: true });
const db = abrirBanco(dbPath);
const app = criarAplicacao(db);
const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => console.log(`API disponível em http://localhost:${port}`));
