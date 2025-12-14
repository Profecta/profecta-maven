/*
  # Create profiles table for subscription management

  1. New Tables
    - `profiles`
      - `id` (uuid, primary key, references auth.users)
      - `email` (text, not null)
      - `full_name` (text, not null)
      - `plan` (text, default 'free')
      - `subscription_started_at` (timestamptz)
      - `subscription_ends_at` (timestamptz, nullable)
      - `stripe_customer_id` (text, nullable)
      - `stripe_subscription_id` (text, nullable)
      - `last_login_at` (timestamptz, nullable)
      - `job_role` (text, nullable)
      - `company_name` (text, nullable)
      - `industry` (text, nullable)
      - `company_size` (text, nullable)
      - `avatar_url` (text, nullable)
      - `timezone` (text, nullable)
      - `marketing_opt_in` (boolean, default false)
      - Usage counters for subscription limits
      - Timestamps for record keeping

  2. Security
    - Enable RLS on `profiles` table
    - Add policies for users to read/update their own profile only
    - Add policy for users to insert their own profile during signup

  3. Automatic Profile Creation
    - Trigger function to automatically create profile when user signs up
    - Ensures data consistency between auth.users and profiles
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL PRIMARY KEY,
  email text NOT NULL,
  full_name text NOT NULL,
  plan text NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'team')),
  subscription_started_at timestamptz DEFAULT now(),
  subscription_ends_at timestamptz,
  stripe_customer_id text,
  stripe_subscription_id text,
  last_login_at timestamptz,
  job_role text,
  company_name text,
  industry text,
  company_size text,
  avatar_url text,
  timezone text,
  marketing_opt_in boolean DEFAULT false,
  -- Usage counters for subscription limits
  questions_monthly_used integer DEFAULT 0 CHECK (questions_monthly_used >= 0),
  challenges_weekly_used integer DEFAULT 0 CHECK (challenges_weekly_used >= 0),
  sprints_monthly_used integer DEFAULT 0 CHECK (sprints_monthly_used >= 0),
  last_usage_reset_date timestamptz DEFAULT now(),
  -- Metadata for additional flexible data
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles table
-- Users can view their own profile
CREATE POLICY "Users can view own profile" 
  ON public.profiles 
  FOR SELECT 
  TO authenticated 
  USING (auth.uid() = id);

-- Users can insert their own profile (during signup)
CREATE POLICY "Users can insert own profile" 
  ON public.profiles 
  FOR INSERT 
  TO authenticated 
  WITH CHECK (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile" 
  ON public.profiles 
  FOR UPDATE 
  TO authenticated 
  USING (auth.uid() = id);

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', new.email)
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create profile on user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update updated_at on profile changes
CREATE TRIGGER handle_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS profiles_plan_idx ON public.profiles(plan);
CREATE INDEX IF NOT EXISTS profiles_email_idx ON public.profiles(email);
CREATE INDEX IF NOT EXISTS profiles_stripe_customer_idx ON public.profiles(stripe_customer_id);
CREATE INDEX IF NOT EXISTS profiles_last_login_idx ON public.profiles(last_login_at);