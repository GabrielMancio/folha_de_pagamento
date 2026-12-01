# Manual do usuário

## Sobre o sistema

O Folha Tech é uma aplicação acadêmica para cadastrar colaboradores fictícios de uma loja de eletrônicos e calcular remunerações simplificadas. Os três modelos são salário fixo, comissão sobre vendas e pagamento por reparo concluído. Os valores e nomes de demonstração são fictícios.

## Instalação

1. Instale Node.js versão 22.13 ou superior (necessário para `node:sqlite`).
2. Extraia o pacote e abra um terminal na pasta `05_Codigo_Fonte`.
3. Execute `npm install`.
4. Execute `npm run dev`.
5. Abra `http://localhost:5173` no navegador. A API inicia em `http://localhost:3001`.

Para iniciar em modo de produção local: execute `npm run build` e depois `npm start` na pasta `05_Codigo_Fonte`. O banco SQLite será criado em `05_Codigo_Fonte/data/folha-tech.db`.

## Navegação

A navegação lateral apresenta **Visão geral**, **Colaboradores** e **Folha de pagamento**. A visão geral resume o total da folha, quantidade de colaboradores e média por cadastro. A área de folha reúne os valores por categoria e o detalhamento individual, com opção de impressão.

## Cadastrar

1. Informe uma matrícula única e um nome fictício.
2. Selecione o tipo de remuneração.
3. Informe o salário base.
4. Para comissão, informe vendas e percentual. Para produção, informe a quantidade de reparos concluídos e o valor por reparo.
5. Clique em **Adicionar colaborador**. Campos vazios e valores negativos são recusados.

## Consultar e gerar relatórios

A lista apresenta os colaboradores, modelo de remuneração, salário base, adicional e salário final. A visão geral e a folha consolidada mostram os totais recalculados a partir dos cadastros atuais.

## Alterar ou excluir

Use **Editar** para atualizar nome, categoria ou remuneração; matrícula é imutável pela tela. Use **Excluir** e confirme a ação para retirar o cadastro das próximas folhas.

## Fórmulas

- Padrão: salário final = salário base.
- Comissão: adicional = vendas × percentual ÷ 100; salário final = base + adicional.
- Produção: adicional = reparos concluídos × valor por reparo; salário final = base + adicional.

Os valores são exibidos em reais com duas casas decimais. Persistência local não é criptografada; mantenha apenas dados fictícios.

## Solução de problemas

- **A tela não carrega dados:** confirme que a API responde em `http://localhost:3001/api/health` e que as duas tarefas iniciaram.
- **Porta ocupada:** defina `PORT` para a API ou encerre o processo que usa a porta 3001.
- **Reiniciar demonstração:** encerre o servidor e remova `05_Codigo_Fonte/data/folha-tech.db`; um banco vazio será criado na próxima inicialização.
