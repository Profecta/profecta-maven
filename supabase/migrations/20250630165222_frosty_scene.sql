/*
  # Fix RLS Policy for Sprint Completions

  1. Security Updates
    - Drop existing INSERT policy for user_sprint_completions table
    - Create new INSERT policy using correct auth.uid() function
    - Ensure authenticated users can insert their own sprint completion records

  2. Changes Made
    - Replace `uid()` with `auth.uid()` in the policy check
    - Maintain same security model where users can only insert their own completions
*/

-- Drop the existing INSERT policy
DROP POLICY IF EXISTS "Users can insert own sprint completions" ON user_sprint_completions;

-- Create a new INSERT policy with the correct auth function
CREATE POLICY "Users can insert own sprint completions"
  ON user_sprint_completions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);