-- =============================================================================
-- Profecta Maven - Database Schema Migration
-- Version: 001
-- Description: Initialize Maven RAG knowledge base with pgvector support
-- Created: 2025-12-13
-- =============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================================================
-- Table: documents
-- Purpose: Core vector store for RAG document chunks with embeddings
-- =============================================================================

CREATE TABLE IF NOT EXISTS documents (
  id BIGSERIAL PRIMARY KEY,
  content TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  embedding vector(1536), -- OpenAI text-embedding-3-small dimension
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_documents_embedding ON documents USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
CREATE INDEX IF NOT EXISTS idx_documents_metadata ON documents USING GIN (metadata);
CREATE INDEX IF NOT EXISTS idx_documents_created_at ON documents (created_at DESC);

-- Create function for vector similarity search
CREATE OR REPLACE FUNCTION match_documents (
  query_embedding vector(1536),
  match_count int DEFAULT 5,
  filter jsonb DEFAULT '{}'
) RETURNS TABLE (
  id bigint,
  content text,
  metadata jsonb,
  similarity float
)
LANGUAGE plpgsql
AS $$
#variable_conflict use_column
begin
  return query
  select
    id,
    content,
    metadata,
    1 - (documents.embedding <=> query_embedding) as similarity
  from documents
  where metadata @> filter
  order by documents.embedding <=> query_embedding
  limit match_count;
end;
$$;

-- =============================================================================
-- Table: document_metadata
-- Purpose: High-level document information and categorization
-- =============================================================================

CREATE TABLE IF NOT EXISTS document_metadata (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    url TEXT,
    type TEXT,
    track TEXT,
    category TEXT,
    tags TEXT[],
    audience TEXT,
    source TEXT,
    rag_context TEXT,
    topic TEXT,
    schema TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    logged_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for metadata queries
CREATE INDEX IF NOT EXISTS idx_document_metadata_category ON document_metadata (category);
CREATE INDEX IF NOT EXISTS idx_document_metadata_topic ON document_metadata (topic);
CREATE INDEX IF NOT EXISTS idx_document_metadata_tags ON document_metadata USING GIN (tags);
CREATE INDEX IF NOT EXISTS idx_document_metadata_audience ON document_metadata (audience);

-- =============================================================================
-- Table: document_rows
-- Purpose: Store structured/tabular data from documents
-- =============================================================================

CREATE TABLE IF NOT EXISTS document_rows (
    id SERIAL PRIMARY KEY,
    dataset_id TEXT REFERENCES document_metadata(id) ON DELETE CASCADE,
    row_data JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for row queries
CREATE INDEX IF NOT EXISTS idx_document_rows_dataset_id ON document_rows (dataset_id);
CREATE INDEX IF NOT EXISTS idx_document_rows_data ON document_rows USING GIN (row_data);

-- =============================================================================
-- Table: maven_sessions
-- Purpose: Track user conversation sessions
-- =============================================================================

CREATE TABLE IF NOT EXISTS maven_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL,
    session_id TEXT UNIQUE NOT NULL,
    context TEXT DEFAULT 'chat',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for session queries
CREATE INDEX IF NOT EXISTS idx_maven_sessions_user_id ON maven_sessions (user_id);
CREATE INDEX IF NOT EXISTS idx_maven_sessions_session_id ON maven_sessions (session_id);
CREATE INDEX IF NOT EXISTS idx_maven_sessions_updated_at ON maven_sessions (updated_at DESC);

-- =============================================================================
-- Table: maven_messages
-- Purpose: Store conversation history for context and analytics
-- =============================================================================

CREATE TABLE IF NOT EXISTS maven_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for message queries
CREATE INDEX IF NOT EXISTS idx_maven_messages_session_id ON maven_messages (session_id);
CREATE INDEX IF NOT EXISTS idx_maven_messages_created_at ON maven_messages (created_at ASC);
CREATE INDEX IF NOT EXISTS idx_maven_messages_role ON maven_messages (role);

-- =============================================================================
-- Table: knowledge_base (for additional RAG content)
-- Purpose: Supplementary knowledge base for non-document content
-- =============================================================================

CREATE TABLE IF NOT EXISTS knowledge_base (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',
    category TEXT,
    source TEXT,
    embedding vector(1536),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for knowledge base
CREATE INDEX IF NOT EXISTS idx_knowledge_base_embedding ON knowledge_base USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
CREATE INDEX IF NOT EXISTS idx_knowledge_base_category ON knowledge_base (category);
CREATE INDEX IF NOT EXISTS idx_knowledge_base_metadata ON knowledge_base USING GIN (metadata);

-- =============================================================================
-- Table: usage_log (for tracking API usage)
-- Purpose: Track AI question usage for billing and analytics
-- =============================================================================

CREATE TABLE IF NOT EXISTS usage_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL,
    plan TEXT NOT NULL CHECK (plan IN ('free', 'pro', 'team')),
    event_type TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for usage queries
CREATE INDEX IF NOT EXISTS idx_usage_log_user_id ON usage_log (user_id);
CREATE INDEX IF NOT EXISTS idx_usage_log_event_type ON usage_log (event_type);
CREATE INDEX IF NOT EXISTS idx_usage_log_created_at ON usage_log (created_at DESC);

-- =============================================================================
-- Table: profiles (user profiles for usage tracking)
-- Purpose: Store user plan information and usage counts
-- =============================================================================

CREATE TABLE IF NOT EXISTS profiles (
    id TEXT PRIMARY KEY,
    email TEXT,
    plan TEXT DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'team')),
    questions_monthly_used INTEGER DEFAULT 0,
    questions_monthly_limit INTEGER DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for profile queries
CREATE INDEX IF NOT EXISTS idx_profiles_plan ON profiles (plan);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles (email);

-- =============================================================================
-- Functions: Helper functions for usage tracking
-- =============================================================================

-- Function to increment monthly usage
CREATE OR REPLACE FUNCTION increment_question_usage(user_id_param TEXT)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE profiles
    SET questions_monthly_used = questions_monthly_used + 1,
        updated_at = NOW()
    WHERE id = user_id_param;
END;
$$;

-- Function to reset monthly usage (run via cron on 1st of each month)
CREATE OR REPLACE FUNCTION reset_monthly_usage()
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE profiles
    SET questions_monthly_used = 0,
        updated_at = NOW();
END;
$$;

-- =============================================================================
-- Row-Level Security (RLS) Policies
-- =============================================================================

-- Enable RLS on tables
ALTER TABLE maven_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE maven_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_log ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only access their own sessions
CREATE POLICY maven_sessions_user_policy ON maven_sessions
    FOR ALL
    USING (user_id = auth.uid()::text);

-- Policy: Users can only access messages from their sessions
CREATE POLICY maven_messages_user_policy ON maven_messages
    FOR ALL
    USING (
        session_id IN (
            SELECT session_id FROM maven_sessions WHERE user_id = auth.uid()::text
        )
    );

-- Policy: Users can only access their own profile
CREATE POLICY profiles_user_policy ON profiles
    FOR ALL
    USING (id = auth.uid()::text);

-- Policy: Users can only access their own usage logs
CREATE POLICY usage_log_user_policy ON usage_log
    FOR ALL
    USING (user_id = auth.uid()::text);

-- =============================================================================
-- Triggers: Auto-update timestamps
-- =============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON documents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_maven_sessions_updated_at BEFORE UPDATE ON maven_sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_knowledge_base_updated_at BEFORE UPDATE ON knowledge_base
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================================================
-- Seed Data: Insert default configuration
-- =============================================================================

-- Insert default free tier limits
INSERT INTO profiles (id, email, plan, questions_monthly_limit)
VALUES
    ('demo_user', 'demo@profecta.io', 'free', 1)
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- Migration Complete
-- =============================================================================

-- Log migration completion
DO $$
BEGIN
    RAISE NOTICE 'Maven schema migration 001 completed successfully';
    RAISE NOTICE 'Tables created: documents, document_metadata, document_rows, maven_sessions, maven_messages, knowledge_base, usage_log, profiles';
    RAISE NOTICE 'Indexes created: 13 indexes for performance optimization';
    RAISE NOTICE 'RLS policies enabled: 4 policies for data security';
END $$;
