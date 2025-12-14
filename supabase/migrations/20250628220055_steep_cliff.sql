/*
  # Fix user_profiles RLS policies

  1. Security Updates
    - Drop existing inconsistent policies
    - Create consistent RLS policies that reference the correct column (id)
    - Add policy to allow service role operations for demo users
  
  2. Policy Changes
    - Fix SELECT and UPDATE policies to use 'id' instead of 'user_id'
    - Add policy for service role to handle demo users
    - Ensure all policies are consistent
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can read own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;

-- Create consistent policies using 'id' column
CREATE POLICY "Users can insert own profile"
  ON user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can read own profile"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

-- Add policy for service role (for demo users and edge functions)
CREATE POLICY "Service role can manage all profiles"
  ON user_profiles
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Add policy for anon users to insert demo profiles
CREATE POLICY "Allow demo user creation"
  ON user_profiles
  FOR INSERT
  TO anon
  WITH CHECK (id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid);

CREATE POLICY "Allow demo user read"
  ON user_profiles
  FOR SELECT
  TO anon
  USING (id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid);

CREATE POLICY "Allow demo user update"
  ON user_profiles
  FOR UPDATE
  TO anon
  USING (id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid);