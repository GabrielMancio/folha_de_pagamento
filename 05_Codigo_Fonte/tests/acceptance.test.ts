import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { criarAplicacao } from '../src/server/app.js';

describe('aceitação dos fluxos acadêmicos principais', () => {
  let db: DatabaseSync;
  let api: ReturnType<typeof criarAplicacao>;
  beforeEach(() => {
    db = new DatabaseSync(':memory:');
    db.exec(readFileSync(resolve(process.cwd(), '../06_Banco_Dados/schema.sql'), 'utf8'));
    api = criarAplicacao(db);
  });
  afterEach(() => db.close());

  it('TA01-TA04: processa as três categorias e totaliza a folha de referência', async () => {
    const exemplos = [
      { matricula: 'TA-P01', nome: 'Assistente administrativo', tipo: 'PADRAO', salarioBase: 2000 },
      { matricula: 'TA-C01', nome: 'Vendedor', tipo: 'COMISSIONADO', salarioBase: 2000, vendas: 10000, percentualComissao: 5 },
      { matricula: 'TA-A01', nome: 'Técnico de assistência', tipo: 'PRODUCAO', salarioBase: 1500, quantidadeProduzida: 100, valorPorUnidade: 3 },
    ];
    for (const exemplo of exemplos) await request(api).post('/api/colaboradores').send(exemplo).expect(201);
    const colaboradorPadrao = await request(api).get('/api/folha/TA-P01').expect(200);
    expect(colaboradorPadrao.body).toMatchObject({ adicional: 0, salarioFinal: 2000 });
    const individual = await request(api).get('/api/folha/TA-C01').expect(200);
    expect(individual.body).toMatchObject({ adicional: 500, salarioFinal: 2500 });
    const tecnico = await request(api).get('/api/folha/TA-A01').expect(200);
    expect(tecnico.body).toMatchObject({ adicional: 300, salarioFinal: 1800 });
    const folha = await request(api).get('/api/folha').expect(200);
    expect(folha.body).toMatchObject({ quantidade: 3, totalGeral: 6300, totaisPorTipo: { PADRAO: 2000, COMISSIONADO: 2500, PRODUCAO: 1800 } });
  });

  it('TA05-TA06: bloqueia entradas inválidas e reflete manutenção na folha', async () => {
    await request(api).post('/api/colaboradores').send({ matricula: 'TA-P01', nome: 'Assistente administrativo', tipo: 'PADRAO', salarioBase: 2000 }).expect(201);
    await request(api).post('/api/colaboradores').send({ matricula: 'TA-P01', nome: 'Duplicada', tipo: 'PADRAO', salarioBase: 1000 }).expect(409);
    await request(api).post('/api/colaboradores').send({ matricula: 'TA-P02', nome: 'Inválida', tipo: 'PADRAO', salarioBase: -1 }).expect(400);
    await request(api).put('/api/colaboradores/TA-P01').send({ matricula: 'TA-P01', nome: 'Assistente administrativo', tipo: 'PADRAO', salarioBase: 2200 }).expect(200);
    await request(api).get('/api/folha').expect(200).expect(({ body }) => expect(body.totalGeral).toBe(2200));
    await request(api).delete('/api/colaboradores/TA-P01').expect(204);
    await request(api).get('/api/folha').expect(200).expect(({ body }) => expect(body).toMatchObject({ quantidade: 0, totalGeral: 0 }));
  });
});
