/*
  # Create usage counter reset functionality

  1. Functions
    - `reset_monthly_usage()` - Resets monthly counters (AI questions, sprints)
    - `reset_weekly_usage()` - Resets weekly counters (challenges)
    - `reset_all_usage()` - Resets all counters (for testing/admin use)

  2. Admin Functions
    - Functions that can be called via cron jobs or Edge Functions
    - Proper logging of reset operations
*/

-- Function to reset monthly usage counters
CREATE OR REPLACE FUNCTION public.reset_monthly_usage()
RETURNS integer AS $$
DECLARE
  affected_users integer;
BEGIN
  -- Reset monthly counters for all users
  UPDATE public.profiles 
  SET 
    questions_monthly_used = 0,
    sprints_monthly_used = 0,
    last_usage_reset_date = now(),
    updated_at = now()
  WHERE 
    questions_monthly_used > 0 
    OR sprints_monthly_used > 0;
  
  GET DIAGNOSTICS affected_users = ROW_COUNT;
  
  -- Log the reset operation
  INSERT INTO public.usage_log (user_id, plan, event_type, metadata)
  SELECT 
    id,
    plan,
    'monthly_reset',
    jsonb_build_object(
      'reset_type', 'monthly',
      'reset_date', now(),
      'affected_users', affected_users
    )
  FROM public.profiles
  WHERE id = (SELECT id FROM public.profiles LIMIT 1); -- Admin log entry
  
  RETURN affected_users;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to reset weekly usage counters
CREATE OR REPLACE FUNCTION public.reset_weekly_usage()
RETURNS integer AS $$
DECLARE
  affected_users integer;
BEGIN
  -- Reset weekly counters for all users
  UPDATE public.profiles 
  SET 
    challenges_weekly_used = 0,
    updated_at = now()
  WHERE challenges_weekly_used > 0;
  
  GET DIAGNOSTICS affected_users = ROW_COUNT;
  
  -- Log the reset operation
  INSERT INTO public.usage_log (user_id, plan, event_type, metadata)
  SELECT 
    id,
    plan,
    'weekly_reset',
    jsonb_build_object(
      'reset_type', 'weekly',
      'reset_date', now(),
      'affected_users', affected_users
    )
  FROM public.profiles
  WHERE id = (SELECT id FROM public.profiles LIMIT 1); -- Admin log entry
  
  RETURN affected_users;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to reset all usage counters (for testing/admin)
CREATE OR REPLACE FUNCTION public.reset_all_usage()
RETURNS integer AS $$
DECLARE
  affected_users integer;
BEGIN
  -- Reset all counters for all users
  UPDATE public.profiles 
  SET 
    questions_monthly_used = 0,
    challenges_weekly_used = 0,
    sprints_monthly_used = 0,
    last_usage_reset_date = now(),
    updated_at = now();
  
  GET DIAGNOSTICS affected_users = ROW_COUNT;
  
  -- Log the reset operation
  INSERT INTO public.usage_log (user_id, plan, event_type, metadata)
  SELECT 
    id,
    plan,
    'admin_reset',
    jsonb_build_object(
      'reset_type', 'all',
      'reset_date', now(),
      'affected_users', affected_users
    )
  FROM public.profiles
  WHERE id = (SELECT id FROM public.profiles LIMIT 1); -- Admin log entry
  
  RETURN affected_users;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get usage summary for a user
CREATE OR REPLACE FUNCTION public.get_user_usage_summary(target_user_id uuid)
RETURNS jsonb AS $$
DECLARE
  user_profile public.profiles%ROWTYPE;
  usage_summary jsonb;
  monthly_limit integer;
  weekly_limit integer;
  sprint_limit integer;
BEGIN
  -- Get user profile
  SELECT * INTO user_profile 
  FROM public.profiles 
  WHERE id = target_user_id;
  
  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'User not found');
  END IF;
  
  -- Set limits based on plan
  CASE user_profile.plan
    WHEN 'free' THEN
      monthly_limit := 1;
      weekly_limit := 1;
      sprint_limit := 1;
    WHEN 'pro' THEN
      monthly_limit := 20;
      weekly_limit := 5;
      sprint_limit := NULL; -- Unlimited
    WHEN 'team' THEN
      monthly_limit := NULL; -- Unlimited
      weekly_limit := NULL;  -- Unlimited
      sprint_limit := NULL;  -- Unlimited
  END CASE;
  
  -- Build usage summary
  usage_summary := jsonb_build_object(
    'user_id', user_profile.id,
    'plan', user_profile.plan,
    'ai_questions', jsonb_build_object(
      'used', user_profile.questions_monthly_used,
      'limit', monthly_limit,
      'remaining', CASE 
        WHEN monthly_limit IS NULL THEN NULL 
        ELSE monthly_limit - user_profile.questions_monthly_used 
      END
    ),
    'challenges', jsonb_build_object(
      'used', user_profile.challenges_weekly_used,
      'limit', weekly_limit,
      'remaining', CASE 
        WHEN weekly_limit IS NULL THEN NULL 
        ELSE weekly_limit - user_profile.challenges_weekly_used 
      END
    ),
    'sprints', jsonb_build_object(
      'used', user_profile.sprints_monthly_used,
      'limit', sprint_limit,
      'remaining', CASE 
        WHEN sprint_limit IS NULL THEN NULL 
        ELSE sprint_limit - user_profile.sprints_monthly_used 
      END
    ),
    'last_reset', user_profile.last_usage_reset_date,
    'subscription_started', user_profile.subscription_started_at
  );
  
  RETURN usage_summary;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;