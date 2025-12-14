import { dailySupabase } from './supabase-clients';
import { DatabaseSync } from './database-sync';
import { SkillSprintAPI } from './skill-sprint-api';

export interface SkillSprint {
  id: string;
  title: string;
  description: string;
  duration: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  skills: string[];
  week: number;
  xp_reward: number;
  created_at: string;
}

export interface SprintCompletion {
  id: string;
  user_id: string;
  sprint_id: string;
  session_id: string;
  answers: string[];
  reflection: string;
  score: number;
  completed_at: string;
}

export class SkillSprintsAPI {
  private static currentUserId: string | null = null;

  static async initializeUser(userId: string): Promise<void> {
    this.currentUserId = userId;
    console.log('🏃 [SPRINT API] User initialized:', userId);

    // Also initialize the new SkillSprintAPI
    await SkillSprintAPI.initializeUser(userId);
  }

  // Get all available skill sprints
  static async getAllSprints(): Promise<SkillSprint[]> {
    try {
      console.log('🔍 [SPRINTS API] Fetching all sprints...');
      
      // Use the proxy-based SkillSprintAPI exclusively
      try {
        const sprints = await SkillSprintAPI.getSprints();
        console.log('✅ [SPRINTS API] Received sprints from proxy API:', sprints.length);
        
        // Convert to the old format for backward compatibility
        if (sprints && sprints.length > 0) {
          return sprints.map(s => ({
            id: s.id,
            title: s.title,
            description: s.description || '',
            duration: s.duration || '45 min',
            difficulty: (s.difficulty || 'Intermediate') as any,
            skills: s.tags || [],
            week: s.week || 1,
            xp_reward: s.xp_reward || 150,
            created_at: s.created_at || new Date().toISOString()
          }));
        } else {
          console.warn('⚠️ [SPRINTS API] No sprints returned from proxy API');
          throw new Error('No sprints returned from API');
        }
      } catch (apiError) {
        console.error('❌ [SPRINTS API] Error using proxy API:', apiError);
        throw apiError; // Propagate error up
      }
    } catch (error) {
      console.error('💥 [SPRINTS API] Failed to get all sprints:', error);
      throw error; // Propagate error up
    }
  }

  // Get current week's sprint
  static async getCurrentWeekSprint(): Promise<SkillSprint | null> {
    try {
      // Use proxy API exclusively
      try {
        const sprints = await SkillSprintAPI.getSprints();
        if (sprints && sprints.length > 0) {
          // First try to find featured sprint
          const featured = sprints.find(s => s.is_featured);
          
          // If no featured sprint, try to find current week's sprint
          if (featured) {
            return {
              id: featured.id,
              title: featured.title,
              description: featured.description || '',
              duration: featured.duration || '45 min',
              difficulty: (featured.difficulty || 'Intermediate') as any,
              skills: featured.tags || [],
              week: featured.week || 1,
              xp_reward: featured.xp_reward || 150,
              created_at: featured.created_at || new Date().toISOString()
            };
          }
          
          // If no featured sprint, find current week's sprint
          const currentWeek = Math.ceil(new Date().getDate() / 7);
          const currentWeekSprint = sprints.find(s => s.week === currentWeek);
          
          if (currentWeekSprint) {
            return {
              id: currentWeekSprint.id,
              title: currentWeekSprint.title,
              description: currentWeekSprint.description || '',
              duration: currentWeekSprint.duration || '45 min',
              difficulty: (currentWeekSprint.difficulty || 'Intermediate') as any,
              skills: currentWeekSprint.tags || [],
              week: currentWeekSprint.week || 1,
              xp_reward: currentWeekSprint.xp_reward || 150,
              created_at: currentWeekSprint.created_at || new Date().toISOString()
            };
          }
        }
        return null;
      } catch (apiError) {
        console.error('❌ [SPRINTS API] Error using proxy API for current week sprint:', apiError);
        throw apiError;
      }
    } catch (error) {
      console.error('💥 [SPRINTS API] Failed to get current week sprint:', error);
      throw error;
    }
  }

  // Get sprint by ID
  static async getSprintById(sprintId: string): Promise<SkillSprint | null> {
    try {
      // Use proxy API exclusively
      try {
        const sprints = await SkillSprintAPI.getSprints();
        const sprint = sprints.find(s => s.id === sprintId);
        
        if (sprint) {
          return {
            id: sprint.id,
            title: sprint.title,
            description: sprint.description || '',
            duration: sprint.duration || '45 min',
            difficulty: (sprint.difficulty || 'Intermediate') as any,
            skills: sprint.tags || [],
            week: sprint.week || 1,
            xp_reward: sprint.xp_reward || 150,
            created_at: sprint.created_at || new Date().toISOString()
          };
        }
        return null;
      } catch (apiError) {
        console.error('❌ [SPRINTS API] Error using proxy API for getting sprint by ID:', apiError);
        throw apiError;
      }
    } catch (error) {
      console.error('💥 [SPRINTS API] Failed to get sprint by ID:', error);
      throw error;
    }
  }

  // Submit sprint completion
  static async submitSprintCompletion(
    sprintId: string,
    sessionId: string,
    answers: string[],
    reflection: string,
    score: number = 85
  ): Promise<{ success: boolean; xpEarned: number }> {
    if (!this.currentUserId) {
      throw new Error('User not initialized');
    }

    try {
      // Try new API first
      try {
        const response = await SkillSprintAPI.completeSprint(
          sprintId,
          sessionId,
          answers,
          reflection
        );
        
        if (response && response.success) {
          return {
            success: true,
            xpEarned: response.xp_earned || 150
          };
        }
        throw new Error('Completion failed: ' + (response?.message || 'Unknown error'));
      } catch (apiError) {
        console.error('❌ [SPRINTS API] Error using API for completing sprint:', apiError);
        throw apiError;
      }
    } catch (error) {
      console.error('💥 [SPRINTS API] Failed to submit sprint completion:', error);
      throw error;
    }
  }

  // Get user's sprint completions
  static async getUserSprintCompletions(userId?: string): Promise<SprintCompletion[]> {
    const targetUserId = userId || this.currentUserId;
    if (!targetUserId) {
      return [];
    }

    try {
      const { data, error } = await dailySupabase
        .from('user_sprint_completions')
        .select('*')
        .eq('user_id', targetUserId)
        .order('completed_at', { ascending: false });

      if (error) {
        console.error('❌ [SPRINTS API] Error fetching user sprint completions:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('💥 [SPRINTS API] Failed to get user sprint completions:', error);
      return [];
    }
  }

  // Check if user has completed specific sprint
  static async hasCompletedSprint(sprintId: string, userId?: string): Promise<boolean> {
    const targetUserId = userId || this.currentUserId;
    if (!targetUserId) {
      return false;
    }

    try {
      // Try new API first
      try {
        return await SkillSprintAPI.hasCompletedSprint(sprintId);
      } catch (newApiError) {
        console.error('❌ [SPRINTS API] Error using new API for checking completion, falling back to database:', newApiError);
      }

      const { data, error } = await dailySupabase
        .from('user_sprint_completions')
        .select('id')
        .eq('user_id', targetUserId)
        .eq('sprint_id', sprintId)
        .maybeSingle();

      return !error && data !== null;
    } catch (error) {
      console.error('💥 [SPRINTS API] Failed to check sprint completion:', error);
      return false;
    }
  }

  // Get enriched sprints with completion status
  static async getSprintsWithCompletionStatus(userId?: string): Promise<(SkillSprint & { completed: boolean; locked: boolean })[]> {
    const targetUserId = userId || this.currentUserId;
    
    try {
      // Use proxy API exclusively
      try {
        const sprints = await SkillSprintAPI.getSprints();
        const progress = await SkillSprintAPI.getUserProgress();
        
        // Convert to the expected format and add completion status
        return await Promise.all(sprints.map(async sprint => {
          const completed = await this.hasCompletedSprint(sprint.id, targetUserId);
          const currentWeek = Math.ceil(new Date().getDate() / 7);
          
          return {
            id: sprint.id,
            title: sprint.title,
            description: sprint.description || '',
            duration: sprint.duration || '45 min',
            difficulty: (sprint.difficulty || 'Intermediate') as any,
            skills: sprint.tags || [],
            week: sprint.week || 1,
            xp_reward: sprint.xp_reward || 150,
            created_at: sprint.created_at || new Date().toISOString(),
            completed,
            locked: (sprint.week || 1) > currentWeek
          };
        }));
      } catch (apiError) {
        console.error('❌ [SPRINTS API] Error using API for sprints with completion status:', apiError);
        throw apiError;
      }
    } catch (error) {
      console.error('💥 [SPRINTS API] Failed to get sprints with completion status:', error);
      throw error;
    }
  }

  // Get sprint statistics
  static async getSprintStatistics(sprintId: string): Promise<{
    totalParticipants: number;
    averageScore: number;
    completionRate: number;
  }> {
    try {
      const { data, error } = await dailySupabase
        .from('user_sprint_completions')
        .select('score')
        .eq('sprint_id', sprintId);

      if (error) {
        console.error('❌ [SPRINTS API] Error fetching sprint statistics:', error);
        return { totalParticipants: 0, averageScore: 0, completionRate: 0 };
      }

      const totalParticipants = data.length;
      const averageScore = totalParticipants > 0 
        ? data.reduce((sum, completion) => sum + completion.score, 0) / totalParticipants
        : 0;

      return {
        totalParticipants,
        averageScore: Math.round(averageScore),
        completionRate: totalParticipants > 0 ? 100 : 0 // Simplified calculation
      };

    } catch (error) {
      console.error('💥 [SPRINTS API] Failed to get sprint statistics:', error);
      return { totalParticipants: 0, averageScore: 0, completionRate: 0 };
    }
  }
}