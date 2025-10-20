-- Script de Criação do Banco de Dados para o PDV - Loja de Roupas
-- Versão: 1.0
-- Data: 2025-09-25
-- -----------------------------------------------------
-- Criação do Banco de Dados
-- -----------------------------------------------------
CREATE DATABASE IF NOT EXISTS pdv_loja DEFAULT CHARACTER
SET
    utf8mb4 COLLATE utf8mb4_unicode_ci;

USE pdv_loja;

-- -----------------------------------------------------
-- Tabela: usuarios
-- Armazena os usuários do sistema (vendedores, administradores)
-- -----------------------------------------------------
DROP TABLE IF EXISTS usuarios;

CREATE TABLE usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(100) NOT NULL,
    login VARCHAR(50) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL,
    nivel_acesso TEXT NOT NULL CHECK(nivel_acesso IN ('Vendedor', 'Admin')) DEFAULT 'Vendedor',
    status TEXT NOT NULL CHECK(status IN ('Ativo', 'Inativo')) DEFAULT 'Ativo',
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP
);
-- -----------------------------------------------------
-- Tabela: clientes
-- Armazena os dados dos clientes da loja
-- -----------------------------------------------------
DROP TABLE IF EXISTS clientes;

CREATE TABLE
    clientes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome VARCHAR(150) NOT NULL,
        cpf_cnpj VARCHAR(18) UNIQUE,
        telefone VARCHAR(20),
        email VARCHAR(100),
        cep VARCHAR(9),
        rua VARCHAR(255),
        bairro VARCHAR(100),
        cidade VARCHAR(100),
        estado VARCHAR(2),
        numero VARCHAR(10),
        complemento VARCHAR(100),
        status ENUM ('Em dia', 'Inadimplente') NOT NULL DEFAULT 'Em dia',
        data_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- -----------------------------------------------------
-- Tabela: produtos
-- Armazena todos os produtos disponíveis para venda
-- -----------------------------------------------------
DROP TABLE IF EXISTS produtos;

CREATE TABLE
    produtos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome VARCHAR(150) NOT NULL,
        codigo_barras VARCHAR(100) UNIQUE,
        descricao TEXT,
        categoria ENUM ('Masculina', 'Feminina', 'Infantil', 'Unisex') NOT NULL,
        fornecedor VARCHAR(100),
        tamanho VARCHAR(10) NOT NULL,
        estoque INT UNSIGNED NOT NULL DEFAULT 0,
        custo_compra DECIMAL(10, 2) NOT NULL,
        preco_venda DECIMAL(10, 2) NOT NULL,
        data_compra DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- -----------------------------------------------------
-- Tabela: formas_pagamento
-- Configuração das formas de pagamento e suas taxas
-- -----------------------------------------------------
DROP TABLE IF EXISTS formas_pagamento;

CREATE TABLE
    formas_pagamento (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome VARCHAR(100) NOT NULL UNIQUE,
        taxa_percentual DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
        tipo ENUM ('Dinheiro', 'Cartão', 'PIX', 'Outro') NOT NULL
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- -----------------------------------------------------
-- Tabela: vendas
-- Registra o cabeçalho de cada venda realizada
-- -----------------------------------------------------
DROP TABLE IF EXISTS vendas;

CREATE TABLE
    vendas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cliente_id INT NOT NULL,
        usuario_id INT NOT NULL,
        forma_pagamento_id INT NOT NULL,
        data_venda TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        valor_bruto DECIMAL(10, 2) NOT NULL,
        desconto DECIMAL(10, 2) DEFAULT 0.00,
        valor_taxa DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        valor_liquido DECIMAL(10, 2) NOT NULL,
        FOREIGN KEY (cliente_id) REFERENCES clientes (id),
        FOREIGN KEY (usuario_id) REFERENCES usuarios (id),
        FOREIGN KEY (forma_pagamento_id) REFERENCES formas_pagamento (id)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- -----------------------------------------------------
-- Tabela: venda_itens
-- Detalha os produtos de cada venda
-- -----------------------------------------------------
DROP TABLE IF EXISTS venda_itens;

CREATE TABLE
    venda_itens (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        venda_id INT NOT NULL,
        produto_id INT NOT NULL,
        quantidade INT NOT NULL,
        preco_unitario DECIMAL(10, 2) NOT NULL,
        custo_unitario DECIMAL(10, 2) NOT NULL,
        FOREIGN KEY (venda_id) REFERENCES vendas (id) ON DELETE CASCADE,
        FOREIGN KEY (produto_id) REFERENCES produtos (id) ON DELETE RESTRICT
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- -----------------------------------------------------
-- Tabela: crediario
-- Gerencia as contas a receber de vendas a prazo
-- -----------------------------------------------------
DROP TABLE IF EXISTS crediario;

CREATE TABLE
    crediario (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        venda_id INT NOT NULL,
        cliente_id INT NOT NULL,
        valor_total DECIMAL(10, 2) NOT NULL,
        valor_pago DECIMAL(10, 2) DEFAULT 0.00,
        status ENUM ('Aberto', 'Pago', 'Atrasado') NOT NULL DEFAULT 'Aberto',
        data_vencimento DATE,
        FOREIGN KEY (venda_id) REFERENCES vendas (id),
        FOREIGN KEY (cliente_id) REFERENCES clientes (id)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- -----------------------------------------------------
-- Tabela: crediario_pagamentos
-- Histórico de pagamentos de uma conta de crediário
-- -----------------------------------------------------
DROP TABLE IF EXISTS crediario_pagamentos;

CREATE TABLE
    crediario_pagamentos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        crediario_id INT NOT NULL,
        valor_pago DECIMAL(10, 2) NOT NULL,
        data_pagamento TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (crediario_id) REFERENCES crediario (id)
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- -----------------------------------------------------
-- Tabela: despesas
-- Registra os custos operacionais da loja
-- -----------------------------------------------------
DROP TABLE IF EXISTS despesas;

CREATE TABLE
    despesas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        descricao VARCHAR(255) NOT NULL,
        valor DECIMAL(10, 2) NOT NULL,
        categoria ENUM (
            'Infraestrutura',
            'Folha de Pagamento',
            'Marketing',
            'Impostos',
            'Outros'
        ) NOT NULL,
        data_competencia DATE NOT NULL,
        data_pagamento DATE,
        recorrente BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;