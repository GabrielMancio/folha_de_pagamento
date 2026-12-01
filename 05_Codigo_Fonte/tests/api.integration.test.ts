import { readFileSync } from 'node:fs';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { criarAplicacao } from '../src/server/app.js';
import { abrirBanco } from '../src/server/db.js';

describe('API e integração com SQLite em memória', () => {
  let db: DatabaseSync;
  let api: ReturnType<typeof criarAplicacao>;
  beforeEach(() => {
    db = new DatabaseSync(':memory:');
    db.exec(readFileSync(resolve(process.cwd(), '../06_Banco_Dados/schema.sql'), 'utf8'));
    api = criarAplicacao(db);
  });
  afterEach(() => db.close());

  it('IT01 confirma saúde do serviço', async () => {
    const response = await request(api).get('/api/health').expect(200);
    expect(response.body.status).toBe('ok');
  });
  it('IT02 / CT020 cadastra, lista e consulta colaboradores persistidos', async () => {
    await request(api).post('/api/colaboradores').send({ matricula: 'P001', nome: 'Ana', tipo: 'PADRAO', salarioBase: 2000 }).expect(201);
    await request(api).post('/api/colaboradores').send({ matricula: 'C001', nome: 'Bia', tipo: 'COMISSIONADO', salarioBase: 2000, vendas: 10000, percentualComissao: 5 }).expect(201);
    await request(api).post('/api/colaboradores').send({ matricula: 'A001', nome: 'Caio', tipo: 'PRODUCAO', salarioBase: 1500, quantidadeProduzida: 100, valorPorUnidade: 3 }).expect(201);
    await request(api).get('/api/colaboradores').expect(200).expect(({ body }) => expect(body).toHaveLength(3));
    await request(api).get('/api/colaboradores/P001').expect(200).expect(({ body }) => expect(body.nome).toBe('Ana'));
    await request(api).get('/api/colaboradores/AUSENTE').expect(404);
  });
  it('IT03 / CT026 rejeita matrícula duplicada e dados inválidos', async () => {
    const dados = { matricula: 'P001', nome: 'Ana', tipo: 'PADRAO', salarioBase: 2000 };
    await request(api).post('/api/colaboradores').send(dados).expect(201);
    await request(api).post('/api/colaboradores').send({ ...dados, nome: 'Outra pessoa' }).expect(409);
    await request(api).post('/api/colaboradores').send({ ...dados, matricula: 'P002', salarioBase: -1 }).expect(400);
    await request(api).post('/api/colaboradores').send({ ...dados, matricula: 'P003', nome: '' }).expect(400);
    await request(api).post('/api/colaboradores').send({ ...dados, matricula: 'C004', tipo: 'COMISSIONADO', vendas: 'abc', percentualComissao: 5 }).expect(400);
  });
  it('IT04 / CT021-CT023 gera folha detalhada, total e subtotais corretos', async () => {
    await request(api).post('/api/colaboradores').send({ matricula: 'P001', nome: 'Ana', tipo: 'PADRAO', salarioBase: 2000 }).expect(201);
    await request(api).post('/api/colaboradores').send({ matricula: 'C001', nome: 'Bia', tipo: 'COMISSIONADO', salarioBase: 2000, vendas: 10000, percentualComissao: 5 }).expect(201);
    await request(api).post('/api/colaboradores').send({ matricula: 'A001', nome: 'Caio', tipo: 'PRODUCAO', salarioBase: 1500, quantidadeProduzida: 100, valorPorUnidade: 3 }).expect(201);
    const folha = await request(api).get('/api/folha').expect(200);
    expect(folha.body).toMatchObject({ quantidade: 3, totalGeral: 6300, totaisPorTipo: { PADRAO: 2000, COMISSIONADO: 2500, PRODUCAO: 1800 } });
    const individual = await request(api).get('/api/folha/C001').expect(200);
    expect(individual.body).toMatchObject({ adicional: 500, salarioFinal: 2500 });
  });
  it('IT05 / CT027-CT028 atualiza, exclui e recalcula a folha após manutenção', async () => {
    await request(api).post('/api/colaboradores').send({ matricula: 'P001', nome: 'Ana', tipo: 'PADRAO', salarioBase: 2000 }).expect(201);
    await request(api).put('/api/colaboradores/P001').send({ matricula: 'P001', nome: 'Ana Silva', tipo: 'PADRAO', salarioBase: 2200 }).expect(200);
    await request(api).get('/api/folha').expect(200).expect(({ body }) => expect(body.totalGeral).toBe(2200));
    await request(api).delete('/api/colaboradores/P001').expect(204);
    await request(api).delete('/api/colaboradores/P001').expect(404);
    await request(api).get('/api/folha').expect(200).expect(({ body }) => expect(body).toMatchObject({ quantidade: 0, totalGeral: 0 }));
  });
  it('IT07 / CT026 rejeita mudança para matrícula que já pertence a outra pessoa', async () => {
    await request(api).post('/api/colaboradores').send({ matricula: 'P001', nome: 'Ana', tipo: 'PADRAO', salarioBase: 2000 }).expect(201);
    await request(api).post('/api/colaboradores').send({ matricula: 'P002', nome: 'Bia', tipo: 'PADRAO', salarioBase: 1800 }).expect(201);
    await request(api).put('/api/colaboradores/P002').send({ matricula: 'P001', nome: 'Bia', tipo: 'PADRAO', salarioBase: 1800 }).expect(409);
    await request(api).get('/api/colaboradores/P002').expect(200).expect(({ body }) => expect(body.nome).toBe('Bia'));
  });
  it('IT08 / CT024 calcula quantidade e totais por categoria no resumo ampliado', async () => {
    const registros = [
      { matricula: 'P1', nome: 'Padrão 1', tipo: 'PADRAO', salarioBase: 2000 },
      { matricula: 'P2', nome: 'Padrão 2', tipo: 'PADRAO', salarioBase: 1000 },
      { matricula: 'C1', nome: 'Comercial', tipo: 'COMISSIONADO', salarioBase: 2000, vendas: 10000, percentualComissao: 5 },
      { matricula: 'A1', nome: 'Técnico de assistência', tipo: 'PRODUCAO', salarioBase: 1500, quantidadeProduzida: 100, valorPorUnidade: 3 },
    ];
    for (const registro of registros) await request(api).post('/api/colaboradores').send(registro).expect(201);
    await request(api).get('/api/folha').expect(200).expect(({ body }) => expect(body).toMatchObject({ quantidade: 4, totalGeral: 7300, totaisPorTipo: { PADRAO: 3000, COMISSIONADO: 2500, PRODUCAO: 1800 } }));
  });
  it('IT06 / CT025 preserva os registros após fechar e reabrir o banco SQLite em arquivo', async () => {
    const pasta = mkdtempSync(join(tmpdir(), 'folha-tech-'));
    const caminho = join(pasta, 'teste.db');
    try {
      let arquivo = abrirBanco(caminho);
      let appArquivo = criarAplicacao(arquivo);
      await request(appArquivo).post('/api/colaboradores').send({ matricula: 'A001', nome: 'Caio', tipo: 'PRODUCAO', salarioBase: 1500, quantidadeProduzida: 10, valorPorUnidade: 3 }).expect(201);
      arquivo.close();
      arquivo = abrirBanco(caminho);
      appArquivo = criarAplicacao(arquivo);
      await request(appArquivo).get('/api/colaboradores').expect(200).expect(({ body }) => expect(body).toHaveLength(1));
      arquivo.close();
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  });
});
