-- Supabase Seed File for Pump Radar Hackathon Project
-- Run this in Supabase SQL Editor to set up your database

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Add Pump.fun specific columns (in case they don't exist)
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
ADD COLUMN IF NOT EXISTS is_submitted BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS submitted_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS submitter_ip INET,
ADD COLUMN IF NOT EXISTS instagram_url TEXT;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_projects_submitter_ip ON projects(submitter_ip);
CREATE INDEX IF NOT EXISTS idx_projects_submitted_at ON projects(submitted_at DESC);

-- Create projects table
CREATE TABLE IF NOT EXISTS projects (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    mint_address VARCHAR(44) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    symbol VARCHAR(20) NOT NULL,
    description TEXT,
    image_url TEXT,
    
    -- Social links
    twitter_url TEXT,
    telegram_url TEXT,
    website_url TEXT,
    instagram_url TEXT,
    
    -- Market data
    market_cap BIGINT DEFAULT 0,
    volume_24h BIGINT DEFAULT 0,
    price_change_24h DECIMAL(10, 4) DEFAULT 0,
    price_usd DECIMAL(20, 8) DEFAULT 0,
    
    -- Community metrics
    community_votes INTEGER DEFAULT 0,
    innovation_score INTEGER DEFAULT 0,
    
    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Hackathon specific
    is_hackathon BOOLEAN DEFAULT FALSE,
    match_reason TEXT,
    
    -- Pump.fun specific data
    bonding_curve VARCHAR(44),
    associated_bonding_curve VARCHAR(44),
    creator VARCHAR(44),
    pump_created_timestamp BIGINT,
    complete BOOLEAN DEFAULT FALSE,
    virtual_sol_reserves BIGINT DEFAULT 0,
    virtual_token_reserves BIGINT DEFAULT 0,
    total_supply BIGINT DEFAULT 0,
    last_trade_timestamp BIGINT,
    ath_market_cap BIGINT DEFAULT 0,
    is_submitted BOOLEAN DEFAULT FALSE,
    submitted_at TIMESTAMP WITH TIME ZONE,
    submitter_ip INET
);

-- Create raw_scans table for storing raw scrape results
CREATE TABLE IF NOT EXISTS raw_scans (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    mint_address VARCHAR(44) NOT NULL,
    name VARCHAR(255) NOT NULL,
    symbol VARCHAR(20) NOT NULL,
    description TEXT,
    image_url TEXT,
    twitter_url TEXT,
    telegram_url TEXT,
    website_url TEXT,
    instagram_url TEXT,
    market_cap BIGINT DEFAULT 0,
    created_at BIGINT,
    is_hackathon BOOLEAN DEFAULT FALSE,
    match_reason TEXT,
    scraped_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    raw_data JSONB -- Store original API response
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_projects_mint_address ON projects(mint_address);
CREATE INDEX IF NOT EXISTS idx_projects_is_active ON projects(is_active);
CREATE INDEX IF NOT EXISTS idx_projects_is_hackathon ON projects(is_hackathon);
CREATE INDEX IF NOT EXISTS idx_projects_market_cap ON projects(market_cap DESC);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_raw_scans_mint_address ON raw_scans(mint_address);
CREATE INDEX IF NOT EXISTS idx_raw_scans_scraped_at ON raw_scans(scraped_at DESC);

-- Create updated_at trigger
DROP TRIGGER IF EXISTS update_projects_updated_at ON projects;
DROP FUNCTION IF EXISTS update_updated_at_column();

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_projects_updated_at 
    BEFORE UPDATE ON projects 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE raw_scans ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Public read access for active projects" ON projects;
DROP POLICY IF EXISTS "Service role full access to projects" ON projects;
DROP POLICY IF EXISTS "Service role full access to raw_scans" ON raw_scans;

-- RLS Policies for projects table
-- Allow public read access for active projects
CREATE POLICY "Public read access for active projects" ON projects
    FOR SELECT USING (is_active = true);

-- Allow service role to insert/update projects
CREATE POLICY "Service role full access to projects" ON projects
    FOR ALL USING (
        auth.jwt() ->> 'role' = 'service_role'
    );

-- RLS Policies for raw_scans table
-- Only service role can access raw scans
CREATE POLICY "Service role full access to raw_scans" ON raw_scans
    FOR ALL USING (
        auth.jwt() ->> 'role' = 'service_role'
    );

-- Insert sample data for testing
INSERT INTO projects (
    mint_address,
    name,
    symbol,
    description,
    image_url,
    twitter_url,
    telegram_url,
    website_url,
    instagram_url,
    market_cap,
    volume_24h,
    price_change_24h,
    price_usd,
    community_votes,
    innovation_score,
    is_hackathon,
    match_reason
) VALUES 
(
    'BiPHackathon123456789012345678901234567',
    'BiP Hackathon Token',
    'BIPTH',
    'The official token for the Build in Public Hackathon 2025. Celebrating innovation and transparency in crypto development.',
    'https://example.com/bip-image.png',
    'https://twitter.com/biphackathon',
    'https://t.me/biphackathon',
    'https://biphackathon.com',
    'https://instagram.com/biphackathon',
    5000000,
    250000,
    15.5,
    0.00001234,
    42,
    85,
    true,
    'Keyword: BiP'
),
(
    'PumpFunDemo123456789012345678901234567',
    'Pump.fun Demo',
    'PUMPDEMO',
    'A demonstration token for the pump.fun hackathon ecosystem. Showcasing the power of community-driven token launches.',
    'https://example.com/pump-demo.png',
    'https://twitter.com/pumpdemo',
    'https://t.me/pumpdemo',
    'https://pumpdemo.com',
    'https://instagram.com/pumpdemo',
    2500000,
    180000,
    -5.2,
    0.00000876,
    28,
    72,
    true,
    'Keyword: pump.fun hackathon'
),
(
    'BuildInPublic123456789012345678901234567',
    'Build in Public',
    'BUILD',
    'Supporting builders who share their journey publicly. Transparency, community, and innovation in every block.',
    'https://example.com/build-public.png',
    'https://twitter.com/buildinpublic',
    'https://t.me/buildinpublic',
    'https://buildinpublic.dev',
    'https://instagram.com/buildinpublic',
    10000000,
    500000,
    22.8,
    0.00002543,
    67,
    90,
    true,
    'Keyword: Build in Public'
)
ON CONFLICT (mint_address) DO NOTHING;

-- Insert sample raw scan data
INSERT INTO raw_scans (
    mint_address,
    name,
    symbol,
    description,
    image_url,
    twitter_url,
    telegram_url,
    website_url,
    market_cap,
    created_at,
    is_hackathon,
    match_reason,
    raw_data
) VALUES 
(
    'BiPHackathon123456789012345678901234567',
    'BiP Hackathon Token',
    'BIPTH',
    'The official token for the Build in Public Hackathon 2025',
    'https://example.com/bip-image.png',
    'https://twitter.com/biphackathon',
    'https://t.me/biphackathon',
    'https://biphackathon.com',
    5000000,
    1737753600000,
    true,
    'Keyword: BiP',
    '{"source": "dexscreener", "api_version": "latest", "chainId": "solana"}'::jsonb
)
ON CONFLICT DO NOTHING;

-- Create view for active hackathon projects
DROP VIEW IF EXISTS active_hackathon_projects;
CREATE OR REPLACE VIEW active_hackathon_projects AS
SELECT 
    id,
    mint_address,
    name,
    symbol,
    description,
    image_url,
    twitter_url,
    telegram_url,
    website_url,
    market_cap,
    volume_24h,
    price_change_24h,
    price_usd,
    community_votes,
    innovation_score,
    created_at,
    updated_at,
    match_reason
FROM projects 
WHERE is_active = true AND is_hackathon = true
ORDER BY market_cap DESC;

-- Grant usage permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT ON projects TO anon, authenticated;
GRANT SELECT ON active_hackathon_projects TO anon, authenticated;
GRANT ALL ON projects TO service_role;
GRANT ALL ON raw_scans TO service_role;

-- Create function to get top projects by market cap
DROP FUNCTION IF EXISTS get_top_projects;
CREATE OR REPLACE FUNCTION get_top_projects(limit_count INTEGER DEFAULT 10)
RETURNS TABLE (
    id UUID,
    mint_address VARCHAR(44),
    name VARCHAR(255),
    symbol VARCHAR(20),
    description TEXT,
    image_url TEXT,
    twitter_url TEXT,
    telegram_url TEXT,
    website_url TEXT,
    market_cap BIGINT,
    volume_24h BIGINT,
    price_change_24h DECIMAL(10, 4),
    price_usd DECIMAL(20, 8),
    community_votes INTEGER,
    innovation_score INTEGER,
    created_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE,
    match_reason TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.id,
        p.mint_address,
        p.name,
        p.symbol,
        p.description,
        p.image_url,
        p.twitter_url,
        p.telegram_url,
        p.website_url,
        p.market_cap,
        p.volume_24h,
        p.price_change_24h,
        p.price_usd,
        p.community_votes,
        p.innovation_score,
        p.created_at,
        p.updated_at,
        p.match_reason
    FROM projects p
    WHERE p.is_active = true
    ORDER BY p.market_cap DESC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

-- Create function to search projects by name or symbol
DROP FUNCTION IF EXISTS search_projects;
CREATE OR REPLACE FUNCTION search_projects(search_term TEXT)
RETURNS TABLE (
    id UUID,
    mint_address VARCHAR(44),
    name VARCHAR(255),
    symbol VARCHAR(20),
    description TEXT,
    image_url TEXT,
    twitter_url TEXT,
    telegram_url TEXT,
    website_url TEXT,
    market_cap BIGINT,
    volume_24h BIGINT,
    price_change_24h DECIMAL(10, 4),
    price_usd DECIMAL(20, 8),
    community_votes INTEGER,
    innovation_score INTEGER,
    created_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE,
    match_reason TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.id,
        p.mint_address,
        p.name,
        p.symbol,
        p.description,
        p.image_url,
        p.twitter_url,
        p.telegram_url,
        p.website_url,
        p.market_cap,
        p.volume_24h,
        p.price_change_24h,
        p.price_usd,
        p.community_votes,
        p.innovation_score,
        p.created_at,
        p.updated_at,
        p.match_reason
    FROM projects p
    WHERE p.is_active = true
    AND (
        LOWER(p.name) LIKE '%' || LOWER(search_term) || '%' OR
        LOWER(p.symbol) LIKE '%' || LOWER(search_term) || '%' OR
        LOWER(p.description) LIKE '%' || LOWER(search_term) || '%'
    )
    ORDER BY p.market_cap DESC;
END;
$$ LANGUAGE plpgsql;

-- Create function to update community metrics
DROP FUNCTION IF EXISTS update_community_metrics;
CREATE OR REPLACE FUNCTION update_community_metrics(
    project_mint VARCHAR(44),
    votes INTEGER DEFAULT NULL,
    innovation_score INTEGER DEFAULT NULL
)
RETURNS BOOLEAN AS $$
BEGIN
    UPDATE projects 
    SET 
        community_votes = COALESCE(votes, community_votes),
        innovation_score = COALESCE(innovation_score, innovation_score),
        updated_at = NOW()
    WHERE mint_address = project_mint AND is_active = true;
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

-- Create audit trigger for projects table
DROP TRIGGER IF EXISTS audit_projects_trigger ON projects;
DROP FUNCTION IF EXISTS audit_projects();

CREATE OR REPLACE FUNCTION audit_projects()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO raw_scans (
            mint_address,
            name,
            symbol,
            description,
            image_url,
            twitter_url,
            telegram_url,
            website_url,
            market_cap,
            created_at,
            is_hackathon,
            match_reason,
            raw_data
        ) VALUES (
            NEW.mint_address,
            NEW.name,
            NEW.symbol,
            NEW.description,
            NEW.image_url,
            NEW.twitter_url,
            NEW.telegram_url,
            NEW.website_url,
            NEW.market_cap,
            EXTRACT(EPOCH FROM NEW.created_at) * 1000,
            NEW.is_hackathon,
            NEW.match_reason,
            jsonb_build_object('operation', 'insert', 'timestamp', NOW())
        );
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO raw_scans (
            mint_address,
            name,
            symbol,
            description,
            image_url,
            twitter_url,
            telegram_url,
            website_url,
            market_cap,
            created_at,
            is_hackathon,
            match_reason,
            raw_data
        ) VALUES (
            NEW.mint_address,
            NEW.name,
            NEW.symbol,
            NEW.description,
            NEW.image_url,
            NEW.twitter_url,
            NEW.telegram_url,
            NEW.website_url,
            NEW.market_cap,
            EXTRACT(EPOCH FROM NEW.created_at) * 1000,
            NEW.is_hackathon,
            NEW.match_reason,
            jsonb_build_object('operation', 'update', 'timestamp', NOW(), 'changes', 
                jsonb_build_object(
                    'market_cap', jsonb_build_object('old', OLD.market_cap, 'new', NEW.market_cap),
                    'volume_24h', jsonb_build_object('old', OLD.volume_24h, 'new', NEW.volume_24h)
                )
            )
        );
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create audit trigger
CREATE TRIGGER audit_projects_trigger
    AFTER INSERT OR UPDATE ON projects
    FOR EACH ROW
    EXECUTE FUNCTION audit_projects();

-- Output summary
DO $$
BEGIN
    RAISE NOTICE '=== Pump Radar Database Setup Complete ===';
    RAISE NOTICE 'Tables created: projects, raw_scans';
    RAISE NOTICE 'Sample data inserted: 3 projects, 1 raw scan';
    RAISE NOTICE 'Views created: active_hackathon_projects';
    RAISE NOTICE 'Functions created: get_top_projects, search_projects, update_community_metrics';
    RAISE NOTICE 'RLS enabled with appropriate policies';
    RAISE NOTICE 'Indexes created for performance optimization';
    RAISE NOTICE 'Audit trigger installed for data tracking';
    RAISE NOTICE 'Pump.fun columns added for token submissions';
    RAISE NOTICE 'Rate limiting columns added (submitter_ip, submitted_at)';
    RAISE NOTICE '==========================================';
END $$;
