-- F1: Tabla para blacklist de JWT (logout invalida token)
CREATE TABLE IF NOT EXISTS token_blacklist (
  id INT AUTO_INCREMENT PRIMARY KEY,
  token_hash VARCHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  INDEX idx_token_blacklist_expires (expires_at)
);
