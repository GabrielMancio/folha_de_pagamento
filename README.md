# Folha Tech — Sistema acadêmico de folha de pagamento

Sistema acadêmico de folha de pagamento contextualizado para uma loja fictícia de eletrônicos com assistência técnica. Os nomes e valores usados na demonstração são fictícios.

## Entrega

A estrutura segue as pastas 01 a 11 previstas no enunciado. O código está em `05_Codigo_Fonte`; instalação e operação estão descritas em `08_Manuais/Manual_do_Usuario.md`.

## Escopo implementado

- Cadastro, consulta, alteração e exclusão de colaboradores.
- Salário fixo, comissão sobre vendas e remuneração por reparo concluído.
- Consulta individual, folha consolidada e resumo por categoria.
- Validação de dados, matrícula única e persistência local em SQLite.
- API REST e interface web responsiva.

## Regras de remuneração

O modelo preserva as três categorias e fórmulas aprovadas na A1. A remuneração por produção é contextualizada como pagamento por reparo concluído: cada serviço concluído equivale a uma unidade produzida e recebe o valor unitário cadastrado. O detalhamento está em `01_Requisitos/Contextualizacao_A3.md`.

Encargos, tributos e regras trabalhistas reais estão fora do escopo acadêmico.
