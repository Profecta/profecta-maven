/*
  # Fix RLS policies for user_sprint_completions table

  1. Security Updates
    - Fix INSERT policy to use auth.uid() instead of uid()
    - Ensure authenticated users can insert their own completion records
    - Maintain existing SELECT policy with corrected function

  2. Changes
    - Drop existing policies that use uid()
    - Create new policies using auth.uid()
*/

-- Drop existing policies that might be using incorrect uid() function
DROP POLICY IF EXISTS "Users can insert own sprint completions" ON user_sprint_completions;
DROP POLICY IF EXISTS "Users can read own sprint completions" ON user_sprint_completions;

-- Create INSERT policy with correct auth.uid() function
CREATE POLICY "Users can insert own sprint completions"
  ON user_sprint_completions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create SELECT policy with correct auth.uid() function  
CREATE POLICY "Users can read own sprint completions"
  ON user_sprint_completions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);