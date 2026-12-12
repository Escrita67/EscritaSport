CREATE DATABASE IF NOT EXISTS escrita_sport;
USE escrita_sport;

CREATE TABLE IF NOT EXISTS usuario(
id BIGINT AUTO_INCREMENT PRIMARY KEY,
nome VARCHAR(100) NOT NULL,
email VARCHAR(100) NOT NULL UNIQUE,
senha VARCHAR(50) NOT NULL,
cargo VARCHAR (30) NOT NULL DEFAULT "ADMIN",

-- Regras de complexidade e tamanho para as senhas --

CONSTRAINT chk_senha_tamanho CHECK (CHAR_LENGTH(senha) BETWEEN 8 AND 30),
CONSTRAINT chk_senha_maiuscula CHECK (BINARY senha REGEXP '[A-Z]'),
CONSTRAINT chk_senha_minuscula CHECK (BINARY senha REGEXP '[a-z]'),
CONSTRAINT chk_senha_numero CHECK (senha REGEXP '[0-9]')
);

CREATE TABLE IF NOT EXISTS quadra(
id BIGINT AUTO_INCREMENT PRIMARY KEY,
nome VARCHAR(100) NOT NULL,
tipo_piso VARCHAR(50) NOT NULL,
preco_por_hora DECIMAL (10,2) NOT NULL
); 

CREATE TABLE IF NOT EXISTS reservas(
id BIGINT AUTO_INCREMENT PRIMARY KEY,
data_reserva DATE NOT NULL,
hora_inicio TIME NOT NULL,
hora_fim TIME NOT NULL,
nome_cliente VARCHAR(100) NOT NULL,
email_cliente VARCHAR (150) NOT NULL,
quadra_id BIGINT NOT NULL,
CONSTRAINT fk_reserva_quadra
FOREIGN KEY(quadra_id) 
REFERENCES quadra(id)
);
