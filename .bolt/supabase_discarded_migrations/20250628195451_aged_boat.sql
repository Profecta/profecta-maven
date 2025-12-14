/*
  # Maven Database Schema
  
  1. New Tables
    - `maven_sessions` - Maven chat sessions
    - `maven_messages` - Individual messages in sessions
    - `user_sync` - Cross-database user synchronization
    
  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to access their own data
*/

-- Maven Sessions Table
CREATE TABLE IF NOT EXISTS maven_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  session_id text NOT NULL UNIQUE,
  context text DEFAULT 'chat',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE maven_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own sessions"
  ON maven_sessions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions"
  ON maven_sessions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions"
  ON maven_sessions
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- Maven Messages Table
CREATE TABLE IF NOT EXISTS maven_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text REFERENCES maven_sessions(session_id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE maven_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read messages from own sessions"
  ON maven_messages
  FOR SELECT
  TO authenticated
  USING (
    session_id IN (
      SELECT session_id FROM maven_sessions WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert messages to own sessions"
  ON maven_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    session_id IN (
      SELECT session_id FROM maven_sessions WHERE user_id = auth.uid()
    )
  );

-- User Sync Table (for cross-database synchronization)
CREATE TABLE IF NOT EXISTS user_sync (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  email text NOT NULL,
  full_name text NOT NULL,
  daily_db_synced_at timestamptz,
  maven_db_synced_at timestamptz DEFAULT now(),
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

-- Function to update updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_maven_sessions_updated_at
  BEFORE UPDATE ON maven_sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_sync_updated_at
  BEFORE UPDATE ON user_sync
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_maven_messages_session_id ON maven_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_maven_messages_created_at ON maven_messages(created_at);
CREATE INDEX IF NOT EXISTS idx_maven_sessions_user_id ON maven_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sync_user_id ON user_sync(user_id);