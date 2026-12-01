PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS colaboradores (
  matricula TEXT PRIMARY KEY NOT NULL,
  nome TEXT NOT NULL CHECK(length(trim(nome)) > 0),
  tipo TEXT NOT NULL CHECK(tipo IN ('PADRAO', 'COMISSIONADO', 'PRODUCAO')),
  salario_base REAL NOT NULL CHECK(salario_base >= 0),
  vendas REAL CHECK(vendas IS NULL OR vendas >= 0),
  percentual_comissao REAL CHECK(percentual_comissao IS NULL OR percentual_comissao >= 0),
  quantidade_produzida INTEGER CHECK(quantidade_produzida IS NULL OR quantidade_produzida >= 0),
  valor_por_unidade REAL CHECK(valor_por_unidade IS NULL OR valor_por_unidade >= 0),
  criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_colaboradores_nome ON colaboradores(nome COLLATE NOCASE);
