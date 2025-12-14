import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.39.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

interface MavenRequest {
  chatInput: string;
  sessionId: string;
  context?: string;
  userId?: string;
}

interface MavenResponse {
  reply: string;
  source_docs?: any[];
  tags?: string[];
  error?: string;
}

// Fallback responses for when the external API is unavailable
function getFallbackResponse(userMessage: string): MavenResponse {
  const lowerMessage = userMessage.toLowerCase();
  
  // Provide contextual fallback responses based on user intent
  if (lowerMessage.includes('priorit') || lowerMessage.includes('roadmap')) {
    return {
      reply: "I understand you're looking for help with prioritization. While I'm having trouble connecting to my knowledge base right now, I can suggest using the RICE framework (Reach, Impact, Confidence, Effort) to evaluate your features. Would you like me to walk you through how to apply this framework once my connection is restored?",
      tags: ['Strategy', 'Prioritization', 'RICE Framework']
    };
  } else if (lowerMessage.includes('metric') || lowerMessage.includes('analytic') || lowerMessage.includes('kpi')) {
    return {
      reply: "For metrics and analytics questions, I typically recommend focusing on leading indicators that drive your key business outcomes. While I'm experiencing connectivity issues, I suggest identifying 3-5 core metrics that directly correlate with user value and business growth. Let's dive deeper into this once my connection is restored.",
      tags: ['Analytics', 'Metrics', 'KPIs']
    };
  } else if (lowerMessage.includes('user') || lowerMessage.includes('research') || lowerMessage.includes('interview')) {
    return {
      reply: "User research is crucial for product decisions. Although I'm having trouble accessing my full knowledge base right now, I recommend starting with the 'jobs to be done' framework to understand user motivations. We can explore user research methodologies in more detail once my connection is restored.",
      tags: ['User Research', 'Jobs to be Done', 'User Experience']
    };
  } else {
    return {
      reply: "I'm experiencing some connectivity issues right now, but I'm here to help with your product strategy questions. This could be related to feature prioritization, user research, metrics analysis, or strategic planning. Please try asking your question again in a moment, or rephrase it to help me better understand how I can assist you.",
      tags: ['General', 'Product Management']
    };
  }
}

// Save message to Supabase (if enabled)
async function saveMessageToSupabase(
  supabase: any, 
  sessionId: string, 
  role: 'user' | 'assistant', 
  content: string,
  metadata?: Record<string, any>
): Promise<void> {
  try {
    const { error } = await supabase
      .from('maven_messages')
      .insert({
        session_id: sessionId,
        role: role,
        content: content,
        metadata: metadata || null
      });

    if (error) {
      console.error('Error saving message:', error);
    }
  } catch (error) {
    console.error('Failed to save message:', error);
  }
}

serve(async (req: Request) => {
  // Handle CORS preflight request
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    // Parse request
    const { chatInput, sessionId, context = "chat", userId } = await req.json() as MavenRequest;

    // Validate required fields
    if (!chatInput || !sessionId) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Missing required fields: chatInput and sessionId are required"
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        }
      );
    }

    // Initialize Supabase client if we have a userId and want to save messages
    let supabase = null;
    if (userId) {
      try {
        supabase = createClient(
          Deno.env.get("SUPABASE_MAVEN_URL") || "",
          Deno.env.get("SUPABASE_MAVEN_SERVICE_ROLE_KEY") || ""
        );
      } catch (error) {
        console.warn("Failed to initialize Supabase client:", error);
        // Continue without Supabase - message saving will be skipped
      }
    }

    // Save user message to Supabase if available
    if (supabase) {
      try {
        await saveMessageToSupabase(supabase, sessionId, 'user', chatInput);
      } catch (error) {
        console.warn("Failed to save user message:", error);
        // Continue anyway - message saving is not critical
      }
    }

    // Call n8n webhook or external API
    try {
      const webhookResponse = await fetch("https://profecta.app.n8n.cloud/webhook/profectamaven", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          chatInput: chatInput.trim(),
          sessionId: sessionId,
          context: context,
          userId: userId
        })
      });

      if (!webhookResponse.ok) {
        throw new Error(`Webhook response error: ${webhookResponse.status}`);
      }

      const responseText = await webhookResponse.text();
      
      if (!responseText.trim()) {
        throw new Error("Empty webhook response");
      }

      // Parse webhook response
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("Failed to parse webhook response:", parseError);
        throw new Error("Invalid JSON response from webhook");
      }

      // Extract reply from various possible formats
      let reply = '';
      if (data.reply) {
        reply = data.reply;
      } else if (data.Reply) {
        reply = data.Reply;
      } else if (Array.isArray(data) && data[0]?.reply) {
        reply = data[0].reply;
      } else if (Array.isArray(data) && data[0]?.Reply) {
        reply = data[0].Reply;
      } else if (typeof data === 'string') {
        reply = data;
      } else {
        throw new Error("No valid reply found in webhook response");
      }

      // Save assistant response to Supabase if available
      if (supabase) {
        try {
          await saveMessageToSupabase(supabase, sessionId, 'assistant', reply, {
            source_docs: data.source_docs || [],
            tags: data.tags || [],
            response_time: Date.now()
          });
        } catch (error) {
          console.warn("Failed to save assistant message:", error);
          // Continue anyway - message saving is not critical
        }
      }

      // Return successful response
      const response: MavenResponse = {
        reply: reply.trim(),
        source_docs: data.source_docs || [],
        tags: data.tags || []
      };

      return new Response(JSON.stringify(response), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });

    } catch (webhookError) {
      console.error("Webhook error:", webhookError);
      
      // Get fallback response
      const fallbackResponse = getFallbackResponse(chatInput);
      
      // Save fallback response to Supabase if available
      if (supabase) {
        try {
          await saveMessageToSupabase(supabase, sessionId, 'assistant', fallbackResponse.reply, {
            fallback: true,
            error: webhookError instanceof Error ? webhookError.message : 'Unknown error'
          });
        } catch (error) {
          console.warn("Failed to save fallback response:", error);
        }
      }

      // Return fallback response
      return new Response(JSON.stringify(fallbackResponse), {
        status: 200, // Still return 200 to avoid client errors
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

  } catch (error) {
    console.error("Edge function error:", error);
    
    return new Response(
      JSON.stringify({
        success: false,
        reply: "I'm experiencing technical difficulties right now. Please try again in a moment.",
        error: error instanceof Error ? error.message : "Unknown error"
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});