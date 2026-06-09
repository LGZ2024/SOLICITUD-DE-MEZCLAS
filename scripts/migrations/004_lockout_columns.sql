-- F3: Columnas para bloqueo de cuenta por login fallido
SET @dbname = DATABASE();
SET @tablename = 'usuarios';

SET @col1 = 'failed_attempts';
SET @stmt1 = (SELECT IF((SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @tablename AND COLUMN_NAME = @col1) > 0, 'SELECT 1', CONCAT('ALTER TABLE ', @tablename, ' ADD COLUMN ', @col1, ' INT DEFAULT 0')));
PREPARE stmt FROM @stmt1; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @col2 = 'lockout_until';
SET @stmt2 = (SELECT IF((SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @tablename AND COLUMN_NAME = @col2) > 0, 'SELECT 1', CONCAT('ALTER TABLE ', @tablename, ' ADD COLUMN ', @col2, ' DATETIME NULL')));
PREPARE stmt FROM @stmt2; EXECUTE stmt; DEALLOCATE PREPARE stmt;
