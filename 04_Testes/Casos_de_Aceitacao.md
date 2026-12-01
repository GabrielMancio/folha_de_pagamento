# Casos de teste de aceitação — execução A3

Dados exclusivamente fictícios. Executado por testes automatizados de aceitação/API em 30/11/2026.

| ID | Cenário | Resultado esperado | Resultado obtido | Situação |
|---|---|---|---|---|
| TA01 | Cadastrar colaborador padrão com base de R$ 2.000,00 e gerar folha individual. | Adicional de R$ 0,00; final de R$ 2.000,00. | Resposta individual com adicional zero e final R$ 2.000,00. | Aprovado |
| TA02 | Cadastrar comissionado com base de R$ 2.000,00, vendas de R$ 10.000,00 e comissão de 5%. | Adicional de R$ 500,00; final de R$ 2.500,00. | Resposta individual com adicional R$ 500,00 e final R$ 2.500,00. | Aprovado |
| TA03 | Cadastrar técnico de assistência com base de R$ 1.500,00, 100 reparos concluídos e R$ 3,00 por reparo. | Adicional de R$ 300,00; final de R$ 1.800,00. | Resultado calculado: adicional R$ 300,00 e final R$ 1.800,00. | Aprovado |
| TA04 | Emitir a folha com os três registros de referência. | Três registros, total de R$ 6.300,00 e subtotais por categoria corretos. | Quantidade 3; total R$ 6.300,00; categorias R$ 2.000,00, R$ 2.500,00 e R$ 1.800,00. | Aprovado |
| TA05 | Tentar salvar matrícula repetida ou salário base negativo. | Operação recusada, com mensagem clara, sem alterar registros válidos. | Duplicidade retornou HTTP 409; valor negativo retornou HTTP 400; registros anteriores preservados. | Aprovado |
| TA06 | Alterar um cadastro e excluir outro, consultando novamente a folha. | Alteração refletida; exclusão retirada da folha e do resumo. | Atualização refletiu total R$ 2.200,00; após exclusão, quantidade e total ficaram em zero. | Aprovado |

Todos os cenários executados passaram; as evidências técnicas e a saída integral ficam na pasta de evidências.
