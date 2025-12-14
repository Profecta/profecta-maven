import { useState, useEffect, useCallback } from 'react';
import { mainSupabase } from '../lib/supabase-clients';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  plan: 'free' | 'pro' | 'team';
  subscription_started_at: string;
  subscription_ends_at?: string;
  stripe_customer_id?: string;
  stripe_subscription_id?: string;
  last_login_at?: string;
  job_role?: string;
  company_name?: string;
  industry?: string;
  company_size?: string;
  avatar_url?: string;
  timezone?: string;
  marketing_opt_in: boolean;
  questions_monthly_used: number;
  challenges_weekly_used: number;
  sprints_monthly_used: number;
  last_usage_reset_date: string;
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface UsageLimits {
  ai_questions: {
    used: number;
    limit: number | null;
    remaining: number | null;
    canUse: boolean;
  };
  challenges: {
    used: number;
    limit: number | null;
    remaining: number | null;
    canUse: boolean;
  };
  sprints: {
    used: number;
    limit: number | null;
    remaining: number | null;
    canUse: boolean;
  };
}

export interface PlanFeatures {
  name: string;
  ai_questions_monthly: number | null;
  challenges_weekly: number | null;
  sprints_monthly: number | null;
  framework_access: 'limited' | 'full';
  priority_support: boolean;
  team_features: boolean;
}

const PLAN_FEATURES: Record<string, PlanFeatures> = {
  free: {
    name: 'Free',
    ai_questions_monthly: 1,
    challenges_weekly: 1,
    sprints_monthly: 1,
    framework_access: 'limited',
    priority_support: false,
    team_features: false
  },
  pro: {
    name: 'Pro',
    ai_questions_monthly: 200,
    challenges_weekly: 5, // Mon-Fri
    sprints_monthly: null, // Unlimited
    framework_access: 'full',
    priority_support: true,
    team_features: false
  },
  team: {
    name: 'Team',
    ai_questions_monthly: null, // Unlimited
    challenges_weekly: null, // Unlimited
    sprints_monthly: null, // Unlimited
    framework_access: 'full',
    priority_support: true,
    team_features: true
  }
};

export const useSubscription = (user: any, authLoading: boolean) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Calculate usage limits based on profile and plan
  const calculateUsageLimits = useCallback((userProfile: UserProfile): UsageLimits => {
    const planFeatures = PLAN_FEATURES[userProfile.plan];
    
    return {
      ai_questions: {
        used: userProfile.questions_monthly_used,
        limit: planFeatures.ai_questions_monthly,
        remaining: planFeatures.ai_questions_monthly 
          ? planFeatures.ai_questions_monthly - userProfile.questions_monthly_used 
          : null,
        canUse: planFeatures.ai_questions_monthly 
          ? userProfile.questions_monthly_used < planFeatures.ai_questions_monthly 
          : true
      },
      challenges: {
        used: userProfile.challenges_weekly_used,
        limit: planFeatures.challenges_weekly,
        remaining: planFeatures.challenges_weekly 
          ? planFeatures.challenges_weekly - userProfile.challenges_weekly_used 
          : null,
        canUse: planFeatures.challenges_weekly 
          ? userProfile.challenges_weekly_used < planFeatures.challenges_weekly 
          : true
      },
      sprints: {
        used: userProfile.sprints_monthly_used,
        limit: planFeatures.sprints_monthly,
        remaining: planFeatures.sprints_monthly 
          ? planFeatures.sprints_monthly - userProfile.sprints_monthly_used 
          : null,
        canUse: planFeatures.sprints_monthly 
          ? userProfile.sprints_monthly_used < planFeatures.sprints_monthly 
          : true
      }
    };
  }, []);

  // Fetch user profile from database
  const fetchProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await mainSupabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (fetchError) {
        if (fetchError.code === '42P01') {
          console.warn('⚠️ [SUBSCRIPTION] Profiles table does not exist, using default profile');
          // Create a default profile object
          setProfile({
            id: user.id,
            email: user.email || '',
            full_name: user.full_name || '',
            plan: 'free',
            subscription_started_at: new Date().toISOString(),
            marketing_opt_in: false,
            questions_monthly_used: 0,
            challenges_weekly_used: 0,
            sprints_monthly_used: 0,
            last_usage_reset_date: new Date().toISOString(),
            metadata: {},
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
          return;
        } else {
          console.error('Error fetching profile:', fetchError);
          setError('Failed to load user profile');
          return;
        }
      }

      if (data) {
        setProfile(data);
      } else {
        // No profile found, create default
        console.log('📝 [SUBSCRIPTION] No profile found, using default');
        setProfile({
          id: user.id,
          email: user.email || '',
          full_name: user.full_name || '',
          plan: 'free',
          subscription_started_at: new Date().toISOString(),
          marketing_opt_in: false,
          questions_monthly_used: 0,
          challenges_weekly_used: 0,
          sprints_monthly_used: 0,
          last_usage_reset_date: new Date().toISOString(),
          metadata: {},
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
      }
    } catch (err) {
      console.error('Exception fetching profile:', err);
      setError('Failed to load user profile');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Log usage event (this will trigger limit checks via database trigger)
  const logUsage = useCallback(async (
    eventType: 'ai_question' | 'skill_sprint_start' | 'skill_sprint_completion' | 'daily_challenge_completion' | 'weekly_challenge_completion' | 'framework_access',
    metadata: Record<string, any> = {}
  ): Promise<{ success: boolean; error?: string }> => {
    if (!user || !profile) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const { error: logError } = await mainSupabase
        .from('usage_log')
        .insert({
          user_id: user.id,
          event_type: eventType,
          metadata: metadata
        });

      if (logError) {
        console.error('Error logging usage:', logError);
        return { success: false, error: logError.message };
      }

      // Refresh profile to get updated usage counters
      await fetchProfile();
      
      return { success: true };
    } catch (err) {
      console.error('Exception logging usage:', err);
      return { success: false, error: 'Failed to log usage' };
    }
  }, [user, profile, fetchProfile]);

  // Check if user can perform an action before they do it
  const canPerformAction = useCallback((
    actionType: 'ai_question' | 'challenge' | 'sprint'
  ): { canPerform: boolean; reason?: string } => {
    if (!profile) {
      return { canPerform: false, reason: 'Profile not loaded' };
    }

    const limits = calculateUsageLimits(profile);
    
    switch (actionType) {
      case 'ai_question':
        if (!limits.ai_questions.canUse) {
          return {
            canPerform: false,
            reason: `You've reached your monthly limit of ${limits.ai_questions.limit} AI questions. Upgrade to Pro for 20 questions/month or Team for unlimited access.`
          };
        }
        break;
      
      case 'challenge':
        if (!limits.challenges.canUse) {
          return {
            canPerform: false,
            reason: `You've reached your weekly limit of ${limits.challenges.limit} challenges. Upgrade to Pro for daily challenges or Team for unlimited access.`
          };
        }
        break;
      
      case 'sprint':
        if (!limits.sprints.canUse) {
          return {
            canPerform: false,
            reason: `You've reached your monthly limit of ${limits.sprints.limit} skill sprint. Upgrade to Pro or Team for unlimited access.`
          };
        }
        break;
    }
    
    return { canPerform: true };
  }, [profile, calculateUsageLimits]);

  // Update user profile
  const updateProfile = useCallback(async (updates: Partial<UserProfile>): Promise<{ success: boolean; error?: string }> => {
    if (!user) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const { error: updateError } = await mainSupabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id);

      if (updateError) {
        console.error('Error updating profile:', updateError);
        return { success: false, error: updateError.message };
      }

      // Refresh profile
      await fetchProfile();
      
      return { success: true };
    } catch (err) {
      console.error('Exception updating profile:', err);
      return { success: false, error: 'Failed to update profile' };
    }
  }, [user, fetchProfile]);

  // Get usage summary
  const getUsageSummary = useCallback(async (): Promise<any> => {
    if (!user) return null;

    try {
      const { data, error } = await mainSupabase
        .rpc('get_user_usage_summary', { target_user_id: user.id });

      if (error) {
        console.error('Error getting usage summary:', error);
        return null;
      }

      return data;
    } catch (err) {
      console.error('Exception getting usage summary:', err);
      return null;
    }
  }, [user]);

  // Initialize profile fetch when user changes
  useEffect(() => {
    if (!authLoading) {
      fetchProfile();
    }
  }, [user, authLoading, fetchProfile]);

  // Subscribe to profile changes
  useEffect(() => {
    if (!user) return;

    const subscription = mainSupabase
      .channel('profile_changes')
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'profiles',
        filter: `id=eq.${user.id}`
      }, () => {
        fetchProfile();
      })
      .subscribe();

    return () => {
      mainSupabase.removeChannel(subscription);
    };
  }, [user, fetchProfile]);

  const usageLimits = profile ? calculateUsageLimits(profile) : null;
  const planFeatures = profile ? PLAN_FEATURES[profile.plan] : null;

  return {
    profile,
    usageLimits,
    planFeatures,
    loading: loading || authLoading,
    error,
    logUsage,
    canPerformAction,
    updateProfile,
    getUsageSummary,
    fetchProfile
  };
};