import { calcularRemuneracao, type DadosColaborador } from '../domain/remuneracao.js';

export function montarFolha(colaboradores: DadosColaborador[]) {
  const itens = colaboradores.map((colaborador) => ({ ...colaborador, ...calcularRemuneracao(colaborador) }));
  const totalGeral = Math.round(itens.reduce((soma, item) => soma + item.salarioFinal, 0) * 100) / 100;
  const totaisPorTipo: Record<string, number> = {};
  for (const item of itens) totaisPorTipo[item.tipo] = (totaisPorTipo[item.tipo] ?? 0) + item.salarioFinal;
  for (const tipo of Object.keys(totaisPorTipo) as Array<keyof typeof totaisPorTipo>) {
    totaisPorTipo[tipo] = Math.round(totaisPorTipo[tipo] * 100) / 100;
  }
  return { geradaEm: new Date().toISOString(), quantidade: itens.length, totalGeral, totaisPorTipo, itens };
}
