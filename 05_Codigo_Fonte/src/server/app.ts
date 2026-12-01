import express, { type ErrorRequestHandler } from 'express';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { ErroValidacao, validarColaborador, type DadosColaborador } from './domain/remuneracao.js';
import { RepositorioColaboradores } from './repository.js';
import { montarFolha } from './services/folha.js';

export function criarAplicacao(db: DatabaseSync) {
  const app = express();
  const repositorio = new RepositorioColaboradores(db);
  app.use(express.json());
  app.get('/api/health', (_req, res) => res.json({ status: 'ok', sistema: 'Folha Tech - protótipo acadêmico' }));
  app.get('/api/colaboradores', (_req, res) => res.json(repositorio.listar().map((c) => ({ ...c }))));
  app.get('/api/colaboradores/:matricula', (req, res) => {
    const colaborador = repositorio.buscar(req.params.matricula);
    return colaborador ? res.json(colaborador) : res.status(404).json({ erro: 'Colaborador não encontrado.' });
  });
  app.post('/api/colaboradores', (req, res, next) => {
    try {
      const dados = validarColaborador(req.body as DadosColaborador);
      repositorio.inserir(dados);
      return res.status(201).json(dados);
    } catch (erro) { return next(erro); }
  });
  app.put('/api/colaboradores/:matricula', (req, res, next) => {
    try {
      const dados = validarColaborador(req.body as DadosColaborador);
      if (!repositorio.buscar(req.params.matricula)) return res.status(404).json({ erro: 'Colaborador não encontrado.' });
      if (dados.matricula !== req.params.matricula && repositorio.buscar(dados.matricula)) return res.status(409).json({ erro: 'Matrícula já cadastrada.' });
      repositorio.atualizar(req.params.matricula, dados);
      return res.json(dados);
    } catch (erro) { return next(erro); }
  });
  app.delete('/api/colaboradores/:matricula', (req, res) => {
    return repositorio.excluir(req.params.matricula) ? res.status(204).end() : res.status(404).json({ erro: 'Colaborador não encontrado.' });
  });
  app.get('/api/folha', (_req, res, next) => {
    try { return res.json(montarFolha(repositorio.listar())); } catch (erro) { return next(erro); }
  });
  app.get('/api/folha/:matricula', (req, res, next) => {
    try {
      const colaborador = repositorio.buscar(req.params.matricula);
      if (!colaborador) return res.status(404).json({ erro: 'Colaborador não encontrado.' });
      return res.json({ ...colaborador, ...montarFolha([colaborador]).itens[0] });
    } catch (erro) { return next(erro); }
  });
  const distDir = resolve(process.cwd(), 'dist');
  if (existsSync(distDir)) {
    app.use(express.static(distDir));
    app.use((req, res, next) => req.path.startsWith('/api/') ? next() : res.sendFile(resolve(distDir, 'index.html')));
  }
  const errorHandler: ErrorRequestHandler = (erro, _req, res, _next) => {
    if (erro instanceof ErroValidacao) return res.status(erro.status).json({ erro: erro.message });
    if (String(erro?.code) === 'ERR_SQLITE_ERROR' && String(erro?.message).includes('UNIQUE')) return res.status(409).json({ erro: 'Matrícula já cadastrada.' });
    if (erro instanceof SyntaxError) return res.status(400).json({ erro: 'JSON inválido.' });
    return res.status(500).json({ erro: 'Erro interno ao processar a solicitação.' });
  };
  app.use(errorHandler);
  return app;
}
