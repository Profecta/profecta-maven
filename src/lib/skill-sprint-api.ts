import { dailySupabase } from './supabase-clients';
import { mainSupabase } from './supabase-clients';
import { DatabaseSync } from './database-sync';

const MINIMUM_SPRINT_QUESTIONS = 3;

// Sprint types
export interface SkillSprint {
  id: string;
  title: string;
  description?: string;
  duration?: string;
  difficulty?: string;
  tags?: string[];
  week?: number;
  xp_reward?: number;
  created_at?: string;
  is_featured?: boolean;
}

export interface SprintData {
  id: string;
  title: string;
  scenario: string;
  skills_tagged: string[];
  difficulty: string;
  steps: any[];
  xp_reward?: number;
  is_featured: boolean;
  description?: string;
  duration?: string;
}

export interface SprintCertificate {
  xpEarned: number;
  badge: string;
  level: string;
  downloadLink?: string;
}

export class SkillSprintAPI {
  private static currentUserId: string | null = null;
  private static webhookUrl: string = import.meta.env.VITE_SKILL_SPRINT_PROXY_URL || 
    'https://zdphffsyqqpgypduhcym.supabase.co/functions/v1/skill-sprint-proxy';
  private static supabaseAnonKey: string = import.meta.env.VITE_SUPABASE_DAILY_ANON_KEY || '';
  private static completionWebhookUrl: string = 'https://profecta.app.n8n.cloud/webhook/skill-sprint-agent';

  // Check usage limits before allowing sprint actions
  private static async checkUsageLimit(eventType: 'skill_sprint_start' | 'skill_sprint_completion'): Promise<boolean> {
    if (!this.currentUserId) {
      console.error('❌ [SPRINT API] User not initialized for usage check');
      return false;
    }

    try {
      // Get user profile and current usage
      const { data: profile, error } = await mainSupabase
        .from('profiles')
        .select('plan, sprints_monthly_used')
        .eq('id', this.currentUserId)
        .single();

      if (error || !profile) {
        console.error('❌ [SPRINT API] Error fetching user profile for usage check:', error);
        return true; // Allow action if we can't check (graceful degradation)
      }

      // Check limits based on plan
      const limits = {
        free: 1,
        pro: null, // unlimited
        team: null // unlimited
      };

      const userLimit = limits[profile.plan as keyof typeof limits];
      
      if (userLimit !== null && profile.sprints_monthly_used >= userLimit) {
        console.warn(`⚠️ [SPRINT API] Usage limit exceeded for ${profile.plan} plan. Used: ${profile.sprints_monthly_used}, Limit: ${userLimit}`);
        throw new Error(`You've reached your monthly limit of ${userLimit} skill sprint${userLimit === 1 ? '' : 's'} for the ${profile.plan} plan. Upgrade to Pro for unlimited access.`);
      }

      return true;
    } catch (error) {
      console.error('💥 [SPRINT API] Usage limit check failed:', error);
      throw error; // Propagate the error to show user the limit message
    }
  }

  // Log usage after successful action
  private static async logUsage(eventType: 'skill_sprint_start' | 'skill_sprint_completion', metadata: any = {}): Promise<void> {
    if (!this.currentUserId) {
      console.error('❌ [SPRINT API] User not initialized for usage logging');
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
        console.warn('⚠️ [SPRINT API] Could not get user plan for logging');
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
        console.error('❌ [SPRINT API] Error logging usage:', error);
        // Don't throw here - logging failure shouldn't break the user experience
      } else {
        console.log('✅ [SPRINT API] Usage logged successfully:', eventType);
      }
    } catch (error) {
      console.error('💥 [SPRINT API] Failed to log usage:', error);
      // Don't throw here - logging failure shouldn't break the user experience
    }
  }
  static async initializeUser(userId: string): Promise<void> {
    this.currentUserId = userId;
    console.log('🏃 [SPRINT API] User initialized:', userId);
  }

  static async getSprints(): Promise<SkillSprint[]> {
    try {
      console.log('🔍 [SPRINT API] Fetching sprints via proxy endpoint...');
      
      // First try to get sprints from the metadata table
      try {
        console.log('🔍 [SPRINT API] Trying to fetch sprints from skill_sprint_metadata table...');
        const { data: metadataSprints, error: metadataError } = await dailySupabase
          .from('skill_sprint_metadata')
          .select('*')
          .order('created_at', { ascending: false });
          
        if (!metadataError && metadataSprints && metadataSprints.length > 0) {
          console.log('✅ [SPRINT API] Successfully fetched sprints from skill_sprint_metadata:', metadataSprints.length);
          return metadataSprints.map(sprint => ({
            id: sprint.id,
            title: sprint.title,
            description: sprint.description || sprint.type || '',
            duration: sprint.duration || '45 min',
            difficulty: sprint.category || 'Intermediate',
            tags: sprint.tags || [],
            week: new Date(sprint.created_at).getWeek?.() || Math.floor(Math.random() * 5) + 1,
            xp_reward: 150,
            created_at: sprint.created_at,
            is_featured: sprint.enabled
          }));
        } else {
          console.log('⚠️ [SPRINT API] No sprints found in skill_sprint_metadata or error occurred:', metadataError);
        }
      } catch (dbError) {
        console.error('❌ [SPRINT API] Error fetching from skill_sprint_metadata:', dbError);
      }
      
      // If metadata table fetch fails, try the webhook
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      if (this.supabaseAnonKey) {
        headers['Authorization'] = `Bearer ${this.supabaseAnonKey}`;
      }
      
      // STANDARDIZED: Using "get_next_sprint" instead of "get_sprints"
      const payload = {
        action: 'get_next_sprint',
        user_id: this.currentUserId || 'anonymous',
        name: 'Functions' // Required for validation
      };

      console.log('📤 [SPRINT API] Sending payload to proxy:', payload);
      
      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        console.error('❌ [SPRINT API] HTTP error from proxy:', response.status, response.statusText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Get the response as text first for debugging
      const responseText = await response.text();
      console.log('🔍 [SPRINT API] Raw proxy response:', responseText);
      
      // Parse the response text as JSON
      let data;
      try {
        data = JSON.parse(responseText);
        console.log('✅ [SPRINT API] Successfully parsed JSON response');
      } catch (e) {
        console.error('❌ [SPRINT API] Failed to parse JSON response:', e);
        throw new Error('Invalid JSON response from webhook');
      }
      
      // Handle various response formats
      if (Array.isArray(data)) {
        return data;
      } else if (data.sprints && Array.isArray(data.sprints)) {
        return data.sprints;
      } else if (data.data && Array.isArray(data.data)) {
        return data.data;
      } else if (data.error) {
        throw new Error(`API Error: ${data.error}`);
      } else {
        console.warn('⚠️ [SPRINT API] Unexpected response format:', data);
        throw new Error('Unexpected response format from API');
      }
    } catch (error) {
      console.error('💥 [SPRINT API] Failed to get sprints:', error);
      
      // In case of error, throw it up to be handled by the component
      throw error;
    }
  }

  static async startSprint(sprintId: string): Promise<SprintData | null> {
    if (!this.currentUserId) {
      console.error('❌ [SPRINT API] User not initialized');
      throw new Error('User not initialized');
    }

    // Check usage limits before starting sprint
    try {
      await this.checkUsageLimit('skill_sprint_start');
    } catch (error) {
      // This will throw with a user-friendly message about limits
      throw error;
    }

    try {
      console.log('🚀 [SPRINT API] Starting sprint:', sprintId);
      
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      if (this.supabaseAnonKey) {
        headers['Authorization'] = `Bearer ${this.supabaseAnonKey}`;
      }
      
      // STANDARDIZED: Using "start_sprint" (already correct)
      const payload = {
        action: 'start_sprint',
        user_id: this.currentUserId,
        sprint_id: sprintId,
        name: 'Functions' // Required for validation
      };

      console.log('📤 [SPRINT API] Sending payload:', payload);

      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        console.error('❌ [SPRINT API] HTTP error from proxy:', response.status, response.statusText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Get the response as text first for debugging
      const responseText = await response.text();
      console.log('🔍 [SPRINT API] Raw response:', responseText);
      
      // Parse the response
      let data;
      try {
        data = JSON.parse(responseText);
        console.log('✅ [SPRINT API] Successfully parsed sprint data');
      } catch (e) {
        console.error('❌ [SPRINT API] Failed to parse JSON response:', e);
        throw new Error('Invalid JSON response from webhook');
      }

      console.log('✅ [SPRINT API] Successfully started sprint:', data);
      
      // Log usage after successful start
      await this.logUsage('skill_sprint_start', {
        sprint_id: sprintId,
        title: data.title
      });
      
      // Ensure the sprint has at least the minimum number of questions
      
      // Format title if needed
      if (data.title && !data.title.toLowerCase().includes('challenge') && !data.title.toLowerCase().includes('sprint')) {
        data.title = `${data.title} Challenge`;
      } else if (!data.title) {
        data.title = 'Skill Sprint Challenge';
      }
      
      if (data.steps && Array.isArray(data.steps) && data.steps.length < MINIMUM_SPRINT_QUESTIONS) {
        console.log(`⚠️ [SPRINT API] Sprint has fewer than ${MINIMUM_SPRINT_QUESTIONS} questions, adding default questions`);
        
        // Add additional questions to meet the minimum
        const defaultQuestions = [
          {
            id: 1,
            question: 'What approach would you take first to address this challenge?',
            options: [
              'Use a data-driven framework',
              'Conduct user research',
              'Consult with stakeholders',
              'Analyze competitive landscape'
            ]
          },
          {
            id: 2,
            question: 'What key information would you need to make a good decision?',
            options: [
              'User behavior metrics',
              'Market research',
              'Business objectives',
              'Technical constraints'
            ]
          },
          {
            id: 3,
            question: 'How would you communicate your decision to stakeholders?',
            options: [
              'Data-backed presentation',
              'One-on-one conversations',
              'Written documentation',
              'Interactive workshop'
            ]
          }
        ];
        
        // Use existing questions where available, then add defaults as needed
        const currentSteps = Array.isArray(data.steps) ? data.steps : [];
        const additionalSteps = [];
        
        for (let i = currentSteps.length; i < MINIMUM_SPRINT_QUESTIONS; i++) {
          // Use the default question template but with the correct ID
          const defaultQuestion = {...defaultQuestions[i % defaultQuestions.length]};
          defaultQuestion.id = i + 1;
          additionalSteps.push(defaultQuestion);
        }
        
        // Combine existing and new steps
        data.steps = [...currentSteps, ...additionalSteps];
      }
      
      return data;
    } catch (error) {
      console.error('💥 [SPRINT API] Failed to start sprint:', error);
      // Throw the error to be handled by the component
      throw error;
    }
  }

  static async submitAnswer(
    sprintId: string,
    sessionId: string,
    questionId: number,
    answer: string
  ): Promise<any> {
    if (!this.currentUserId) {
      console.error('❌ [SPRINT API] User not initialized');
      throw new Error('User not initialized');
    }

    try {
      console.log('🚀 [SPRINT API] Submitting answer:', { sprintId, questionId, answer });
      
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      if (this.supabaseAnonKey) {
        headers['Authorization'] = `Bearer ${this.supabaseAnonKey}`;
      }
      
      // STANDARDIZED: Using "continue_sprint" instead of "submit_answer"
      const payload = {
        action: 'continue_sprint',
        user_id: this.currentUserId,
        sprint_id: sprintId,
        session_id: sessionId,
        question_id: questionId,
        answer: answer,
        prompt: 'submit_answer', // Include original action as prompt
        name: 'Functions' // Required for validation
      };

      console.log('📤 [SPRINT API] Sending payload:', payload);

      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        console.error('❌ [SPRINT API] HTTP error from proxy:', response.status, response.statusText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Get the response as text first for debugging
      const responseText = await response.text();
      console.log('🔍 [SPRINT API] Raw response:', responseText);
      
      // Parse the response
      let data;
      try {
        data = JSON.parse(responseText);
        console.log('✅ [SPRINT API] Successfully parsed answer response');
      } catch (e) {
        console.error('❌ [SPRINT API] Failed to parse JSON response:', e);
        throw new Error('Invalid JSON response from webhook');
      }

      console.log('✅ [SPRINT API] Successfully submitted answer:', data);
      return data;
    } catch (error) {
      console.error('💥 [SPRINT API] Failed to submit answer:', error);
      // Throw the error to be handled by the component
      throw error;
    }
  }

  static async submitReflection(
    sprintId: string,
    sessionId: string,
    reflection: string,
    answers: string[]
  ): Promise<any> {
    if (!this.currentUserId) {
      console.error('❌ [SPRINT API] User not initialized');
      throw new Error('User not initialized');
    }

    try {
      console.log('🚀 [SPRINT API] Submitting reflection:', { sprintId, reflection });
      
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      if (this.supabaseAnonKey) {
        headers['Authorization'] = `Bearer ${this.supabaseAnonKey}`;
      }
      
      // STANDARDIZED: Using "continue_sprint" instead of "submit_reflection"
      const payload = {
        action: 'continue_sprint',
        user_id: this.currentUserId,
        sprint_id: sprintId,
        session_id: sessionId,
        reflection: reflection,
        answers: answers,
        prompt: 'submit_reflection', // Include original action as prompt
        name: 'Functions' // Required for validation
      };

      console.log('📤 [SPRINT API] Sending payload:', payload);

      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        console.error('❌ [SPRINT API] HTTP error from proxy:', response.status, response.statusText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Get the response as text first for debugging
      const responseText = await response.text();
      console.log('🔍 [SPRINT API] Raw response:', responseText);
      
      // Parse the response
      let data;
      try {
        data = JSON.parse(responseText);
        console.log('✅ [SPRINT API] Successfully parsed reflection response');
      } catch (e) {
        console.error('❌ [SPRINT API] Failed to parse JSON response:', e);
        throw new Error('Invalid JSON response from webhook');
      }

      console.log('✅ [SPRINT API] Successfully submitted reflection:', data);
      return data;
    } catch (error) {
      console.error('💥 [SPRINT API] Failed to submit reflection:', error);
      // Throw the error to be handled by the component
      throw error;
    } finally {
      // Log completion usage
      await this.logUsage('skill_sprint_completion', {
        sprint_id: sprintId,
        session_id: sessionId
      });
      }
  }

  static async completeFinalQuestion(
    sprintId: string,
    sessionId: string,
    answers: string[]
  ): Promise<{ reflectionPrompt: string; certificate: SprintCertificate }> {
    if (!this.currentUserId) {
      console.error('❌ [SPRINT API] User not initialized');
      throw new Error('User not initialized');
    }

    try {
      console.log('🚀 [SPRINT API] Completing final question:', { sprintId, answers });
      
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      if (this.supabaseAnonKey) {
        headers['Authorization'] = `Bearer ${this.supabaseAnonKey}`;
      }
      
      // Prepare payload for the completion webhook
      const payload = {
        sprintId: sprintId,
        userId: this.currentUserId,
        sessionId: sessionId,
        selectedAnswers: answers,
        completedAt: new Date().toISOString()
      };

      console.log('📤 [SPRINT API] Sending completion payload to webhook:', payload);

      try {
        // First try using the direct completion webhook
        const response = await fetch(this.completionWebhookUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          console.warn(`⚠️ [SPRINT API] Direct webhook returned status ${response.status}, falling back to proxy`);
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        // Parse response
        const responseText = await response.text();
        console.log('🔍 [SPRINT API] Raw completion webhook response:', responseText);
        
        // Check if response looks like JSON
        if (!responseText.trim().startsWith('{') && !responseText.trim().startsWith('[')) {
          console.warn('⚠️ [SPRINT API] Webhook returned non-JSON response (likely markdown/text), falling back to proxy');
          throw new Error('Non-JSON response from webhook');
        }

        let data;
        try {
          data = JSON.parse(responseText);
          console.log('✅ [SPRINT API] Successfully parsed webhook response:', data);
        } catch (e) {
          console.error('❌ [SPRINT API] Failed to parse webhook JSON response:', e);
          throw new Error('Invalid JSON response from webhook');
        }

        // Return formatted data
        return {
          reflectionPrompt: data.reflectionPrompt || "What did you learn from this challenge?",
          certificate: {
            xpEarned: data.certificate?.xpEarned || 150,
            badge: data.certificate?.badge || `Skill Sprint: ${sprintId}`,
            level: data.certificate?.level || "Mastery",
            downloadLink: data.certificate?.downloadLink || null
          }
        };
        
      } catch (directWebhookError) {
        console.warn('⚠️ [SPRINT API] Direct webhook failed, using proxy:', directWebhookError.message);
        
        // Fallback to our standard proxy with special prompt for completion
        const proxyPayload = {
          action: 'continue_sprint',
          user_id: this.currentUserId,
          sprint_id: sprintId,
          session_id: sessionId,
          answers: answers,
          prompt: 'complete_sprint', // Include original action as prompt
          name: 'Functions' // Required for validation
        };
        
        console.log('📤 [SPRINT API] Sending fallback payload:', proxyPayload);

        const proxyResponse = await fetch(this.webhookUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify(proxyPayload)
        });

        if (!proxyResponse.ok) {
          console.error('❌ [SPRINT API] Proxy HTTP error:', proxyResponse.status);
          throw new Error(`Proxy HTTP error! status: ${proxyResponse.status}`);
        }

        const proxyResponseText = await proxyResponse.text();
        console.log('🔍 [SPRINT API] Raw proxy response:', proxyResponseText);

        let proxyData;
        try {
          proxyData = JSON.parse(proxyResponseText);
          console.log('✅ [SPRINT API] Successfully parsed proxy response');
        } catch (e) {
          console.error('❌ [SPRINT API] Failed to parse proxy JSON response:', e);
          throw new Error('Invalid JSON response from proxy');
        }

        // Return formatted data from proxy response
        return {
          reflectionPrompt: "What did you learn from this challenge?",
          certificate: {
            xpEarned: proxyData.xp_earned || 150,
            badge: `Skill Sprint: ${sprintId}`,
            level: "Completion",
            downloadLink: null
          }
        };
      }
    } catch (error) {
      console.error('💥 [SPRINT API] Final question completion failed:', error);
      
      // Return fallback data
      return {
        reflectionPrompt: "What did you learn from this challenge? What skills did you develop?",
        certificate: {
          xpEarned: 150,
          badge: `Skill Sprint: ${sprintId}`,
          level: "Completion",
          downloadLink: null
        }
      };
    }
  }

  static async submitSprintCompletionToDB(
    sprintId: string,
    sessionId: string,
    answers: string[],
    reflection: string,
    xpEarned: number = 150
  ): Promise<any> {
    if (!this.currentUserId) {
      console.error('❌ [SPRINT API] User not initialized');
      throw new Error('User not initialized');
    }

    try {
      console.log('🚀 [SPRINT API] Submitting sprint completion to DB:', { sprintId, reflection, xpEarned });
      
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      if (this.supabaseAnonKey) {
        headers['Authorization'] = `Bearer ${this.supabaseAnonKey}`;
      }
      
      // STANDARDIZED: Using "continue_sprint" instead of "complete_sprint"
      const payload = {
        action: 'continue_sprint',
        user_id: this.currentUserId,
        sprint_id: sprintId,
        session_id: sessionId,
        reflection: reflection,
        answers: answers,
        prompt: 'submit_completion_to_db', // New specific prompt
        xp_earned: xpEarned,
        name: 'Functions' // Required for validation
      };

      console.log('📤 [SPRINT API] Sending DB completion payload:', payload);
      
      // First, try saving to database directly
      try {
        // Create the completion record in Supabase
        const { data, error } = await dailySupabase
          .from('user_sprint_completions')
          .insert({
            user_id: this.currentUserId,
            sprint_id: sprintId,
            session_id: sessionId,
            answers: answers,
            reflection: reflection,
            score: 85, // Default score
          });

        if (error) throw error;
        
        // Update user's progress metrics
        await DatabaseSync.updateUserProgress(this.currentUserId, {
          total_sprints_completed: 1, // Increment by 1
          total_xp: xpEarned // Add XP
        });
        
        console.log('✅ [SPRINT API] Successfully saved completion to database');
        
        return {
          success: true,
          message: "Sprint completion saved to database",
          xp_earned: xpEarned
        };
      } catch (dbError) {
        console.error('❌ [SPRINT API] Failed to save to database directly:', dbError);
        console.log('⚠️ [SPRINT API] Falling back to proxy webhook');
        
        // Fallback to proxy webhook
        const headers: HeadersInit = {
          'Content-Type': 'application/json',
        };
        
        if (this.supabaseAnonKey) {
          headers['Authorization'] = `Bearer ${this.supabaseAnonKey}`;
        }
        
        const proxyPayload = {
          action: 'continue_sprint',
          user_id: this.currentUserId,
          sprint_id: sprintId,
          session_id: sessionId,
          reflection: reflection,
          answers: answers,
          prompt: 'complete_sprint', // Include original action as prompt
          name: 'Functions' // Required for validation
        };
        
        console.log('📤 [SPRINT API] Sending proxy fallback payload:', proxyPayload);

        const proxyResponse = await fetch(this.webhookUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify(proxyPayload)
        });

        if (!proxyResponse.ok) {
          console.error('❌ [SPRINT API] HTTP error from proxy:', proxyResponse.status, proxyResponse.statusText);
          throw new Error(`HTTP error! status: ${proxyResponse.status}`);
        }

        // Get the response as text first for debugging
        const proxyResponseText = await proxyResponse.text();
        console.log('🔍 [SPRINT API] Raw proxy response:', proxyResponseText);
        
        // Parse the response
        let data;
        try {
          data = JSON.parse(proxyResponseText);
          console.log('✅ [SPRINT API] Successfully parsed proxy completion response');
        } catch (e) {
          console.error('❌ [SPRINT API] Failed to parse proxy JSON response:', e);
          // Return fallback response instead of throwing
          return {
            success: true,
            message: "Sprint completion processed (fallback)",
            xp_earned: xpEarned
          };
        }

        console.log('✅ [SPRINT API] Successfully completed sprint via proxy:', data);
        return data;
      }
    } catch (error) {
      console.error('💥 [SPRINT API] Failed to complete sprint:', error);
      // Throw the error to be handled by the component
      throw error;
    }
  }

  static async hasCompletedSprint(sprintId: string): Promise<boolean> {
    if (!this.currentUserId) {
      return false;
    }

    try {
      const { data, error } = await dailySupabase
        .from('user_sprint_completions')
        .select('id')
        .eq('user_id', this.currentUserId)
        .eq('sprint_id', sprintId)
        .maybeSingle();

      return !error && data !== null;
    } catch (error) {
      console.error('💥 [SPRINT API] Failed to check sprint completion:', error);
      return false;
    }
  }

  static async getUserProgress(): Promise<any> {
    if (!this.currentUserId) {
      console.error('❌ [SPRINT API] User not initialized');
      return {
        completedSprints: 0,
        totalXp: 0,
        currentStreak: 0
      };
    }

    try {
      console.log('🔍 [SPRINT API] Getting user progress from database...');
      
      // Try to get progress from the database first
      const profile = await DatabaseSync.getUserProfile(this.currentUserId);
      
      if (profile) {
        console.log('✅ [SPRINT API] Successfully fetched user progress from database');
        return {
          completedSprints: profile.total_sprints_completed || 0,
          totalXp: profile.total_xp || 0,
          currentStreak: profile.current_streak || 0
        };
      }
      
      console.log('🔄 [SPRINT API] Falling back to API endpoint...');
      
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      if (this.supabaseAnonKey) {
        headers['Authorization'] = `Bearer ${this.supabaseAnonKey}`;
      }
      
      // STANDARDIZED: Using "continue_sprint" instead of "get_user_progress"
      const payload = {
        action: 'continue_sprint',
        user_id: this.currentUserId,
        prompt: 'get_user_progress', // Include original action as prompt
        name: 'Functions' // Required for validation
      };

      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        console.warn('⚠️ [SPRINT API] HTTP error from progress endpoint, using fallback');
        return {
          completedSprints: 0,
          totalXp: 0,
          currentStreak: 0
        };
      }

      const responseText = await response.text();
      
      // Parse the response
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        console.error('❌ [SPRINT API] Failed to parse progress JSON:', e);
        return {
          completedSprints: 0,
          totalXp: 0,
          currentStreak: 0
        };
      }
      
      return {
        completedSprints: data.completed_sprints || 0,
        totalXp: data.total_xp || 0,
        currentStreak: data.current_streak || 0
      };
    } catch (error) {
      console.error('💥 [SPRINT API] Failed to get user progress:', error);
      return {
        completedSprints: 0,
        totalXp: 0,
        currentStreak: 0
      };
    }
  }

  static async checkRetrospective(): Promise<any> {
    if (!this.currentUserId) {
      console.error('❌ [SPRINT API] User not initialized');
      return {
        shouldShowRetrospective: false,
        message: "User not initialized"
      };
    }

    try {
      console.log('🔍 [SPRINT API] Checking if user needs a retrospective');
      
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      if (this.supabaseAnonKey) {
        headers['Authorization'] = `Bearer ${this.supabaseAnonKey}`;
      }
      
      // STANDARDIZED: Using "continue_sprint" instead of "retrospective_check"
      const payload = {
        action: 'continue_sprint',
        user_id: this.currentUserId,
        prompt: 'retrospective_check', // Include original action as prompt
        name: 'Functions' // Required for validation
      };

      console.log('📤 [SPRINT API] Sending retrospective check payload:', payload);

      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        console.error('❌ [SPRINT API] HTTP error from retrospective check:', response.status, response.statusText);
        return {
          shouldShowRetrospective: false,
          message: "Could not check retrospective status"
        };
      }

      // Get the response as text first for debugging
      const responseText = await response.text();
      console.log('🔍 [SPRINT API] Raw retrospective check response:', responseText);
      
      // Parse the response
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        console.error('❌ [SPRINT API] Failed to parse retrospective check JSON response:', e);
        return {
          shouldShowRetrospective: false,
          message: "Invalid response format"
        };
      }

      console.log('✅ [SPRINT API] Successfully checked retrospective status:', data);
      return data;
    } catch (error) {
      console.error('💥 [SPRINT API] Failed to check retrospective:', error);
      // Return a default response rather than throwing
      return {
        shouldShowRetrospective: false,
        message: "Could not check retrospective status"
      };
    }
  }
}