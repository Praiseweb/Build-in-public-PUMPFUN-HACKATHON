-- Add Instagram column to raw_scans table
ALTER TABLE raw_scans ADD COLUMN IF NOT EXISTS instagram_url TEXT;

-- Also add it to projects table if not already there
ALTER TABLE projects ADD COLUMN IF NOT EXISTS instagram_url TEXT;
