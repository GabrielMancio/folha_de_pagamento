# Relatório final de qualidade

**Projeto:** Folha Tech — versão acadêmica 1.0.0  
**Data:** 01/12/2026

## Situação dos requisitos

| Requisito | Situação | Evidência |
|---|---|---|
| RF001-RF004: cadastro e categorias | Implementado e verificado | Testes unitários, integração e aceitação |
| RF005: consulta | Implementado e verificado | Teste de listagem por API |
| RF006: cálculo automático | Implementado e verificado | Casos unitários das fórmulas, zero, frações e extensão |
| RF007-RF008: folha e resumo | Implementado e verificado | Testes de aceitação, totais gerais e por categoria |
| RF009: manutenção de cadastro | Implementado e verificado | Atualização, exclusão e matrícula única |
| RN001-RN008: regras de negócio | Implementadas e verificadas | Unicidade, obrigatoriedade, não negatividade e cálculo automático |
| RNF001: interface | Implementado; smoke test de produção aprovado | Build web e página servida pelo backend |
| RNF002: validação | Implementado e verificado | Casos unitários e HTTP 400/409 |
| RNF003: persistência | Implementado e verificado | Reabertura de banco SQLite em arquivo |
| RNF004: extensibilidade | Implementado e verificado | Calculadora de tipo fictício registrada em teste sem alterar fórmulas existentes |

## Métricas

Cobertura de linhas do backend: 98,76%; cobertura de funções: 100%; ramificações: 90,10%; casos automatizados: 29/29 aprovados; defeitos encontrados/corrigidos: 3/3; 21 requisitos (RF001-RF009, RN001-RN008 e RNF001-RNF004) com evidência de verificação.

## Evidências e conclusão

Build de produção, testes de cobertura e smoke tests dos modos de desenvolvimento e produção foram aprovados em 30/11/2026. A versão está apta para demonstração acadêmica conforme o escopo simplificado. Limitações: valores e pessoas são fictícios; sem encargos fiscais/trabalhistas; SQLite local sem criptografia; interface usa API local e requer instalação de dependências. A avaliação de usabilidade com usuários finais não foi realizada.
