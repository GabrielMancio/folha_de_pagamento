/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/client/ui/App.js';

describe('interface web', () => {
  let salvo = false;
  const colaborador = { matricula: 'TG-001', nome: 'Ada Fictícia', tipo: 'PADRAO' as const, salarioBase: 2000, adicional: 0, salarioFinal: 2000 };
  beforeEach(() => {
    salvo = false;
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url === '/api/colaboradores' && init?.method === 'POST') { salvo = true; return { ok: true, status: 201, json: async () => colaborador }; }
      if (url === '/api/colaboradores') return { ok: true, status: 200, json: async () => salvo ? [colaborador] : [] };
      if (url === '/api/folha') return { ok: true, status: 200, json: async () => ({ quantidade: salvo ? 1 : 0, totalGeral: salvo ? 2000 : 0, totaisPorTipo: salvo ? { PADRAO: 2000 } : {}, itens: salvo ? [colaborador] : [] }) };
      return { ok: true, status: 200, json: async () => ({}) };
    }));
  });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

  it('CT029 apresenta o formulário, salva um cadastro e mostra a mensagem de sucesso', async () => {
    render(<App />);
    expect(await screen.findByText('Nenhum colaborador cadastrado')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '+ Novo colaborador' }));
    fireEvent.change(screen.getByLabelText('Matrícula'), { target: { value: 'TG-001' } });
    fireEvent.change(screen.getByLabelText('Nome completo'), { target: { value: 'Ada Fictícia' } });
    fireEvent.change(screen.getByLabelText('Salário base (R$)'), { target: { value: '2000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Adicionar colaborador' }));
    expect(await screen.findByText('Colaborador cadastrado.')).toBeTruthy();
    await waitFor(() => expect(screen.getByText('Ada Fictícia')).toBeTruthy());
    expect(fetch).toHaveBeenCalledWith('/api/colaboradores', expect.objectContaining({ method: 'POST' }));
  });
});
