/*
  # Create user sprint completions table

  1. New Tables
    - `user_sprint_completions`
      - `id` (uuid, primary key)
      - `user_id` (uuid, not null)
      - `sprint_id` (text, not null, foreign key to skill_sprints)
      - `session_id` (text, not null)
      - `answers` (jsonb, not null)
      - `reflection` (text, not null)
      - `score` (integer, not null)
      - `completed_at` (timestamp with time zone, default now())

  2. Security
    - Enable RLS on `user_sprint_completions` table
    - Add policy for users to read/write their own completions
*/

CREATE TABLE IF NOT EXISTS user_sprint_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  sprint_id text NOT NULL REFERENCES skill_sprints(id) ON DELETE CASCADE,
  session_id text NOT NULL,
  answers jsonb NOT NULL DEFAULT '[]',
  reflection text NOT NULL,
  score integer NOT NULL CHECK (score >= 0 AND score <= 100),
  completed_at timestamptz DEFAULT now()
);

ALTER TABLE user_sprint_completions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own sprint completions"
  ON user_sprint_completions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sprint completions"
  ON user_sprint_completions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_sprint_completions_user_id ON user_sprint_completions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sprint_completions_completed_at ON user_sprint_completions(completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_sprint_completions_session_id ON user_sprint_completions(session_id);

-- Add unique constraint to prevent duplicate completions per session
ALTER TABLE user_sprint_completions ADD CONSTRAINT unique_user_sprint_session UNIQUE (user_id, sprint_id, session_id);