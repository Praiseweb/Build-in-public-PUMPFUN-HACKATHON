-- Add Pump.fun specific columns to projects table
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS bonding_curve VARCHAR(44),
ADD COLUMN IF NOT EXISTS associated_bonding_curve VARCHAR(44),
ADD COLUMN IF NOT EXISTS creator VARCHAR(44),
ADD COLUMN IF NOT EXISTS pump_created_timestamp BIGINT,
ADD COLUMN IF NOT EXISTS complete BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS virtual_sol_reserves BIGINT DEFAULT 0,
ADD COLUMN IF NOT EXISTS virtual_token_reserves BIGINT DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_supply BIGINT DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_trade_timestamp BIGINT,
ADD COLUMN IF NOT EXISTS ath_market_cap BIGINT DEFAULT 0,
ADD COLUMN IF NOT EXISTS reply_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_submitted BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS submitted_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS submitter_ip INET;

-- Add index on submitter_ip for rate limiting
CREATE INDEX IF NOT EXISTS idx_projects_submitter_ip ON projects(submitter_ip);
CREATE INDEX IF NOT EXISTS idx_projects_submitted_at ON projects(submitted_at DESC);

-- Add comment
COMMENT ON COLUMN projects.bonding_curve IS 'Bonding curve address from Pump.fun';
COMMENT ON COLUMN projects.associated_bonding_curve IS 'Associated bonding curve address from Pump.fun';
COMMENT ON COLUMN projects.creator IS 'Token creator address from Pump.fun';
COMMENT ON COLUMN projects.pump_created_timestamp IS 'Token creation timestamp from Pump.fun';
COMMENT ON COLUMN projects.complete IS 'Whether the bonding curve is complete from Pump.fun';
COMMENT ON COLUMN projects.virtual_sol_reserves IS 'Virtual SOL reserves from Pump.fun';
COMMENT ON COLUMN projects.virtual_token_reserves IS 'Virtual token reserves from Pump.fun';
COMMENT ON COLUMN projects.total_supply IS 'Total token supply from Pump.fun';
COMMENT ON COLUMN projects.last_trade_timestamp IS 'Last trade timestamp from Pump.fun';
COMMENT ON COLUMN projects.ath_market_cap IS 'All-time high market cap from Pump.fun';
COMMENT ON COLUMN projects.is_submitted IS 'Whether this was submitted by community';
COMMENT ON COLUMN projects.submitted_at IS 'When the token was submitted';
COMMENT ON COLUMN projects.submitter_ip IS 'IP address of submitter for rate limiting';