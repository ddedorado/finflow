-- FinFlow: Add concept and notes fields, replace encrypted_note

ALTER TABLE transactions ADD COLUMN IF NOT EXISTS encrypted_concept TEXT DEFAULT '';
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS encrypted_notes TEXT DEFAULT '';

-- Migrate old data: copy encrypted_note to encrypted_concept
UPDATE transactions SET encrypted_concept = encrypted_note WHERE encrypted_note != '';

-- Drop old column
ALTER TABLE transactions DROP COLUMN IF EXISTS encrypted_note;

-- Add concept to budgets
ALTER TABLE budgets ADD COLUMN IF NOT EXISTS encrypted_concept TEXT DEFAULT '';
