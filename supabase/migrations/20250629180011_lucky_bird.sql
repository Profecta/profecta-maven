/*
  # Remove hardcoded skill sprints and use skill_sprint_metadata

  1. Changes
    - Delete the static skill sprints inserted in previous migrations
    - Create a link between skill_sprints and skill_sprint_metadata tables
    - Modify triggers to ensure synchronization between tables

  2. Security
    - Maintain existing permissions
*/

-- Delete the static data we previously inserted
DELETE FROM skill_sprints 
WHERE id IN (
  'sprint_reference_001', 
  'sprint_reference_002', 
  'sprint_reference_003', 
  'sprint_reference_004'
);

-- Make sure we have the right foreign key relationship
ALTER TABLE user_sprint_completions 
  DROP CONSTRAINT IF EXISTS user_sprint_completions_sprint_id_fkey;

-- Modify the constraint to use the correct table
ALTER TABLE user_sprint_completions
  ADD CONSTRAINT user_sprint_completions_sprint_id_fkey 
  FOREIGN KEY (sprint_id) 
  REFERENCES skill_sprint_metadata(id) ON DELETE CASCADE;

-- Create a function to synchronize data from metadata to sprints table
CREATE OR REPLACE FUNCTION sync_sprint_metadata()
RETURNS TRIGGER AS $$
BEGIN
  -- When a new metadata record is created or updated, sync to the skill_sprints table
  INSERT INTO skill_sprints (
    id, 
    title, 
    scenario, 
    description,
    skills_tagged, 
    difficulty, 
    is_featured,
    duration
  ) 
  VALUES (
    NEW.id,
    NEW.title,
    NEW.rag_context,
    NEW.type,
    jsonb_build_array(NEW.category),
    NEW.category,
    NEW.enabled,
    '30-45 min'
  )
  ON CONFLICT (id) 
  DO UPDATE SET
    title = EXCLUDED.title,
    scenario = EXCLUDED.rag_context,
    description = EXCLUDED.type,
    skills_tagged = jsonb_build_array(NEW.category),
    difficulty = NEW.category,
    is_featured = NEW.enabled,
    duration = '30-45 min';
    
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to synchronize metadata changes
DROP TRIGGER IF EXISTS sync_sprint_metadata_trigger ON skill_sprint_metadata;
CREATE TRIGGER sync_sprint_metadata_trigger
AFTER INSERT OR UPDATE ON skill_sprint_metadata
FOR EACH ROW
EXECUTE FUNCTION sync_sprint_metadata();

-- Add trigger for deletions as well
CREATE OR REPLACE FUNCTION sync_sprint_metadata_delete()
RETURNS TRIGGER AS $$
BEGIN
  -- When a metadata record is deleted, delete from skill_sprints
  DELETE FROM skill_sprints WHERE id = OLD.id;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS sync_sprint_metadata_delete_trigger ON skill_sprint_metadata;
CREATE TRIGGER sync_sprint_metadata_delete_trigger
BEFORE DELETE ON skill_sprint_metadata
FOR EACH ROW
EXECUTE FUNCTION sync_sprint_metadata_delete();

-- Create an index on the skill_sprint_metadata table
CREATE INDEX IF NOT EXISTS idx_skill_sprint_metadata_category ON skill_sprint_metadata(category);
CREATE INDEX IF NOT EXISTS idx_skill_sprint_metadata_enabled ON skill_sprint_metadata(enabled);