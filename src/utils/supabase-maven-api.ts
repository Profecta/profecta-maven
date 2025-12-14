import { mavenSupabase } from '../lib/supabase-clients';
import { mainSupabase } from '../lib/supabase-clients';
import { EnhancedAIOrchestrator } from '../lib/ai/orchestrator-enhanced';

// Enhanced Maven API with Supabase integration
export interface MavenSession {
  id: string;
  user_id: string;
  session_id: string;
  context: string;
  created_at: string;
  updated_at: string;
}

export interface MavenMessage {
  id: string;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface Message {
  role: 'user' | 'bot';
  content: string;
  isTyping?: boolean;
  isIntermediate?: boolean;
}

export interface RAGResponse {
  reply: string;
  source_docs?: any[];
  tags?: string[];
}

// Session management with Supabase persistence
export class SupabaseMavenAPI {
  private static currentSessionId: string | null = null;
  private static currentUserId: string | null = null;
  private static aiOrchestrator: EnhancedAIOrchestrator | null = null;

  // Check usage limits before allowing AI questions
  private static async checkUsageLimit(): Promise<boolean> {
    if (!this.currentUserId) {
      console.error('❌ [MAVEN API] User not initialized for usage check');
      return false;
    }

    try {
      // Get user profile and current usage
      const { data: profile, error } = await mainSupabase
        .from('profiles')
        .select('plan, questions_monthly_used')
        .eq('id', this.currentUserId)
        .maybeSingle();

      if (error) {
        if (error.code === '42P01') {
          console.warn('⚠️ [MAVEN API] Profiles table does not exist, allowing action');
          return true; // Allow action if table doesn't exist
        } else {
          console.error('❌ [MAVEN API] Error fetching user profile for usage check:', error);
          return true; // Allow action if we can't check (graceful degradation)
        }
      }

      if (!profile) {
        console.warn('⚠️ [MAVEN API] No profile found, treating as free user');
        // Treat as free user with minimal usage
        const freeUserUsage = 0; // Assume no usage if no profile
        if (freeUserUsage >= 1) {
          throw new Error(`You've reached your monthly limit of 1 AI question for the free plan. Upgrade to Pro for 200 questions/month or Team for unlimited access.`);
        }
        return true;
      }

      // Check limits based on plan
      const limits = {
        free: 1,
        pro: 200,
        team: null // unlimited
      };

      const userLimit = limits[profile.plan as keyof typeof limits];
      
      if (userLimit !== null && profile.questions_monthly_used >= userLimit) {
        console.warn(`⚠️ [MAVEN API] Usage limit exceeded for ${profile.plan} plan. Used: ${profile.questions_monthly_used}, Limit: ${userLimit}`);
        throw new Error(`You've reached your monthly limit of ${userLimit} AI question${userLimit === 1 ? '' : 's'} for the ${profile.plan} plan. Upgrade to ${profile.plan === 'free' ? 'Pro for 20 questions/month' : 'Team for unlimited access'}.`);
      }

      return true;
    } catch (error) {
      console.error('💥 [MAVEN API] Usage limit check failed:', error);
      throw error; // Propagate the error to show user the limit message
    }
  }

  // Log usage after successful AI question
  private static async logUsage(metadata: any = {}): Promise<void> {
    if (!this.currentUserId) {
      console.error('❌ [MAVEN API] User not initialized for usage logging');
      return;
    }

    try {
      // Get user's current plan
      const { data: profile } = await mainSupabase
        .from('profiles')
        .select('plan')
        .eq('id', this.currentUserId)
        .maybeSingle();

      if (!profile) {
        console.warn('⚠️ [MAVEN API] Could not get user plan for logging, using default');
        // Use default plan for logging
        const { error } = await mainSupabase
          .from('usage_log')
          .insert({
            user_id: this.currentUserId,
            plan: 'free',
            event_type: 'ai_question',
            metadata: metadata
          });

        if (error && error.code !== '42P01') {
          console.error('❌ [MAVEN API] Error logging usage with default plan:', error);
        }
        return;
      }

      // Log the usage event
      const { error } = await mainSupabase
        .from('usage_log')
        .insert({
          user_id: this.currentUserId,
          plan: profile.plan,
          event_type: 'ai_question',
          metadata: metadata
        });

      if (error) {
        if (error.code === '42P01') {
          console.warn('⚠️ [MAVEN API] usage_log table does not exist, skipping logging');
        } else {
          console.error('❌ [MAVEN API] Error logging usage with default plan:', error);
        }
        if (error.code === '42P01') {
          console.warn('⚠️ [MAVEN API] usage_log table does not exist, skipping logging');
        } else {
          console.error('❌ [MAVEN API] Error logging usage:', error);
          // Don't throw here - logging failure shouldn't break the user experience
        }
      } else {
        console.log('✅ [MAVEN API] Usage logged successfully');
      }
    } catch (error) {
      console.error('💥 [MAVEN API] Failed to log usage:', error);
      // Don't throw here - logging failure shouldn't break the user experience
    }
  }
  // Initialize user session
  static async initializeUser(userId: string): Promise<void> {
    this.currentUserId = userId;

    // Initialize AI Orchestrator
    if (!this.aiOrchestrator) {
      try {
        this.aiOrchestrator = new EnhancedAIOrchestrator();
        console.log('🤖 [MAVEN SUPABASE] AI Orchestrator initialized');
      } catch (error) {
        console.error('❌ [MAVEN SUPABASE] Failed to initialize AI Orchestrator:', error);
        // Continue without throwing - we'll handle this in callRAGAgent
      }
    }

    console.log('🔧 [MAVEN SUPABASE] User initialized:', userId);
  }

  // Create or get existing Maven session
  static async getOrCreateSession(context: string = 'chat'): Promise<string> {
    if (!this.currentUserId) {
      throw new Error('User not initialized. Call initializeUser() first.');
    }

    try {
      // Try to get existing active session
      const { data: existingSessions, error: fetchError } = await mavenSupabase
        .from('maven_sessions')
        .select('*')
        .eq('user_id', this.currentUserId)
        .eq('context', context)
        .order('updated_at', { ascending: false })
        .limit(1);

      if (fetchError) {
        console.error('❌ [MAVEN SUPABASE] Error fetching sessions:', fetchError);
        throw fetchError;
      }

      // Use existing session if found and recent (within 24 hours)
      if (existingSessions && existingSessions.length > 0) {
        const lastSession = existingSessions[0];
        const sessionAge = Date.now() - new Date(lastSession.updated_at).getTime();
        const isRecent = sessionAge < 24 * 60 * 60 * 1000; // 24 hours

        if (isRecent) {
          this.currentSessionId = lastSession.session_id;
          console.log('♻️ [MAVEN SUPABASE] Using existing session:', this.currentSessionId);
          
          // Update session timestamp
          await mavenSupabase
            .from('maven_sessions')
            .update({ updated_at: new Date().toISOString() })
            .eq('session_id', this.currentSessionId);
            
          return this.currentSessionId;
        }
      }

      // Create new session
      const newSessionId = `maven_session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const { error: insertError } = await mavenSupabase
        .from('maven_sessions')
        .insert({
          user_id: this.currentUserId,
          session_id: newSessionId,
          context: context
        });

      if (insertError) {
        console.error('❌ [MAVEN SUPABASE] Error creating session:', insertError);
        throw insertError;
      }

      this.currentSessionId = newSessionId;
      console.log('✨ [MAVEN SUPABASE] Created new session:', this.currentSessionId);
      
      return this.currentSessionId;
    } catch (error) {
      console.error('💥 [MAVEN SUPABASE] Failed to get/create session:', error);
      
      // Fallback to in-memory session
      this.currentSessionId = `fallback_session_${Date.now()}`;
      return this.currentSessionId;
    }
  }

  // Save message to Supabase
  static async saveMessage(sessionId: string, role: 'user' | 'assistant', content: string, metadata?: Record<string, any>): Promise<void> {
    try {
      // Check if table exists before attempting to save
      const { data, error } = await mavenSupabase
        .from('maven_messages')
        .select('id')
        .limit(1);

      if (error && error.code === '42P01') {
        console.warn('⚠️ [MAVEN SUPABASE] maven_messages table does not exist, skipping message save');
        return; // Gracefully handle missing table
      }

      // Table exists, proceed with insert
      const { error: insertError } = await mavenSupabase
        .from('maven_messages')
        .insert({
          session_id: sessionId,
          role,
          content,
          metadata
        });

      if (insertError) {
        console.error('❌ [MAVEN SUPABASE] Error saving message:', insertError);
        throw insertError;
      }

      console.log('💾 [MAVEN SUPABASE] Message saved successfully');
    } catch (error) {
      console.error('💥 [MAVEN SUPABASE] Failed to save message:', error);
      // Continue without throwing - message persistence is not critical
    }
  }

  // Get conversation history
  static async getConversationHistory(sessionId: string): Promise<Message[]> {
    try {
      // Check if table exists before attempting to fetch
      const { data, error } = await mavenSupabase
        .from('maven_messages')
        .select('id')
        .limit(1);

      if (error && error.code === '42P01') {
        console.warn('⚠️ [MAVEN SUPABASE] maven_messages table does not exist, returning empty history');
        return []; // Return empty array instead of throwing error
      }

      // Table exists, proceed with actual fetch
      const { data: messages, error: fetchError } = await mavenSupabase
        .from('maven_messages')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true });

      if (fetchError) {
        console.error('❌ [MAVEN SUPABASE] Error fetching conversation:', fetchError);
        throw fetchError;
      }

      return messages.map(msg => ({
        role: msg.role === 'assistant' ? 'bot' : 'user',
        content: msg.content
      }));
    } catch (error) {
      console.error('💥 [MAVEN SUPABASE] Failed to get conversation history:', error);
      return [];
    }
  }

  // Enhanced RAG API call with Supabase integration
  static async callRAGAgent(userMessage: string, sessionId: string, context: string = 'chat'): Promise<RAGResponse> {
    console.log('🚀 [MAVEN SUPABASE] Starting RAG agent call...', {
      messageLength: userMessage.length,
      sessionId: sessionId.substring(0, 10) + '...',
      context
    });
    
    // Check usage limits before making the call
    try {
      await this.checkUsageLimit();
    } catch (error) {
      // This will throw with a user-friendly message about limits
      throw error;
    }
    
    try {
      // Ensure we have a session
      // const sessionId = await this.getOrCreateSession(context); // Session ID is now passed directly
      
      // Save user message to Supabase
      await this.saveMessage(sessionId, 'user', userMessage);

      // Prepare payload for webhook
      const payload = {
        chatInput: userMessage.trim(),
        sessionId: sessionId,
        context: context,
        userId: this.currentUserId
      };

      console.log('📡 [MAVEN SUPABASE] Calling webhook with payload:', {
        ...payload,
        chatInput: payload.chatInput.substring(0, 100) + (payload.chatInput.length > 100 ? '...' : '')
      });

      // Call the AI Orchestrator instead of n8n webhook
      const aiStartTime = Date.now();

      if (!this.aiOrchestrator) {
        console.warn('⚠️ [MAVEN SUPABASE] AI Orchestrator not initialized, attempting to initialize now');
        try {
          this.aiOrchestrator = new EnhancedAIOrchestrator();
        } catch (initError) {
          console.error('❌ [MAVEN SUPABASE] Failed to initialize AI Orchestrator:', initError);
          throw new Error('AI system initialization failed. Please check your API keys in environment variables.');
        }
      }

      // Get conversation history for context
      const conversationHistory = await this.getConversationHistory(sessionId);
      const formattedHistory = conversationHistory.map(msg => ({
        role: msg.role === 'bot' ? 'assistant' : 'user',
        content: msg.content
      }));

      console.log('🤖 [MAVEN SUPABASE] Processing with AI Orchestrator...');

      const aiResponse = await this.aiOrchestrator.processMavenQuery(
        userMessage,
        context,
        formattedHistory
      );

      const aiDuration = Date.now() - aiStartTime;
      console.log(`🤖 [MAVEN SUPABASE] AI response received in ${aiDuration}ms, model: ${aiResponse.model}`);

      const reply = aiResponse.content;

      if (!reply || reply.trim() === '') {
        console.warn('⚠️ [MAVEN SUPABASE] Empty response from AI Orchestrator');
        throw new Error('Empty reply received from AI system');
      }

      // Save assistant response to Supabase
      await this.saveMessage(sessionId, 'assistant', reply, {
        model: aiResponse.model,
        confidence: aiResponse.confidence,
        reasoning: aiResponse.reasoning,
        suggestions: aiResponse.suggestions || [],
        artifacts: aiResponse.artifacts || [],
        response_time: aiDuration
      });

      // Log usage after successful AI question
      await this.logUsage({
        session_id: sessionId,
        context: context,
        message_length: userMessage.length,
        response_length: reply.length,
        response_time: aiDuration,
        ai_model: aiResponse.model,
        confidence: aiResponse.confidence
      });

      console.log('✅ [MAVEN SUPABASE] AI Orchestrator call completed successfully', {
        replyLength: reply.length,
        totalDuration: aiDuration,
        model: aiResponse.model,
        confidence: aiResponse.confidence
      });

      return {
        reply: reply.trim(),
        source_docs: [], // For backward compatibility
        tags: aiResponse.suggestions || []
      };

    } catch (error) {
      console.error('💥 [MAVEN SUPABASE] AI Orchestrator call failed:', {
        error: error instanceof Error ? error.message : error,
        stack: error instanceof Error ? error.stack : undefined,
        userMessage: userMessage.substring(0, 100) + '...',
        sessionId: sessionId.substring(0, 10) + '...'
      });

      // Fallback response
      const fallbackResponse = this.getFallbackResponse(userMessage);
      console.log('🔄 [MAVEN SUPABASE] Using fallback response:', fallbackResponse.reply.substring(0, 100) + '...');
      
      // Try to save fallback response (but don't fail if it doesn't work)  
      try {
        if (sessionId) {
          await this.saveMessage(sessionId, 'assistant', fallbackResponse.reply, {
            fallback: true,
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      } catch (saveError) {
        console.warn('⚠️ [MAVEN SUPABASE] Failed to save fallback response, continuing anyway:', saveError);
      }
      
      return fallbackResponse;
    }
  }

  // Get fallback response when AI system fails
  private static getFallbackResponse(userMessage: string): RAGResponse {
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes('priorit') || lowerMessage.includes('roadmap')) {
      return {
        reply: "I understand you're looking for help with prioritization. While I'm having trouble with my AI processing right now, I can suggest using the RICE framework (Reach, Impact, Confidence, Effort) to evaluate your features. This framework helps you score features on reach (how many people it affects), impact (how much it moves the needle), confidence (how sure you are), and effort (how much work it takes). Would you like me to walk you through this framework once my systems are restored?",
        tags: ['Strategy', 'Prioritization', 'RICE Framework']
      };
    } else if (lowerMessage.includes('metric') || lowerMessage.includes('analytic') || lowerMessage.includes('kpi')) {
      return {
        reply: "For metrics and analytics questions, I typically recommend focusing on leading indicators that drive your key business outcomes. While I'm experiencing AI system issues, I suggest identifying 3-5 core metrics that directly correlate with user value and business growth. Consider metrics like user activation rate, feature adoption, and customer health scores. Let's dive deeper into this once my AI capabilities are restored.",
        tags: ['Analytics', 'Metrics', 'KPIs']
      };
    } else {
      return {
        reply: "I'm experiencing some AI system issues right now, but I'm here to help with your product strategy questions. This could be related to feature prioritization, user research, metrics analysis, competitive analysis, or strategic planning. Please try asking your question again in a moment, or rephrase it to help me better understand how I can assist you with your product management challenges.",
        tags: ['General', 'Product Management']
      };
    }
  }

  // Clear current session (useful for logout)
  static clearSession(): void {
    this.currentSessionId = null;
    this.currentUserId = null;
    console.log('🧹 [MAVEN SUPABASE] Session cleared');
  }

  // Get all user sessions
  static async getUserSessions(limit: number = 10): Promise<MavenSession[]> {
    if (!this.currentUserId) {
      return [];
    }

    try {
      const { data, error } = await mavenSupabase
        .from('maven_sessions')
        .select('*')
        .eq('user_id', this.currentUserId)
        .order('updated_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('❌ [MAVEN SUPABASE] Error fetching user sessions:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('💥 [MAVEN SUPABASE] Failed to get user sessions:', error);
      return [];
    }
  }
}

// Export for backward compatibility with existing code
export const callRAGAgent = SupabaseMavenAPI.callRAGAgent.bind(SupabaseMavenAPI);
export const getUserId = () => SupabaseMavenAPI['currentUserId'] || 'demo_user';
export const getSessionId = () => SupabaseMavenAPI['currentSessionId'] || 'demo_session';
export const clearSession = SupabaseMavenAPI.clearSession.bind(SupabaseMavenAPI);