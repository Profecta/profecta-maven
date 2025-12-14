/*
  # Create daily challenges table

  1. New Tables
    - `daily_challenges`
      - `id` (uuid, primary key)
      - `day` (integer, not null) - day of week (1-7)
      - `week` (integer, not null) - week number
      - `type` (text, not null)
      - `product_type` (text, not null)
      - `lifecycle_stage` (text, not null)
      - `team_goal` (text, not null)
      - `situation` (text, not null)
      - `task` (text, not null)
      - `creative_twist` (text, nullable)
      - `skill_focus` (text array, not null)
      - `xp_reward` (integer, default 50)
      - `created_at` (timestamp with time zone, default now())

  2. Security
    - Enable RLS on `daily_challenges` table
    - Add policy for all users to read challenges
*/

CREATE TABLE IF NOT EXISTS daily_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day integer NOT NULL CHECK (day >= 1 AND day <= 7),
  week integer NOT NULL CHECK (week >= 1),
  type text NOT NULL,
  product_type text NOT NULL,
  lifecycle_stage text NOT NULL,
  team_goal text NOT NULL,
  situation text NOT NULL,
  task text NOT NULL,
  creative_twist text,
  skill_focus text[] NOT NULL DEFAULT '{}',
  xp_reward integer DEFAULT 50,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE daily_challenges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "All users can read challenges"
  ON daily_challenges
  FOR SELECT
  TO authenticated
  USING (true);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_daily_challenges_day_week ON daily_challenges(day, week);
CREATE INDEX IF NOT EXISTS idx_daily_challenges_week ON daily_challenges(week);

-- Add unique constraint to prevent duplicate challenges for same day/week
ALTER TABLE daily_challenges ADD CONSTRAINT unique_day_week UNIQUE (day, week);