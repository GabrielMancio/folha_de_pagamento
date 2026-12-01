# Relatório de revisão técnica

**Data:** 30/11/2026  
**Revisão:** código, banco, testes e consistência documental.  
**Revisor:** revisão interna acadêmica.

## Itens verificados

- Separação entre interface, API, domínio e repositório.
- Validações antes de persistir e calcular remuneração.
- Uso de consultas SQL parametrizadas e restrição de matrícula única.
- Cobertura dos cálculos, fluxos de cadastro e relatórios nos testes.
- Coerência entre fórmulas implementadas, resultados esperados e manual.

## Não conformidades e correções

Foram identificados três problemas antes da rodada final: erro de runtime no arredondamento após a introdução da extensão de tipos (BUG-01), dependência de tipos ausente para compilar os testes (BUG-02) e incompatibilidade do host Vite com a enumeração de interfaces disponível no ambiente (BUG-03). Todos foram corrigidos e retestados. Nenhuma não conformidade impeditiva permaneceu na rodada final: build aprovado, 29 testes aprovados e cobertura de linhas do servidor acima da meta de 80%. Evidências em `04_Testes/evidencias/`.

## Lições aprendidas

Manter casos de teste vinculados aos requisitos facilita demonstrar a conformidade. Separar cálculos da interface permite conferir valores e corrigir regras com menor risco de afetar os relatórios.
