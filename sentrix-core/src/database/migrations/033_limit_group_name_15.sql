-- Migration 033: Limit group name character string to 15 characters end-to-end
ALTER TABLE client_groups MODIFY COLUMN name VARCHAR(15) NOT NULL UNIQUE;
ALTER TABLE clients MODIFY COLUMN client_group VARCHAR(15) NOT NULL DEFAULT 'Unassigned';
