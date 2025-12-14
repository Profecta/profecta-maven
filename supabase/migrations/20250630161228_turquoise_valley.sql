/*
  # Ensure sprint titles are properly displayed

  1. Changes:
    - Update the skill_sprints table to ensure proper title formatting
    - Modify the sync_sprint_metadata function to better handle sprint titles
    - Add a title prefix for skill sprints to make them more descriptive
  
  2. Note:
    - This ensures each sprint has a proper title that can be displayed
    - Preserves existing sprint data while improving new ones
*/

-- Update any sprints that have generic or missing titles
UPDATE skill_sprints
SET title = CASE
  WHEN title IS NULL OR title = '' THEN 'Skill Sprint Challenge'
  WHEN title NOT ILIKE '%challenge%' AND title NOT ILIKE '%sprint%' THEN title || ' Challenge'
  ELSE title
END
WHERE id IS NOT NULL;

-- Update the sync_sprint_metadata function to ensure sprint titles are more descriptive
CREATE OR REPLACE FUNCTION sync_sprint_metadata()
RETURNS TRIGGER AS $$
DECLARE
  default_steps JSONB;
  formatted_title TEXT;
BEGIN
  -- Format the title to ensure it includes "Challenge" if not already present
  formatted_title := CASE
    WHEN NEW.title IS NULL OR NEW.title = '' THEN 'Skill Sprint Challenge'
    WHEN NEW.title NOT ILIKE '%challenge%' AND NEW.title NOT ILIKE '%sprint%' THEN NEW.title || ' Challenge'
    ELSE NEW.title
  END;

  -- Default steps with 3 questions if none provided
  default_steps := jsonb_build_array(
    jsonb_build_object(
      'id', 1,
      'question', 'What approach would you take first to address this challenge?',
      'options', jsonb_build_array(
        'Use a data-driven framework',
        'Conduct user research',
        'Consult with stakeholders',
        'Analyze competitive landscape'
      )
    ),
    jsonb_build_object(
      'id', 2,
      'question', 'What key information would you need to make a good decision?',
      'options', jsonb_build_array(
        'User behavior metrics',
        'Market research',
        'Business objectives',
        'Technical constraints'
      )
    ),
    jsonb_build_object(
      'id', 3,
      'question', 'How would you communicate your decision to stakeholders?',
      'options', jsonb_build_array(
        'Data-backed presentation',
        'One-on-one conversations',
        'Written documentation',
        'Interactive workshop'
      )
    )
  );

  -- When a new metadata record is created or updated, sync to the skill_sprints table
  INSERT INTO skill_sprints (
    id, 
    title, 
    scenario, 
    description,
    skills_tagged, 
    difficulty, 
    is_featured,
    duration,
    steps
  ) 
  VALUES (
    NEW.id,
    formatted_title,
    NEW.rag_context,
    NEW.type,
    CASE 
      WHEN NEW.tags IS NULL OR jsonb_array_length(NEW.tags) = 0 
      THEN jsonb_build_array(NEW.category) 
      ELSE NEW.tags 
    END,
    NEW.category,
    NEW.enabled,
    '30-45 min',
    default_steps
  )
  ON CONFLICT (id) 
  DO UPDATE SET
    title = formatted_title,
    scenario = EXCLUDED.scenario,
    description = EXCLUDED.description,
    skills_tagged = EXCLUDED.skills_tagged,
    difficulty = EXCLUDED.difficulty,
    is_featured = EXCLUDED.is_featured,
    duration = EXCLUDED.duration,
    steps = COALESCE(skill_sprints.steps, default_steps);
    
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;