# Relatório de testes

**Projeto:** Folha Tech — protótipo acadêmico  
**Data da execução:** 30/11/2026  
**Ambiente executado:** Linux x86_64, Node.js 24.22.3, npm 11.19.1, SQLite embutido no Node.js.  
**Ferramenta:** Vitest; testes de API com Supertest; banco SQLite em memória e arquivo temporário isolado.

## Resumo da execução

| Indicador | Resultado |
|---|---:|
| Testes automatizados planejados | 29 |
| Testes executados | 29 |
| Aprovados | 29 |
| Reprovados | 0 |
| Cobertura de linhas do servidor | 98,76% |
| Cobertura de funções | 100% |
| Cobertura de ramificações | 90,10% |
| Build de produção | Aprovado (`npm run build`) |
| Smoke test modo desenvolvimento | Web `127.0.0.1:5173` e API `127.0.0.1:3001` disponíveis |
| Smoke test produção local | `npm start`, página HTML e endpoints de saúde/folha disponíveis |
| Defeitos encontrados/corrigidos | 3/3; nenhum aberto |

## Escopo executado

Os 18 testes unitários verificam as três fórmulas, valores zero, valores fracionários, arredondamento, validações e extensão para um novo tipo por registro de calculadora. Os 8 testes de integração exercitam cadastro, consulta, unicidade, atualização, exclusão, relatórios e persistência entre aberturas do banco SQLite. Dois testes de aceitação verificam os três exemplos de remuneração, folha individual, folha consolidada, soma, manutenção e rejeição de entradas inválidas. Um teste de interface verifica os campos, o envio do cadastro e a mensagem de confirmação.

## Evidências

Saída integral de execução: `04_Testes/evidencias/vitest-run.txt`. Relatório HTML e JSON de cobertura: `04_Testes/evidencias/coverage/`. Registros de execução dos smoke tests: `04_Testes/evidencias/smoke-tests.md`.
