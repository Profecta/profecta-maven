/*
  # Create enterprise_requests table

  1. New Tables
    - `enterprise_requests`
      - `id` (uuid, primary key)
      - `company_name` (text)
      - `team_size` (text)
      - `primary_use_case` (text)
      - `desired_features` (text, optional)
      - `monthly_budget` (text, optional)
      - `contact_name` (text)
      - `contact_email` (text)
      - `status` (text, default 'pending')
      - `metadata` (jsonb, optional)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `enterprise_requests` table
    - Add policy for service role to manage all requests
    - Add policy for anonymous users to insert requests
*/

-- Create enterprise_requests table
CREATE TABLE IF NOT EXISTS enterprise_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name text NOT NULL,
  team_size text NOT NULL,
  primary_use_case text NOT NULL,
  desired_features text,
  monthly_budget text,
  contact_name text NOT NULL,
  contact_email text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'contacted', 'qualified', 'proposal_sent', 'closed_won', 'closed_lost')),
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE enterprise_requests ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Service role can manage all enterprise requests"
  ON enterprise_requests
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Allow anonymous users to insert enterprise requests
CREATE POLICY "Anyone can submit enterprise requests"
  ON enterprise_requests
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_enterprise_requests_updated_at'
  ) THEN
    CREATE TRIGGER update_enterprise_requests_updated_at
      BEFORE UPDATE ON enterprise_requests
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_enterprise_requests_status ON enterprise_requests(status);
CREATE INDEX IF NOT EXISTS idx_enterprise_requests_created_at ON enterprise_requests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enterprise_requests_contact_email ON enterprise_requests(contact_email);