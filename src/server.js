// import express from "express";
// import dotenv from "dotenv";
// import produtoRoutes from "./routes/produtoRoutes.js";
// import clienteRoutes from "./routes/clienteRoutes.js";
// import vendaRoutes from "./routes/vendaRoutes.js";
// import usuarioRoutes from "./routes/usuarioRoutes.js";
// import formaPagamentoRoutes from "./routes/formaPagamentoRoutes.js";
// import crediarioRoutes from './routes/crediarioRoutes.js'; 
// import parcelaRoutes from './routes/parcelaRoutes.js';
// import despesaRoutes from './routes/despesaRoutes.js'; 
// import dashboardRoutes from './routes/dashboardRoutes.js';
// import configuracaoRoutes from './routes/configuracaoRoutes.js';
// import cors from 'cors'
// // Carrega as variáveis de ambiente do arquivo .env
// dotenv.config();

// const app = express();

// app.use(cors());
// // Middleware para permitir que o Express entenda JSON no corpo das requisições
// app.use(express.json());

// // Uma rota de teste inicial
// app.get("/", (req, res) => {
//   res.send("API do PDV está no ar!");
// });

// // 2. USAR A ROTA DE PRODUTOS
// // Todas as rotas definidas em produtoRoutes terão o prefixo /api
// app.use("/api", produtoRoutes);
// app.use("/api", clienteRoutes);
// app.use("/api", vendaRoutes);
// app.use("/api", usuarioRoutes);
// app.use("/api", formaPagamentoRoutes); 
// app.use('/api', crediarioRoutes); 
// app.use('/api', parcelaRoutes);
// app.use('/api', despesaRoutes);  
// app.use('/api', dashboardRoutes); 
// app.use('/api', configuracaoRoutes);

// const port = process.env.PORT || 3000;

// app.listen(port, () => {
//   console.log(`Servidor rodando na porta ${port}`);
// });

import express from "express";
import dotenv from "dotenv";
import cors from 'cors';
import fs from 'fs'; // Para verificar se o arquivo do banco existe
import path from 'path'; // Para lidar com caminhos
import { fileURLToPath } from 'url'; // Para obter o __dirname em ES Modules

// Importa a conexão SQLite (já configurada para criar/abrir o arquivo)
import db from './config/database.js'; 

// Importa suas rotas (nenhuma mudança necessária aqui)
import produtoRoutes from "./routes/produtoRoutes.js";
import clienteRoutes from "./routes/clienteRoutes.js";
import vendaRoutes from "./routes/vendaRoutes.js";
import usuarioRoutes from "./routes/usuarioRoutes.js";
import formaPagamentoRoutes from "./routes/formaPagamentoRoutes.js";
import crediarioRoutes from './routes/crediarioRoutes.js'; 
import parcelaRoutes from './routes/parcelaRoutes.js';
import despesaRoutes from './routes/despesaRoutes.js'; 
import dashboardRoutes from './routes/dashboardRoutes.js';
import configuracaoRoutes from './routes/configuracaoRoutes.js';

// Carrega as variáveis de ambiente do arquivo .env (se ainda for usar alguma)
dotenv.config();

// --- Lógica de Inicialização do Banco de Dados ---
const initializeDatabase = () => {
  try {
    console.log("Verificando inicialização do banco de dados...");

    // Verifica se a tabela 'usuarios' já existe para determinar se precisa inicializar
    const tableCheckStmt = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='usuarios';");
    const tableExists = tableCheckStmt.get();

    if (!tableExists) {
      console.log("Primeira execução detectada. Criando tabelas e inserindo dados iniciais...");

      // **IMPORTANTE:** Adapte os comandos CREATE TABLE abaixo para corresponderem EXATAMENTE
      // ao seu schema_inicial.sql, ajustando tipos de dados se necessário para SQLite.
      // Exemplos básicos (ADAPTE CONFORME SEU SCHEMA):
      const createSchemaSql = `
        CREATE TABLE usuarios (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nome TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          senha TEXT NOT NULL,
          cargo TEXT DEFAULT 'Vendedor',
          status TEXT DEFAULT 'Ativo', -- 'Ativo' ou 'Inativo'
          data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE produtos (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nome TEXT NOT NULL,
          preco_venda REAL NOT NULL DEFAULT 0.0,
          custo_compra REAL DEFAULT 0.0,
          estoque INTEGER DEFAULT 0,
          codigo_barras TEXT UNIQUE,
          unidade TEXT, -- ex: 'un', 'kg', 'pct'
          categoria TEXT,
          status TEXT DEFAULT 'Ativo' -- 'Ativo' ou 'Inativo'
        );
        
        CREATE TABLE clientes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            telefone TEXT,
            cpf_cnpj TEXT UNIQUE,
            email TEXT,
            cep TEXT,
            rua TEXT,
            numero TEXT,
            bairro TEXT,
            cidade TEXT,
            estado TEXT,
            complemento TEXT,
            status_sistema TEXT DEFAULT 'Ativo', -- 'Ativo' ou 'Inativo'
            data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP
            -- Adicione campos para limite de crediário, etc., se necessário
        );

        -- Adicione CREATE TABLE para vendas, itens_venda, formas_pagamento, crediario, parcelas, despesas, configuracoes, etc.
        -- Exemplo:
        CREATE TABLE formas_pagamento (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nome TEXT UNIQUE NOT NULL
        );

        -- ... (Restante das suas tabelas)
      `;
      
      db.exec(createSchemaSql);
      console.log("Tabelas criadas com sucesso.");

      // --- Inserir dados iniciais ---
      // **IMPORTANTE:** Insira o usuário admin e outras formas de pagamento padrão, etc.
      // Lembre-se de usar HASH para a senha na vida real! Aqui é só um exemplo.
      const insertAdminSql = `
        INSERT INTO usuarios (nome, email, senha, cargo) 
        VALUES ('Administrador', 'admin@admin.com', 'senha_hash_aqui', 'Admin'); 
      `; // SUBSTITUA 'senha_hash_aqui' por uma senha com hash (ex: bcrypt)
      
      const insertFormasPagamentoSql = `
        INSERT INTO formas_pagamento (nome) VALUES ('Dinheiro'), ('Cartão de Crédito'), ('Cartão de Débito'), ('PIX'), ('Crediário');
      `;

      // Use transações para garantir atomicidade
      const insertInitialData = db.transaction(() => {
        db.prepare(insertAdminSql).run(); 
        db.prepare(insertFormasPagamentoSql).run();
        // Adicione outros INSERTs iniciais se necessário
      });
      
      insertInitialData();
      console.log("Usuário admin e dados iniciais inseridos.");

    } else {
      console.log("Banco de dados já inicializado.");
    }
  } catch (err) {
    console.error("Erro ao inicializar o banco de dados:", err.message);
    process.exit(1); // Aborta a aplicação se o banco falhar
  }
};

// Executa a inicialização ANTES de configurar o Express
initializeDatabase(); 
// -------- Fim da Lógica de Inicialização --------


const app = express();

app.use(cors());
// Middleware para permitir que o Express entenda JSON no corpo das requisições
app.use(express.json());

// Uma rota de teste inicial
app.get("/", (req, res) => {
  res.send("API do PDV (com SQLite) está no ar!");
});

// Usar as rotas (Nenhuma mudança necessária aqui)
app.use("/api", produtoRoutes);
app.use("/api", clienteRoutes);
app.use("/api", vendaRoutes);
app.use("/api", usuarioRoutes);
app.use("/api", formaPagamentoRoutes); 
app.use('/api', crediarioRoutes); 
app.use('/api', parcelaRoutes);
app.use('/api', despesaRoutes);  
app.use('/api', dashboardRoutes); 
app.use('/api', configuracaoRoutes);

const port = process.env.PORT || 3333; // Mudei a porta para evitar conflito comum com React

app.listen(port, () => {
  console.log(`Servidor rodando na porta ${port}`);
});