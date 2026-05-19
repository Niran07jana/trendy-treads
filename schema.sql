-- ═══════════════════════════════════════════════
--  Trendy Threads — Database Schema
--  Run this once in your MySQL/MariaDB instance:
--      mysql -u root -p < schema.sql
-- ═══════════════════════════════════════════════

CREATE DATABASE IF NOT EXISTS trendy_threads
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE trendy_threads;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(120) NOT NULL,
    email         VARCHAR(180) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
    id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id     VARCHAR(24)    NOT NULL UNIQUE,
    user_ref     VARCHAR(180)   NOT NULL COMMENT 'email or guest',
    items_json   TEXT           NOT NULL COMMENT 'JSON array of cart items',
    total        DECIMAL(10,2)  NOT NULL,
    ship_name    VARCHAR(120)   NOT NULL,
    ship_phone   VARCHAR(20)    NOT NULL,
    ship_address VARCHAR(255)   NOT NULL,
    ship_city    VARCHAR(80)    NOT NULL,
    ship_state   VARCHAR(80)    NOT NULL,
    ship_pincode VARCHAR(10)    NOT NULL,
    placed_at    DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status       ENUM('pending','processing','shipped','delivered','cancelled')
                               NOT NULL DEFAULT 'pending'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
