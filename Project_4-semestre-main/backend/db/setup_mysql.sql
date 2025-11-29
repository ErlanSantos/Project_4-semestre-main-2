-- Script de criação e compatibilidade para o banco MySQL 'floricultura'
-- Execute este arquivo no seu MySQL local (MySQL Workbench / linha de comando)

CREATE DATABASE IF NOT EXISTS floricultura;
USE floricultura;

-- Tabelas principais (baseadas no SQL fornecido)
CREATE TABLE IF NOT EXISTS clientes (
    id_cliente INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    telefone VARCHAR(20),
    email VARCHAR(100),
    endereco VARCHAR(200)
);

CREATE TABLE IF NOT EXISTS funcionarios (
    id_funcionario INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    cargo VARCHAR(50),
    salario DECIMAL(10,2),
    telefone VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS fornecedores (
    id_fornecedor INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    telefone VARCHAR(20),
    email VARCHAR(100),
    cidade VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS produtos (
    id_produto INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    tipo VARCHAR(50),
    preco DECIMAL(10,2) NOT NULL,
    quantidade_estoque INT,
    id_fornecedor INT,
    FOREIGN KEY (id_fornecedor) REFERENCES fornecedores(id_fornecedor)
);

CREATE TABLE IF NOT EXISTS vendas (
    id_venda INT AUTO_INCREMENT PRIMARY KEY,
    data_venda DATE NOT NULL,
    id_cliente INT,
    id_funcionario INT,
    valor_total DECIMAL(10,2),
    FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente),
    FOREIGN KEY (id_funcionario) REFERENCES funcionarios(id_funcionario)
);

CREATE TABLE IF NOT EXISTS itens_venda (
    id_item INT AUTO_INCREMENT PRIMARY KEY,
    id_venda INT,
    id_produto INT,
    quantidade INT,
    preco_unitario DECIMAL(10,2),
    FOREIGN KEY (id_venda) REFERENCES vendas(id_venda),
    FOREIGN KEY (id_produto) REFERENCES produtos(id_produto)
);

-- Tabela que o backend espera para autenticação
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  senha VARCHAR(255) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Exemplo de dados iniciais (opcional)
INSERT INTO clientes (nome, telefone, email, endereco)
VALUES ('Maria Silva', '11988887777', 'maria@gmail.com', 'Rua das Flores, 123')
ON DUPLICATE KEY UPDATE nome=VALUES(nome);

INSERT INTO fornecedores (nome, telefone, email, cidade)
VALUES ('Flores do Campo LTDA', '1133334444', 'contato@floresdocampo.com', 'São Paulo')
ON DUPLICATE KEY UPDATE nome=VALUES(nome);

INSERT INTO produtos (nome, tipo, preco, quantidade_estoque, id_fornecedor)
VALUES ('Rosa Vermelha', 'Flor', 5.00, 100, 1)
ON DUPLICATE KEY UPDATE nome=VALUES(nome);

INSERT INTO funcionarios (nome, cargo, salario, telefone)
VALUES ('João Souza', 'Vendedor', 2000.00, '11999998888')
ON DUPLICATE KEY UPDATE nome=VALUES(nome);

INSERT INTO vendas (data_venda, id_cliente, id_funcionario, valor_total)
VALUES ('2025-11-04', 1, 1, 25.00)
ON DUPLICATE KEY UPDATE valor_total=VALUES(valor_total);

INSERT INTO itens_venda (id_venda, id_produto, quantidade, preco_unitario)
VALUES (1, 1, 5, 5.00)
ON DUPLICATE KEY UPDATE quantidade=VALUES(quantidade);

-- View para compatibilidade com o backend (o código espera colunas: id, nome, descricao, preco, imagem, categoria, estoque)
CREATE OR REPLACE VIEW produtos_view AS
SELECT
  id_produto AS id,
  nome,
  NULL AS descricao,
  preco,
  NULL AS imagem,
  tipo AS categoria,
  quantidade_estoque AS estoque,
  id_fornecedor
FROM produtos;

-- OBS: o backend faz queries em 'produtos' — se preferir manter nome exato, crie um alias (tabela temporária ou view chamada 'produtos'):
CREATE OR REPLACE VIEW produtos AS
SELECT * FROM produtos_view;
