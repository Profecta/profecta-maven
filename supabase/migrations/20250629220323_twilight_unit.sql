-- Verify pgvector extension is enabled
CREATE EXTENSION IF NOT EXISTS vector;

-- Note: We're skipping the ivfflat index creation due to memory constraints
-- The search functions will still work but may be slower without the index

-- Function to search documents by similarity
CREATE OR REPLACE FUNCTION search_documents(
  query_embedding vector(1536),
  match_threshold float DEFAULT 0.6,
  match_count int DEFAULT 10
)
RETURNS TABLE (
  id bigint,
  content text,
  metadata jsonb,
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    documents.id,
    documents.content,
    documents.metadata,
    1 - (documents.embedding <=> query_embedding) AS similarity
  FROM documents
  WHERE documents.embedding IS NOT NULL
  AND 1 - (documents.embedding <=> query_embedding) > match_threshold
  ORDER BY documents.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- Function to match documents to each other by similarity
CREATE OR REPLACE FUNCTION match_documents(
  document_id bigint,
  match_threshold float DEFAULT 0.8,
  match_count int DEFAULT 5
)
RETURNS TABLE (
  id bigint,
  content text,
  metadata jsonb,
  similarity float
)
LANGUAGE plpgsql
AS $$
DECLARE
  document_embedding vector(1536);
BEGIN
  -- Get the embedding for the specified document
  SELECT embedding INTO document_embedding FROM documents WHERE id = document_id;
  
  IF document_embedding IS NULL THEN
    RAISE EXCEPTION 'Document with ID % not found or has no embedding', document_id;
  END IF;
  
  -- Find similar documents
  RETURN QUERY
  SELECT
    d.id,
    d.content,
    d.metadata,
    1 - (d.embedding <=> document_embedding) AS similarity
  FROM documents d
  WHERE d.id != document_id
    AND d.embedding IS NOT NULL
    AND 1 - (d.embedding <=> document_embedding) > match_threshold
  ORDER BY d.embedding <=> document_embedding
  LIMIT match_count;
END;
$$;

-- Add a function to get document metadata by ID
CREATE OR REPLACE FUNCTION get_document_with_metadata(doc_id bigint)
RETURNS TABLE (
  id bigint,
  content text,
  metadata jsonb,
  document_title text,
  document_url text
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    d.id,
    d.content,
    d.metadata,
    dm.title,
    dm.url
  FROM documents d
  LEFT JOIN document_metadata dm ON 
    (d.metadata->>'document_id')::text = dm.id
  WHERE d.id = doc_id;
END;
$$;

-- Enable RLS on documents table if not already enabled
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- Add RLS policy for documents if none exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'documents' AND policyname = 'Documents are viewable by all authenticated users'
  ) THEN
    CREATE POLICY "Documents are viewable by all authenticated users" 
      ON documents 
      FOR SELECT 
      TO authenticated 
      USING (true);
  END IF;
END
$$;