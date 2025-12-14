/*
  # Create user sync table for cross-database synchronization

  1. New Tables
    - `user_sync`
      - `id` (uuid, primary key)
      - `user_id` (uuid, not null, unique)
      - `email` (text, not null)
      - `full_name` (text, not null)
      - `daily_db_synced_at` (timestamp with time zone, nullable)
      - `maven_db_synced_at` (timestamp with time zone, nullable)
      - `created_at` (timestamp with time zone, default now())
      - `updated_at` (timestamp with time zone, default now())

  2. Security
    - Enable RLS on `user_sync` table
    - Add policy for authenticated users to read/write their own sync data
*/

CREATE TABLE IF NOT EXISTS user_sync (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  email text NOT NULL,
  full_name text NOT NULL,
  daily_db_synced_at timestamptz,
  maven_db_synced_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_sync ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own sync data"
  ON user_sync
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sync data"
  ON user_sync
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sync data"
  ON user_sync
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_sync_user_id ON user_sync(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sync_email ON user_sync(email);

-- Add trigger to update updated_at timestamp
CREATE TRIGGER update_user_sync_updated_at 
    BEFORE UPDATE ON user_sync 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();