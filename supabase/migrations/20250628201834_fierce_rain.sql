/*
  # Create user challenge completions table

  1. New Tables
    - `user_challenge_completions`
      - `id` (uuid, primary key)
      - `user_id` (uuid, not null, foreign key to auth.users)
      - `challenge_id` (uuid, not null, foreign key to daily_challenges)
      - `action_response` (text, not null)
      - `result_response` (text, not null)
      - `score` (integer, nullable)
      - `completed_at` (timestamp with time zone, default now())

  2. Security
    - Enable RLS on `user_challenge_completions` table
    - Add policy for users to read/write their own completions
*/

CREATE TABLE IF NOT EXISTS user_challenge_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  challenge_id uuid NOT NULL REFERENCES daily_challenges(id) ON DELETE CASCADE,
  action_response text NOT NULL,
  result_response text NOT NULL,
  score integer CHECK (score >= 0 AND score <= 100),
  completed_at timestamptz DEFAULT now()
);

ALTER TABLE user_challenge_completions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own completions"
  ON user_challenge_completions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own completions"
  ON user_challenge_completions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_challenge_completions_user_id ON user_challenge_completions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_challenge_completions_completed_at ON user_challenge_completions(completed_at DESC);

-- Add unique constraint to prevent duplicate completions
ALTER TABLE user_challenge_completions ADD CONSTRAINT unique_user_challenge UNIQUE (user_id, challenge_id);