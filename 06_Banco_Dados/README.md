# Banco de dados

O schema é aplicado automaticamente pela aplicação ao iniciar o servidor. A tabela `colaboradores` usa matrícula como chave primária e valida valores não negativos e categorias suportadas. O banco local será criado em `05_Codigo_Fonte/data/folha-tech.db`.

Para criar um banco manualmente com SQLite, execute `schema.sql` em um arquivo vazio. Durante os testes, o mesmo schema é aplicado em banco em memória ou temporário para isolar os cenários.
