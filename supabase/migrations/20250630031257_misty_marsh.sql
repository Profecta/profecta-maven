/*
  # Document Management RLS and Indexing

  1. Security
    - Enable RLS on document tables
    - Add policies for authenticated users to view documents
  
  2. Performance
    - Add basic index for document_rows
    - Add function for retrieving documents by dataset ID
    - Note about vector indexing (skipped due to memory constraints)
*/

-- Enable RLS on document_metadata if not already enabled
ALTER TABLE document_metadata ENABLE ROW LEVEL SECURITY;

-- Add RLS policy for document_metadata
CREATE POLICY "Document metadata is viewable by authenticated users"
  ON document_metadata
  FOR SELECT
  TO authenticated
  USING (true);

-- Create policy for document_rows if none exists
ALTER TABLE document_rows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Document rows are viewable by authenticated users"
  ON document_rows
  FOR SELECT
  TO authenticated
  USING (true);

-- Add missing indexes for better performance
CREATE INDEX IF NOT EXISTS idx_document_rows_dataset_id ON document_rows(dataset_id);

-- NOTE: Vector index creation is skipped in this migration due to memory constraints
-- This index should be created manually in production environments with sufficient memory:
-- 
-- -- Set maintenance_work_mem to at least 64MB before running:
-- -- SET maintenance_work_mem = '64MB';
-- -- 
-- -- CREATE INDEX idx_documents_embedding 
-- -- ON documents 
-- -- USING ivfflat (embedding vector_l2_ops) 
-- -- WITH (lists = 10);

-- Add function to get documents by dataset ID
CREATE OR REPLACE FUNCTION get_documents_by_dataset(dataset_id_param text)
RETURNS TABLE (
  id integer,
  dataset_id text,
  row_data jsonb
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    dr.id,
    dr.dataset_id,
    dr.row_data
  FROM document_rows dr
  WHERE dr.dataset_id = dataset_id_param;
END;
$$;