// Shared Maven API utilities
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

// Session management - persistent across conversation
let currentSessionId: string | null = null;

// Generate unique IDs for user and session
export const getUserId = () => 'demo_user'; // In real app, get from auth context

export const getSessionId = (): string => {
  // Return existing session ID if available, otherwise create new one
  if (!currentSessionId) {
    currentSessionId = `maven_session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    console.log('🔧 [MAVEN API] Created new session ID:', currentSessionId);
  }
  return currentSessionId;
};

// Clear session (useful for logout or new conversations)
export const clearSession = () => {
  currentSessionId = null;
};

// Fallback responses for when the API is unavailable
const getFallbackResponse = (userMessage: string): RAGResponse => {
  const lowerMessage = userMessage.toLowerCase();
  
  // Enhanced contextual fallback responses with better formatting and details
  if (lowerMessage.includes('priorit') || lowerMessage.includes('roadmap')) {
    return {
      reply: "I understand you're looking for help with prioritization. Based on your context, the RICE framework would work well here:\n\n1. Reach: Estimate how many users this will affect per quarter\n2. Impact: Rate the impact per user on a scale (0.25, 0.5, 1, 2, 3)\n3. Confidence: Your confidence in estimates (0-100%)\n4. Effort: Estimate in person-months\n\nThen calculate RICE score = (Reach × Impact × Confidence) ÷ Effort\n\nHigher scores should be prioritized. Would you like a template to calculate this for your specific features?",
      tags: ['Strategy', 'Prioritization', 'RICE Framework']
    };
  } else if (lowerMessage.includes('metric') || lowerMessage.includes('analytic') || lowerMessage.includes('kpi')) {
    return {
      reply: "Looking at your metrics needs, I'd recommend structuring your dashboard in three layers:\n\n1. North Star Metric: Single measure of overall success (e.g., Weekly Active Users)\n\n2. Driver Metrics: 3-5 key measures that directly drive your North Star\n   - Acquisition: New user signups \n   - Activation: % completing key actions\n   - Retention: 30-day return rate\n   - Revenue: ARPU or conversion rate\n\n3. Operational Metrics: Day-to-day indicators teams can directly influence\n\nThis structure creates clear visibility and accountability across your organization.",
      tags: ['Analytics', 'Metrics', 'KPIs']
    };
  } else if (lowerMessage.includes('user') || lowerMessage.includes('research') || lowerMessage.includes('interview')) {
    return {
      reply: "For effective user research interviews, I recommend this structure:\n\n1. Context Setting (5 min)\n   - Explain purpose and how data will be used\n   - Get permission to record\n   - Emphasize there are no wrong answers\n\n2. Background Questions (5-10 min)\n   - Current role and responsibilities \n   - Relevant experience with similar products\n\n3. Jobs-to-be-Done Exploration (15-20 min)\n   - \"When was the last time you...?\"\n   - \"What were you trying to accomplish?\"\n   - \"What challenges did you face?\"\n\n4. Product-Specific Questions (15 min)\n   - Guided usage questions\n   - Pain points and delights\n\n5. Wrap-up (5 min)\n   - \"What else should I have asked?\"\n   - Next steps\n\nWould you like me to tailor this further to your specific research goals?",
      tags: ['User Research', 'Jobs to be Done', 'User Experience']
    };
  } else if (lowerMessage.includes('strategy') || lowerMessage.includes('vision') || lowerMessage.includes('goal')) {
    return {
      reply: "Every effective product strategy needs these five components:\n\n1. Vision: Where you're going (3-5 years)\n   \"We will transform how teams collaborate by removing communication barriers\"\n\n2. Strategic Pillars: 3-4 focus areas\n   - User Experience Excellence\n   - Enterprise-Grade Security\n   - Workflow Automation\n\n3. Current Challenges: Market problems you're addressing\n   - Teams spend 4+ hours daily context switching\n   - 60% of project delays stem from miscommunication\n\n4. Target Outcomes: Measurable success criteria\n   - Reduce context switching by 50%\n   - Improve team velocity by 30%\n\n5. Initiatives Roadmap: Key projects with timeline\n   - Q1: Integration ecosystem\n   - Q2-Q3: AI-powered automation\n\nWhat aspect of your strategy would you like to develop first?",
      tags: ['Strategy', 'Product Vision', 'Goals']
    };
  } else {
    return {
      reply: "I'm here to help with your product strategy. Here are some ways I can support you:\n\n- Prioritization Frameworks: RICE, Value vs Effort, Kano Model\n- User Research: Interview techniques, survey design, synthesis methods\n- Metrics & Analytics: KPI selection, measurement plans, dashboard design\n- Strategic Planning: Vision/mission development, competitive analysis, positioning\n- Stakeholder Communication: Executive presentations, engineering handoffs, customer messaging\n\nWhat specific area would you like guidance on today?",
      tags: ['General', 'Product Management']
    };
  }
};

// RAG Agent API call
export const callRAGAgent = async ( // This is now a wrapper around SupabaseMavenAPI.callRAGAgent
  userMessage: string, 
  viewContext?: string,
  chatContextId?: string | null
): Promise<RAGResponse> => {
  console.log('🚀 [MAVEN API] callRAGAgent function called', {
    messageLength: userMessage.length,
    viewContext,
    hasContextId: !!chatContextId
  });
  
  // Input validation
  if (!userMessage || typeof userMessage !== 'string' || !userMessage.trim()) {
    console.error('❌ [MAVEN API] Invalid input - userMessage is empty or invalid');
    throw new Error('Invalid input: userMessage is required');
  }

  try {
    // Prepare payload for webhook
    const payload = {
      chatInput: userMessage.trim(),
      sessionId: chatContextId || getSessionId(),
      context: viewContext || 'chat'
    };

    console.log('🚀 [MAVEN API] Calling webhook with payload:', {
      ...payload,
      chatInput: payload.chatInput.substring(0, 100) + (payload.chatInput.length > 100 ? '...' : '')
    });

    // Actually call the webhook
    try {
      const fetchStartTime = Date.now();
      // Call the n8n webhook
      const response = await fetch('https://profecta.app.n8n.cloud/webhook/profectamaven', {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      const fetchDuration = Date.now() - fetchStartTime;
      console.log(`📡 [MAVEN API] Webhook response received in ${fetchDuration}ms, status: ${response.status}`);

      // Check if the response was successful
      if (!response.ok) {
        console.error('❌ [MAVEN API] Webhook HTTP error:', {
          status: response.status,
          statusText: response.statusText,
          url: response.url
        });
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Get and parse the response
      const responseText = await response.text();
      console.log('📡 [MAVEN API] Raw response length:', responseText.length);
      console.log('📡 [MAVEN API] Raw response preview:', responseText.substring(0, 500) + (responseText.length > 500 ? '...' : ''));
      
      if (!responseText.trim()) {
        console.log('🔄 [MAVEN API] Empty response from webhook, using fallback');
        return getFallbackResponse(userMessage);
      }

      try {
        const data = JSON.parse(responseText);
        console.log('📡 [MAVEN API] Successfully parsed JSON webhook response');

        // Extract reply from various possible response formats
        let reply = '';
        if (data.reply) {
          reply = data.reply;
          console.log('✅ [MAVEN API] Found reply in data.reply');
        } else if (data.Reply) {
          reply = data.Reply;
          console.log('✅ [MAVEN API] Found reply in data.Reply');
        } else if (Array.isArray(data) && data[0]?.reply) {
          reply = data[0].reply;
          console.log('✅ [MAVEN API] Found reply in data[0].reply');
        } else if (Array.isArray(data) && data[0]?.Reply) {
          reply = data[0].Reply;
          console.log('✅ [MAVEN API] Found reply in data[0].Reply');
        } else if (typeof data === 'string') {
          reply = data;
          console.log('✅ [MAVEN API] Using string data as reply');
        } else {
          console.error('❌ [MAVEN API] No valid reply found in response structure:', Object.keys(data));
          throw new Error('No valid reply found in response');
        }

        if (!reply || reply.trim() === '') {
          console.warn('⚠️ [MAVEN API] Reply is empty or whitespace only');
          throw new Error('Empty reply received from webhook');
        }

        console.log('✅ [MAVEN API] Successfully extracted reply', {
          replyLength: reply.length,
          totalDuration: fetchDuration
        });

        return {
          reply: reply.trim(),
          source_docs: data.source_docs || [],
          tags: data.tags || []
        };
      } catch (parseError) {
        console.error('💥 [MAVEN API] Error parsing webhook response:', {
          error: parseError instanceof Error ? parseError.message : parseError,
          responseText: responseText.substring(0, 200) + '...'
        });
        throw new Error('Failed to parse webhook response');
      }
    } catch (error) {
      console.error('💥 [MAVEN API] Error calling webhook:', {
        error: error instanceof Error ? error.message : error,
        stack: error instanceof Error ? error.stack : undefined
      });
      
      // Fallback to simulated response if webhook fails
      console.log('🔄 [MAVEN API] Using fallback response');
      return getFallbackResponse(userMessage);
    }
  } catch (error) {
    console.error('💥 [MAVEN API] Critical error in callRAGAgent:', {
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined
    });
    
    // Return fallback response
    return getFallbackResponse(userMessage);
  }
};