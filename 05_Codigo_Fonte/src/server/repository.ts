import type { DatabaseSync } from 'node:sqlite';
import type { DadosColaborador, TipoColaborador } from './domain/remuneracao.js';

export class RepositorioColaboradores {
  constructor(private readonly db: DatabaseSync) {}

  listar(): DadosColaborador[] {
    const rows = this.db.prepare('SELECT matricula,nome,tipo,salario_base,vendas,percentual_comissao,quantidade_produzida,valor_por_unidade FROM colaboradores ORDER BY nome COLLATE NOCASE').all() as Record<string, unknown>[];
    return rows.map(this.converter);
  }

  buscar(matricula: string): DadosColaborador | undefined {
    const row = this.db.prepare('SELECT matricula,nome,tipo,salario_base,vendas,percentual_comissao,quantidade_produzida,valor_por_unidade FROM colaboradores WHERE matricula = ?').get(matricula) as Record<string, unknown> | undefined;
    return row ? this.converter(row) : undefined;
  }

  inserir(d: DadosColaborador): void {
    this.db.prepare('INSERT INTO colaboradores(matricula,nome,tipo,salario_base,vendas,percentual_comissao,quantidade_produzida,valor_por_unidade) VALUES(?,?,?,?,?,?,?,?)')
      .run(d.matricula,d.nome,d.tipo,d.salarioBase,d.vendas ?? null,d.percentualComissao ?? null,d.quantidadeProduzida ?? null,d.valorPorUnidade ?? null);
  }

  atualizar(matricula: string, d: DadosColaborador): boolean {
    const result = this.db.prepare('UPDATE colaboradores SET matricula=?,nome=?,tipo=?,salario_base=?,vendas=?,percentual_comissao=?,quantidade_produzida=?,valor_por_unidade=? WHERE matricula=?')
      .run(d.matricula,d.nome,d.tipo,d.salarioBase,d.vendas ?? null,d.percentualComissao ?? null,d.quantidadeProduzida ?? null,d.valorPorUnidade ?? null,matricula);
    return Number(result.changes) > 0;
  }

  excluir(matricula: string): boolean {
    const result = this.db.prepare('DELETE FROM colaboradores WHERE matricula = ?').run(matricula);
    return Number(result.changes) > 0;
  }

  private converter(row: Record<string, unknown>): DadosColaborador {
    return {
      matricula: String(row.matricula), nome: String(row.nome), tipo: row.tipo as TipoColaborador,
      salarioBase: Number(row.salario_base),
      ...(row.vendas === null ? {} : { vendas: Number(row.vendas) }),
      ...(row.percentual_comissao === null ? {} : { percentualComissao: Number(row.percentual_comissao) }),
      ...(row.quantidade_produzida === null ? {} : { quantidadeProduzida: Number(row.quantidade_produzida) }),
      ...(row.valor_por_unidade === null ? {} : { valorPorUnidade: Number(row.valor_por_unidade) }),
    };
  }
}
