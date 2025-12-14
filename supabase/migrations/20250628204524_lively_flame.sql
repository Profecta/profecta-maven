-- Create Maven tables in the Maven database
CREATE TABLE IF NOT EXISTS maven_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  session_id text NOT NULL UNIQUE,
  context text NOT NULL DEFAULT 'chat',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS maven_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_maven_sessions_user_id ON maven_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_maven_sessions_session_id ON maven_sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_maven_messages_session_id ON maven_messages(session_id);

-- Add RLS policies
ALTER TABLE maven_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE maven_messages ENABLE ROW LEVEL SECURITY;

-- Users can read and write their own sessions
CREATE POLICY "Users can read their own sessions"
  ON maven_sessions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own sessions"
  ON maven_sessions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can read and write messages in their own sessions
CREATE POLICY "Users can read messages in their sessions"
  ON maven_messages
  FOR SELECT
  TO authenticated
  USING (
    session_id IN (
      SELECT session_id FROM maven_sessions WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert messages in their sessions"
  ON maven_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    session_id IN (
      SELECT session_id FROM maven_sessions WHERE user_id = auth.uid()
    )
  );

-- Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_maven_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE 'plpgsql';

-- Create a trigger to update the updated_at column
CREATE TRIGGER update_maven_sessions_updated_at
    BEFORE UPDATE ON maven_sessions
    FOR EACH ROW
    EXECUTE FUNCTION update_maven_updated_at_column();