-- First ensure the table exists with base structure
CREATE TABLE IF NOT EXISTS skill_sprints (
  id text PRIMARY KEY,
  title text NOT NULL,
  scenario text NOT NULL,
  skills_tagged jsonb,
  difficulty text,
  steps jsonb,
  is_featured boolean DEFAULT false,
  created_at timestamp without time zone DEFAULT now()
);

-- Add missing columns if they don't exist
DO $$
BEGIN
  -- Add description column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'skill_sprints' AND column_name = 'description'
  ) THEN
    ALTER TABLE skill_sprints ADD COLUMN description text;
  END IF;

  -- Add duration column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'skill_sprints' AND column_name = 'duration'
  ) THEN
    ALTER TABLE skill_sprints ADD COLUMN duration text;
  END IF;

  -- Add week column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'skill_sprints' AND column_name = 'week'
  ) THEN
    ALTER TABLE skill_sprints ADD COLUMN week integer;
  END IF;

  -- Add xp_reward column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'skill_sprints' AND column_name = 'xp_reward'
  ) THEN
    ALTER TABLE skill_sprints ADD COLUMN xp_reward integer DEFAULT 150;
  END IF;
END $$;

-- Clear any existing data to avoid conflicts
DELETE FROM skill_sprints WHERE id IN ('sprint_reference_001', 'sprint_reference_002', 'sprint_reference_003', 'sprint_reference_004');

-- Insert sample skill sprint data
INSERT INTO skill_sprints (
  id, 
  title, 
  description, 
  scenario,
  difficulty, 
  duration, 
  week, 
  skills_tagged, 
  is_featured,
  xp_reward
) VALUES
(
  'sprint_reference_001', 
  'Product Prioritization Mastery', 
  'Master frameworks like RICE, Value vs Effort, and Kano Model to make strategic prioritization decisions.',
  'You are a PM at a growing SaaS company with limited engineering resources. Multiple stakeholders are pushing for their features to be prioritized.',
  'Intermediate', 
  '45 min', 
  1, 
  '["Prioritization", "Strategic Thinking", "Stakeholder Management"]'::jsonb, 
  true,
  150
),
(
  'sprint_reference_002', 
  'User Story & Acceptance Criteria', 
  'Learn to write compelling user stories and clear acceptance criteria that drive development success.',
  'Your engineering team needs clear, actionable requirements for the upcoming sprint. Stories are often vague and lack proper acceptance criteria.',
  'Beginner', 
  '35 min', 
  2, 
  '["User Stories", "Requirements", "Communication"]'::jsonb, 
  false,
  100
),
(
  'sprint_reference_003', 
  'Metrics & KPI Design', 
  'Design meaningful metrics that actually drive product decisions and business outcomes.',
  'Leadership wants better visibility into product performance, but current metrics do not tell the full story of user value.',
  'Advanced', 
  '50 min', 
  3, 
  '["Analytics", "Metrics", "Data-Driven Decisions"]'::jsonb, 
  false,
  200
),
(
  'sprint_reference_004', 
  'Customer Interview Techniques', 
  'Conduct customer interviews that uncover real insights and validate product hypotheses.',
  'You need to validate a new feature idea before development begins, but past interviews have not yielded actionable insights.',
  'Intermediate', 
  '40 min', 
  4, 
  '["User Research", "Customer Development", "Validation"]'::jsonb, 
  false,
  150
);