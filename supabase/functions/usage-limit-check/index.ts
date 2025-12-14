// Edge function to check and enforce usage limits before performing actions
import { createClient } from "npm:@supabase/supabase-js@2.39.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

interface UsageLimitRequest {
  user_id: string;
  event_type: 'ai_question' | 'skill_sprint_start' | 'skill_sprint_completion' | 'daily_challenge_completion' | 'weekly_challenge_completion' | 'framework_access';
  metadata?: Record<string, any>;
}

interface UsageLimitResponse {
  allowed: boolean;
  reason?: string;
  current_usage?: {
    questions_monthly_used: number;
    challenges_weekly_used: number;
    sprints_monthly_used: number;
  };
  limits?: {
    questions_monthly_limit: number | null;
    challenges_weekly_limit: number | null;
    sprints_monthly_limit: number | null;
  };
  plan?: string;
}

Deno.serve(async (req: Request) => {
  // Handle CORS preflight request
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Parse request
    const { user_id, event_type, metadata = {} } = await req.json() as UsageLimitRequest;

    // Validate required fields
    if (!user_id || !event_type) {
      return new Response(
        JSON.stringify({
          allowed: false,
          reason: "Missing required fields: user_id and event_type are required"
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        }
      );
    }

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user_id)
      .single();

    if (profileError || !profile) {
      return new Response(
        JSON.stringify({
          allowed: false,
          reason: "User profile not found"
        }),
        {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        }
      );
    }

    // Set limits based on plan
    let monthlyLimit: number | null;
    let weeklyLimit: number | null;
    let sprintLimit: number | null;

    switch (profile.plan) {
      case 'free':
        monthlyLimit = 1; // 1 AI question per month
        weeklyLimit = 1;  // 1 challenge per week
        sprintLimit = 1;  // 1 sprint per month
        break;
      case 'pro':
        monthlyLimit = 200; // 200 AI questions per month
        weeklyLimit = 5;   // 5 challenges per week (Mon-Fri)
        sprintLimit = null; // Unlimited sprints
        break;
      case 'team':
        monthlyLimit = null; // Unlimited
        weeklyLimit = null;  // Unlimited
        sprintLimit = null;  // Unlimited
        break;
      default:
        return new Response(
          JSON.stringify({
            allowed: false,
            reason: `Invalid plan: ${profile.plan}`
          }),
          {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" }
          }
        );
    }

    // Check limits based on event type
    let allowed = true;
    let reason = '';

    switch (event_type) {
      case 'ai_question':
        if (monthlyLimit !== null && profile.questions_monthly_used >= monthlyLimit) {
          allowed = false;
          reason = `Monthly AI question limit exceeded for ${profile.plan} plan. Used: ${profile.questions_monthly_used}, Limit: ${monthlyLimit}. Upgrade to access more questions.`;
        }
        break;

      case 'daily_challenge_completion':
      case 'weekly_challenge_completion':
        if (weeklyLimit !== null && profile.challenges_weekly_used >= weeklyLimit) {
          allowed = false;
          reason = `Weekly challenge limit exceeded for ${profile.plan} plan. Used: ${profile.challenges_weekly_used}, Limit: ${weeklyLimit}. Upgrade to access more challenges.`;
        }
        break;

      case 'skill_sprint_start':
      case 'skill_sprint_completion':
        if (sprintLimit !== null && profile.sprints_monthly_used >= sprintLimit) {
          allowed = false;
          reason = `Monthly skill sprint limit exceeded for ${profile.plan} plan. Used: ${profile.sprints_monthly_used}, Limit: ${sprintLimit}. Upgrade to access more sprints.`;
        }
        break;

      case 'framework_access':
        // Free plan has limited framework access
        if (profile.plan === 'free') {
          // You can add specific logic here for framework access limits
          // For now, we'll allow it but you might want to track this separately
        }
        break;

      default:
        return new Response(
          JSON.stringify({
            allowed: false,
            reason: `Unknown event type: ${event_type}`
          }),
          {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" }
          }
        );
    }

    // If allowed, optionally log the usage (you can also do this from the client after successful action)
    if (allowed) {
      try {
        await supabase
          .from('usage_log')
          .insert({
            user_id: user_id,
            plan: profile.plan,
            event_type: event_type,
            metadata: metadata
          });
      } catch (logError) {
        console.error('Failed to log usage:', logError);
        // Don't fail the request if logging fails
      }
    }

    const response: UsageLimitResponse = {
      allowed,
      reason: allowed ? undefined : reason,
      current_usage: {
        questions_monthly_used: profile.questions_monthly_used,
        challenges_weekly_used: profile.challenges_weekly_used,
        sprints_monthly_used: profile.sprints_monthly_used
      },
      limits: {
        questions_monthly_limit: monthlyLimit,
        challenges_weekly_limit: weeklyLimit,
        sprints_monthly_limit: sprintLimit
      },
      plan: profile.plan
    };

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });

  } catch (error) {
    console.error("Edge function error:", error);
    
    return new Response(
      JSON.stringify({
        allowed: false,
        reason: "Internal server error",
        error: error instanceof Error ? error.message : "Unknown error"
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});