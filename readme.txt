Excelente ideia! Documentar a API e criar um resumo das funcionalidades são passos cruciais. A documentação servirá como um mapa para nós (ou qualquer outro desenvolvedor) no futuro, especialmente quando formos construir o frontend. O panfleto é perfeito para apresentar o valor do sistema ao seu cliente.

Vamos dividir em duas partes.

Parte 1: Documentação da API do PDV System
Aqui está uma documentação completa para todos os endpoints que construímos, no formato Markdown.

Documentação da API - PDV System
URL Base: http://localhost:3333/api

Autenticação: Todas as rotas, exceto POST /login e POST /usuarios, requerem um Token de Autenticação. O token deve ser enviado no cabeçalho (Header) da requisição da seguinte forma:
Authorization: Bearer <seu_token_jwt>

Autenticação
1. Login de Usuário
Realiza a autenticação do usuário e retorna um token JWT.

Endpoint: POST /login

Autenticação: Nenhuma

Corpo da Requisição (JSON):

JSON

{
  "login": "vendedor",
  "senha": "123456"
}
Resposta de Sucesso (200 OK):

JSON

{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
Respostas de Erro:

400 Bad Request: Login ou senha não fornecidos.

401 Unauthorized: Login ou senha inválidos.

Usuários
1. Criar Usuário
Endpoint: POST /usuarios

Autenticação: Nenhuma

Corpo da Requisição (JSON):

JSON

{
  "nome": "Novo Vendedor",
  "login": "novo.vendedor",
  "senha_hash": "senha123",
  "nivel_acesso": "Vendedor"
}
Resposta de Sucesso (201 Created): Retorna o objeto do usuário criado (sem a senha).

2. Listar Usuários
Endpoint: GET /usuarios

Autenticação: Requerida

3. Buscar Usuário por ID
Endpoint: GET /usuarios/:id

Autenticação: Requerida

4. Atualizar Usuário
Endpoint: PUT /usuarios/:id

Autenticação: Requerida

Corpo da Requisição (JSON): Envie apenas os campos que deseja alterar (ex: nome, login, nivel_acesso). A senha não pode ser alterada por esta rota.

5. Deletar Usuário
Endpoint: DELETE /usuarios/:id

Autenticação: Requerida

Produtos
CRUD completo para gestão de produtos.

POST /produtos: Cria um novo produto.

GET /produtos: Lista todos os produtos.

GET /produtos/:id: Busca um produto específico.

PUT /produtos/:id: Atualiza um produto (parcial).

DELETE /produtos/:id: Deleta um produto.

Autenticação: Requerida para todas as rotas.

Clientes
CRUD completo para gestão de clientes.

POST /clientes: Cria um novo cliente.

GET /clientes: Lista todos os clientes.

GET /clientes/:id: Busca um cliente específico.

PUT /clientes/:id: Atualiza um cliente (parcial).

DELETE /clientes/:id: Deleta um cliente.

Autenticação: Requerida para todas as rotas.

Vendas
1. Criar Venda
Endpoint: POST /vendas

Autenticação: Requerida

Corpo da Requisição (JSON):

JSON

{
  "cliente_id": 1,
  "usuario_id": 1,
  "forma_pagamento_id": 3,
  "desconto": 0,
  "numero_parcelas": 3,
  "itens": [
    {
      "produto_id": 1,
      "quantidade": 1,
      "preco_unitario": 300.00,
      "custo_unitario": 150.00
    }
  ]
}
Observação: numero_parcelas só é necessário para vendas no crediário.

2. Listar Vendas (com filtros)
Endpoint: GET /vendas

Autenticação: Requerida

Parâmetros de Consulta (Query Params) Opcionais:

cliente_id: Filtra por cliente.

usuario_id: Filtra por vendedor.

data_inicio / data_fim: Filtra por período (formato AAAA-MM-DD).

3. Buscar Venda por ID
Endpoint: GET /vendas/:id

Autenticação: Requerida

Resposta: Retorna os detalhes da venda, incluindo a lista de itens.

4. Cancelar Venda
Endpoint: PATCH /vendas/:id/cancelar

Autenticação: Requerida

Ação: Marca a venda como 'Cancelada' e estorna os produtos para o estoque.

Crediário e Parcelas
1. Listar Contas em Aberto
Endpoint: GET /crediario

Autenticação: Requerida

2. Ver Extrato de um Cliente
Endpoint: GET /clientes/:id/crediario

Autenticação: Requerida

3. Pagar uma Parcela
Endpoint: POST /parcelas/:id/pagar

Autenticação: Requerida

Ação: Marca uma parcela específica como 'Paga'.

Despesas
CRUD completo para gestão de despesas operacionais.

POST /despesas: Registra uma nova despesa.

GET /despesas: Lista as despesas, com filtros opcionais por categoria, data_inicio e data_fim.

GET /despesas/:id: Busca uma despesa específica.

PUT /despesas/:id: Atualiza uma despesa.

DELETE /despesas/:id: Deleta uma despesa.

Autenticação: Requerida para todas as rotas.

Dashboard
1. Gerar Relatório Financeiro
Endpoint: GET /dashboard

Autenticação: Requerida

Parâmetros de Consulta (Query Params) Opcionais:

data_inicio / data_fim: Define o período do relatório. Se omitido, assume o mês corrente.

Resposta: Retorna um objeto JSON com o resumo financeiro completo (faturamento, custos, lucros, etc.).