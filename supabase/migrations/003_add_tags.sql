-- Add encrypted_tags column to transactions
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS encrypted_tags TEXT DEFAULT '';
