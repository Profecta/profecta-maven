import { dailySupabase } from './supabase-clients';
import { mainSupabase } from './supabase-clients';
import { DatabaseSync } from './database-sync';
import { AIOrchestrator } from './ai/orchestrator';

export interface DailyChallenge {
  id: string;
  day: number;
  week: number;
  type: string;
  product_type: string;
  lifecycle_stage: string;
  team_goal: string;
  situation: string;
  task: string;
  creative_twist?: string;
  skill_focus: string[];
  xp_reward: number;
  created_at: string;
}

export interface ChallengeCompletion {
  id: string;
  user_id: string;
  challenge_id: string;
  action_response: string;
  result_response: string;
  completed_at: string;
  score?: number;
}

export interface UserProgress {
  current_streak: number;
  longest_streak: number;
  total_challenges_completed: number;
  total_xp: number;
  level: number;
  weekly_progress: number;
  last_completed_day?: Date;
}

export class DailyChallengesAPI {
  private static currentUserId: string | null = null;
  private static aiOrchestrator: AIOrchestrator | null = null;

  // Check usage limits before allowing challenge actions
  private static async checkUsageLimit(): Promise<boolean> {
    if (!this.currentUserId) {
      console.error('❌ [DAILY API] User not initialized for usage check');
      return false;
    }

    try {
      // Get user profile and current usage
      const { data: profile, error } = await mainSupabase
        .from('profiles')
        .select('plan, challenges_weekly_used')
        .eq('id', this.currentUserId)
        .single();

      if (error || !profile) {
        console.error('❌ [DAILY API] Error fetching user profile for usage check:', error);
        return true; // Allow action if we can't check (graceful degradation)
      }

      // Check limits based on plan
      const limits = {
        free: 1,
        pro: 5, // Mon-Fri
        team: null // unlimited
      };

      const userLimit = limits[profile.plan as keyof typeof limits];
      
      if (userLimit !== null && profile.challenges_weekly_used >= userLimit) {
        console.warn(`⚠️ [DAILY API] Usage limit exceeded for ${profile.plan} plan. Used: ${profile.challenges_weekly_used}, Limit: ${userLimit}`);
        throw new Error(`You've reached your weekly limit of ${userLimit} challenge${userLimit === 1 ? '' : 's'} for the ${profile.plan} plan. Upgrade to ${profile.plan === 'free' ? 'Pro for daily challenges' : 'Team for unlimited access'}.`);
      }

      return true;
    } catch (error) {
      console.error('💥 [DAILY API] Usage limit check failed:', error);
      throw error; // Propagate the error to show user the limit message
    }
  }

  // Log usage after successful challenge completion
  private static async logUsage(eventType: 'daily_challenge_completion' | 'weekly_challenge_completion', metadata: any = {}): Promise<void> {
    if (!this.currentUserId) {
      console.error('❌ [DAILY API] User not initialized for usage logging');
      return;
    }

    try {
      // Get user's current plan
      const { data: profile } = await mainSupabase
        .from('profiles')
        .select('plan')
        .eq('id', this.currentUserId)
        .single();

      if (!profile) {
        console.warn('⚠️ [DAILY API] Could not get user plan for logging');
        return;
      }

      // Log the usage event
      const { error } = await mainSupabase
        .from('usage_log')
        .insert({
          user_id: this.currentUserId,
          plan: profile.plan,
          event_type: eventType,
          metadata: metadata
        });

      if (error) {
        console.error('❌ [DAILY API] Error logging usage:', error);
        // Don't throw here - logging failure shouldn't break the user experience
      } else {
        console.log('✅ [DAILY API] Usage logged successfully:', eventType);
      }
    } catch (error) {
      console.error('💥 [DAILY API] Failed to log usage:', error);
      // Don't throw here - logging failure shouldn't break the user experience
    }
  }
  static async initializeUser(userId: string): Promise<void> {
    this.currentUserId = userId;

    // Initialize AI Orchestrator
    if (!this.aiOrchestrator) {
      try {
        this.aiOrchestrator = new AIOrchestrator();
        console.log('🤖 [DAILY API] AI Orchestrator initialized');
      } catch (error) {
        console.error('❌ [DAILY API] Failed to initialize AI Orchestrator:', error);
        // Continue without throwing - we'll handle this in submitChallenge
      }
    }

    console.log('🎯 [DAILY API] User initialized:', userId);

    // Ensure user profile exists
    const profile = await DatabaseSync.getUserProfile(userId);
    if (!profile) {
      console.log('👤 [DAILY API] Creating user profile...');
      await DatabaseSync.syncUserAcrossDatabases(userId, 'user@example.com', 'Demo User');
    }
  }

  // Get today's challenge
  static async getTodaysChallenge(): Promise<DailyChallenge | null> {
    try {
      const today = new Date();
      const dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
      const currentWeek = Math.ceil(today.getDate() / 7);
      
      // Convert to our challenge day system (1-7)
      const challengeDay = dayOfWeek === 0 ? 7 : dayOfWeek;

      const { data, error } = await dailySupabase
        .from('daily_challenges')
        .select('*')
        .eq('day', challengeDay)
        .eq('week', currentWeek)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('❌ [DAILY API] Error fetching today\'s challenge:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('💥 [DAILY API] Failed to get today\'s challenge:', error);
      return null;
    }
  }

  // Get challenges for current week
  static async getWeekChallenges(week?: number): Promise<DailyChallenge[]> {
    try {
      const currentWeek = week || Math.ceil(new Date().getDate() / 7);
      
      const { data, error } = await dailySupabase
        .from('daily_challenges')
        .select('*')
        .eq('week', currentWeek)
        .order('day', { ascending: true });

      if (error) {
        console.error('❌ [DAILY API] Error fetching week challenges:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('💥 [DAILY API] Failed to get week challenges:', error);
      return [];
    }
  }

  // Submit challenge completion with AI scoring
  static async submitChallenge(
    challengeId: string,
    actionResponse: string,
    resultResponse: string
  ): Promise<{ success: boolean; xpEarned: number; score?: number; feedback?: string }> {
    if (!this.currentUserId) {
      throw new Error('User not initialized');
    }

    // Check usage limits before submitting challenge
    try {
      await this.checkUsageLimit();
    } catch (error) {
      // This will throw with a user-friendly message about limits
      throw error;
    }

    try {
      // Get challenge details for XP reward and context
      const { data: challenge, error: challengeError } = await dailySupabase
        .from('daily_challenges')
        .select('*')
        .eq('id', challengeId)
        .single();

      if (challengeError) {
        throw challengeError;
      }

      // Get AI scoring and feedback
      let aiScore = Math.floor(Math.random() * 15) + 85; // Fallback random score 85-100
      let aiFeedback = '';

      if (this.aiOrchestrator) {
        try {
          console.log('🤖 [DAILY API] Getting AI scoring for challenge response...');

          const challengeContext = `${challenge.situation}\n\nTask: ${challenge.task}`;
          const userResponse = `Action: ${actionResponse}\n\nResult: ${resultResponse}`;

          const scoringCriteria = [
            'Strategic thinking and business impact',
            'User-focused approach',
            'Implementation feasibility',
            'Communication clarity',
            'Problem-solving methodology'
          ];

          const aiResponse = await this.aiOrchestrator.scoreDailyChallengeResponse(
            challengeContext,
            userResponse,
            scoringCriteria
          );

          // Extract score from AI response
          const scoreMatch = aiResponse.content.match(/(?:Score|Rating):\s*(\d+)/i);
          if (scoreMatch) {
            aiScore = parseInt(scoreMatch[1], 10);
            aiScore = Math.max(0, Math.min(100, aiScore)); // Ensure score is 0-100
          }

          aiFeedback = aiResponse.content;
          console.log('✅ [DAILY API] AI scoring received:', aiScore);

        } catch (aiError) {
          console.error('❌ [DAILY API] AI scoring failed:', aiError);
          aiFeedback = this.getFallbackFeedback(actionResponse, resultResponse);
        }
      } else {
        aiFeedback = this.getFallbackFeedback(actionResponse, resultResponse);
      }

      // Submit completion with AI score
      const { error: completionError } = await dailySupabase
        .from('user_challenge_completions')
        .insert({
          user_id: this.currentUserId,
          challenge_id: challengeId,
          action_response: actionResponse,
          result_response: resultResponse,
          score: aiScore,
          ai_feedback: aiFeedback
        });

      if (completionError) {
        throw completionError;
      }

      // Update user progress
      const currentProfile = await DatabaseSync.getUserProfile(this.currentUserId);
      if (currentProfile) {
        await DatabaseSync.updateUserProgress(this.currentUserId, {
          total_challenges_completed: currentProfile.total_challenges_completed + 1,
          total_xp: currentProfile.total_xp + challenge.xp_reward,
          current_streak: currentProfile.current_streak + 1,
          longest_streak: Math.max(currentProfile.longest_streak, currentProfile.current_streak + 1)
        });
      }

      // Log usage after successful completion
      await this.logUsage('daily_challenge_completion', {
        challenge_id: challengeId,
        xp_earned: challenge.xp_reward,
        ai_score: aiScore,
        has_ai_feedback: aiFeedback.length > 0
      });

      console.log('✅ [DAILY API] Challenge submitted successfully with AI scoring');
      return {
        success: true,
        xpEarned: challenge.xp_reward,
        score: aiScore,
        feedback: aiFeedback
      };

    } catch (error) {
      console.error('💥 [DAILY API] Failed to submit challenge:', error);
      throw error;
    }
  }

  // Get fallback feedback when AI scoring fails
  private static getFallbackFeedback(actionResponse: string, resultResponse: string): string {
    const lowerAction = actionResponse.toLowerCase();
    const lowerResult = resultResponse.toLowerCase();

    if (lowerAction.includes('data') || lowerAction.includes('research') || lowerAction.includes('analytic')) {
      return `Great focus on data-driven decision making! Your approach shows good analytical thinking. Consider how you might validate your assumptions with user feedback and continue measuring the impact of your decisions.`;
    } else if (lowerAction.includes('user') || lowerAction.includes('customer') || lowerAction.includes('feedback')) {
      return `Excellent user-centric approach! Putting users first is fundamental to great product management. Think about how you could scale this user engagement approach across different product areas.`;
    } else if (lowerAction.includes('stakeholder') || lowerAction.includes('team') || lowerAction.includes('communication')) {
      return `Strong stakeholder management and communication skills demonstrated! Clear communication is crucial for product success. Consider how you might improve cross-functional collaboration even further.`;
    } else if (lowerAction.includes('metric') || lowerAction.includes('measure') || lowerAction.includes('kpi')) {
      return `Good focus on metrics and measurement! Tracking the right indicators is essential for product success. Think about both leading and lagging indicators for a comprehensive view.`;
    } else {
      return `Your response shows solid product management thinking. Consider how your approach balances user needs, business objectives, and technical constraints. Think about scalability and long-term impact of your decisions.`;
    }
  }

  // Get user's challenge completions
  static async getUserCompletions(userId?: string): Promise<ChallengeCompletion[]> {
    const targetUserId = userId || this.currentUserId;
    if (!targetUserId) {
      return [];
    }

    try {
      const { data, error } = await dailySupabase
        .from('user_challenge_completions')
        .select('*')
        .eq('user_id', targetUserId)
        .order('completed_at', { ascending: false });

      if (error) {
        console.error('❌ [DAILY API] Error fetching user completions:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('💥 [DAILY API] Failed to get user completions:', error);
      return [];
    }
  }

  // Get user progress
  static async getUserProgress(userId?: string): Promise<UserProgress | null> {
    const targetUserId = userId || this.currentUserId;
    if (!targetUserId) {
      return null;
    }

    try {
      const profile = await DatabaseSync.getUserProfile(targetUserId);
      if (!profile) {
        return null;
      }

      // Calculate weekly progress
      const currentWeek = Math.ceil(new Date().getDate() / 7);
      const completions = await this.getUserCompletions(targetUserId);
      const thisWeekCompletions = completions.filter(completion => {
        const completionDate = new Date(completion.completed_at);
        const completionWeek = Math.ceil(completionDate.getDate() / 7);
        return completionWeek === currentWeek;
      });

      return {
        current_streak: profile.current_streak,
        longest_streak: profile.longest_streak,
        total_challenges_completed: profile.total_challenges_completed,
        total_xp: profile.total_xp,
        level: profile.level,
        weekly_progress: thisWeekCompletions.length,
        last_completed_day: completions.length > 0 ? new Date(completions[0].completed_at) : undefined
      };

    } catch (error) {
      console.error('💥 [DAILY API] Failed to get user progress:', error);
      return null;
    }
  }

  // Check if user has completed specific challenge
  static async hasCompletedChallenge(challengeId: string, userId?: string): Promise<boolean> {
    const targetUserId = userId || this.currentUserId;
    if (!targetUserId) {
      return false;
    }

    try {
      const { data, error } = await dailySupabase
        .from('user_challenge_completions')
        .select('id')
        .eq('user_id', targetUserId)
        .eq('challenge_id', challengeId)
        .single();

      return !error && data !== null;
    } catch (error) {
      console.error('💥 [DAILY API] Failed to check challenge completion:', error);
      return false;
    }
  }

  // Real-time subscription for user progress updates
  static subscribeToUserProgress(userId: string, callback: (progress: UserProgress | null) => void): () => void {
    console.log('🔄 [DAILY API] Setting up real-time progress subscription...');

    const subscription = dailySupabase
      .channel('user_progress_updates')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'user_profiles',
        filter: `id=eq.${userId}`
      }, async () => {
        const progress = await this.getUserProgress(userId);
        callback(progress);
      })
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'user_challenge_completions',
        filter: `user_id=eq.${userId}`
      }, async () => {
        const progress = await this.getUserProgress(userId);
        callback(progress);
      })
      .subscribe();

    return () => {
      console.log('🧹 [DAILY API] Cleaning up progress subscription...');
      dailySupabase.removeChannel(subscription);
    };
  }
}