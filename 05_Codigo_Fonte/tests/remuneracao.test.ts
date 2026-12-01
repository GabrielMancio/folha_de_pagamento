import { describe, expect, it } from 'vitest';
import { calcularRemuneracao, ErroValidacao, registrarCalculadora, validarColaborador, type DadosColaborador } from '../src/server/domain/remuneracao.js';

describe('regras de remuneração', () => {
  it('TU01 calcula salário fixo sem adicional', () => {
    expect(calcularRemuneracao({ matricula: 'P001', nome: 'Ana', tipo: 'PADRAO', salarioBase: 2000 })).toEqual({ adicional: 0, salarioFinal: 2000 });
  });
  it('TU02 calcula comissão em percentual e soma ao salário base', () => {
    expect(calcularRemuneracao({ matricula: 'C001', nome: 'Bia', tipo: 'COMISSIONADO', salarioBase: 2000, vendas: 10000, percentualComissao: 5 })).toEqual({ adicional: 500, salarioFinal: 2500 });
  });
  it('TU03 calcula remuneração por reparos concluídos e inclui a base', () => {
    expect(calcularRemuneracao({ matricula: 'A001', nome: 'Caio', tipo: 'PRODUCAO', salarioBase: 1500, quantidadeProduzida: 100, valorPorUnidade: 3 })).toEqual({ adicional: 300, salarioFinal: 1800 });
  });
  it('TU04 aceita salário base zero', () => {
    expect(calcularRemuneracao({ matricula: 'P002', nome: 'Duda', tipo: 'PADRAO', salarioBase: 0 })).toEqual({ adicional: 0, salarioFinal: 0 });
  });
  it('TU05 / CT014-CT017 mantém salário base quando valores variáveis são zero', () => {
    expect(calcularRemuneracao({ matricula: 'C14', nome: 'Vendas zero', tipo: 'COMISSIONADO', salarioBase: 2000, vendas: 0, percentualComissao: 5 })).toEqual({ adicional: 0, salarioFinal: 2000 });
    expect(calcularRemuneracao({ matricula: 'C15', nome: 'Comissão zero', tipo: 'COMISSIONADO', salarioBase: 2000, vendas: 10000, percentualComissao: 0 })).toEqual({ adicional: 0, salarioFinal: 2000 });
    expect(calcularRemuneracao({ matricula: 'A16', nome: 'Reparos zero', tipo: 'PRODUCAO', salarioBase: 1500, quantidadeProduzida: 0, valorPorUnidade: 3 })).toEqual({ adicional: 0, salarioFinal: 1500 });
    expect(calcularRemuneracao({ matricula: 'A17', nome: 'Valor zero', tipo: 'PRODUCAO', salarioBase: 1500, quantidadeProduzida: 100, valorPorUnidade: 0 })).toEqual({ adicional: 0, salarioFinal: 1500 });
  });
  it('TU06 / CT018 aceita salário base zero nas três categorias', () => {
    expect(calcularRemuneracao({ matricula: 'P18', nome: 'Padrão zero', tipo: 'PADRAO', salarioBase: 0 })).toMatchObject({ salarioFinal: 0 });
    expect(calcularRemuneracao({ matricula: 'C18', nome: 'Comissão zero base', tipo: 'COMISSIONADO', salarioBase: 0, vendas: 100, percentualComissao: 5 })).toMatchObject({ adicional: 5, salarioFinal: 5 });
    expect(calcularRemuneracao({ matricula: 'A18', nome: 'Produção zero base', tipo: 'PRODUCAO', salarioBase: 0, quantidadeProduzida: 2, valorPorUnidade: 3 })).toMatchObject({ adicional: 6, salarioFinal: 6 });
  });
  it('TU07 arredonda adicionais fracionários a duas casas', () => {
    expect(calcularRemuneracao({ matricula: 'C002', nome: 'Eva', tipo: 'COMISSIONADO', salarioBase: 1000.1, vendas: 123.45, percentualComissao: 20 })).toEqual({ adicional: 24.69, salarioFinal: 1024.79 });
    expect(calcularRemuneracao({ matricula: 'A002', nome: 'Fê', tipo: 'PRODUCAO', salarioBase: 1000.1, quantidadeProduzida: 3, valorPorUnidade: 1.25 })).toEqual({ adicional: 3.75, salarioFinal: 1003.85 });
  });
  it.each([
    ['TU08', { matricula: '', nome: 'Ana', tipo: 'PADRAO', salarioBase: 1 }, 'Matrícula'],
    ['TU09', { matricula: 'P1', nome: '', tipo: 'PADRAO', salarioBase: 1 }, 'Nome'],
    ['TU10', { matricula: 'P1', nome: 'Ana', tipo: 'PADRAO', salarioBase: -0.01 }, 'Salário base'],
    ['TU11', { matricula: 'C1', nome: 'Bia', tipo: 'COMISSIONADO', salarioBase: 1, vendas: '', percentualComissao: 5 }, 'Valor das vendas'],
    ['TU12', { matricula: 'C1', nome: 'Bia', tipo: 'COMISSIONADO', salarioBase: 1, vendas: 2, percentualComissao: -1 }, 'Percentual de comissão'],
    ['TU13', { matricula: 'C2', nome: 'Bia', tipo: 'COMISSIONADO', salarioBase: 1, vendas: -1, percentualComissao: 5 }, 'Valor das vendas'],
    ['TU14', { matricula: 'A1', nome: 'Caio', tipo: 'PRODUCAO', salarioBase: 1, quantidadeProduzida: -1, valorPorUnidade: 2 }, 'Reparos concluídos'],
    ['TU15', { matricula: 'A2', nome: 'Caio', tipo: 'PRODUCAO', salarioBase: 1, quantidadeProduzida: 1, valorPorUnidade: -1 }, 'Valor por reparo'],
  ] as Array<[string, DadosColaborador, string]>)('%s rejeita dados inválidos', (_id, dados, campo) => {
    expect(() => validarColaborador(dados)).toThrow(new RegExp(campo));
  });
  it('TU16 normaliza espaços de matrícula e nome', () => {
    expect(validarColaborador({ matricula: '  P9 ', nome: ' Ana ', tipo: 'PADRAO', salarioBase: 0 })).toMatchObject({ matricula: 'P9', nome: 'Ana' });
  });
  it('TU17 rejeita entrada não numérica como erro de validação', () => {
    expect(() => calcularRemuneracao({ matricula: 'P3', nome: 'A', tipo: 'PADRAO', salarioBase: 'x' as unknown as number })).toThrow(ErroValidacao);
  });
  it('TU18 / CT030 aceita novo tipo sem alterar as fórmulas existentes', () => {
    const remover = registrarCalculadora('BONUS_TESTE', { validar: () => undefined, calcularAdicional: () => 250 });
    try {
      expect(calcularRemuneracao({ matricula: 'T1', nome: 'Teste', tipo: 'BONUS_TESTE', salarioBase: 1000 })).toEqual({ adicional: 250, salarioFinal: 1250 });
      expect(calcularRemuneracao({ matricula: 'P1', nome: 'Padrão', tipo: 'PADRAO', salarioBase: 1000 })).toEqual({ adicional: 0, salarioFinal: 1000 });
    } finally { remover(); }
  });
});
