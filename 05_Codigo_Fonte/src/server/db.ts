import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const currentDir = dirname(fileURLToPath(import.meta.url));
const schemaPath = resolve(currentDir, '../../../06_Banco_Dados/schema.sql');

export function abrirBanco(caminho = resolve(process.cwd(), 'data/folha-tech.db')): DatabaseSync {
  const db = new DatabaseSync(caminho);
  db.exec(readFileSync(schemaPath, 'utf8'));
  return db;
}
