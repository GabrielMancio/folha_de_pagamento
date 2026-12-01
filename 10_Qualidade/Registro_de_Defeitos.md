# Registro de defeitos

| ID | Descrição | Severidade | Prioridade | Status | Solução aplicada |
|---|---|---|---|---|---|
| BUG-01 | Recálculo do adicional tentou reatribuir uma constante e causava erro em runtime nas três categorias. Detectado durante testes unitários. | Alta | Alta | Corrigido e retestado | Alterada para variável mutável; suíte final aprovou os cálculos. |
| BUG-02 | Build TypeScript não encontrava declarações do pacote Supertest. | Média | Alta | Corrigido e retestado | Adicionada dependência de tipos de desenvolvimento; `npm run build` aprovado. |
| BUG-03 | Servidor Vite em `0.0.0.0` tentou enumerar interfaces de rede indisponíveis neste ambiente de execução. | Baixa | Média | Corrigido e retestado | Servidor web configurado para `127.0.0.1`, adequado ao uso local; smoke test repetido. |

Resumo da rodada final: 3 defeitos encontrados durante desenvolvimento; 3 corrigidos e retestados; 0 abertos.

Não registrar como defeito uma melhoria futura ou requisito fora do escopo. Todo defeito identificado deve ser ligado ao caso de teste que o encontrou e retestado após a correção.
