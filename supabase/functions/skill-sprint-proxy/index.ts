// deno-lint-ignore-file no-explicit-any

// CORS headers for all responses
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

// Target webhook URL
const WEBHOOK_URL = "https://profecta.app.n8n.cloud/webhook/skill-sprint-agent";

Deno.serve(async (req: Request) => {
  // Log the incoming request details
  console.log("==== REQUEST RECEIVED ====");
  console.log(`Method: ${req.method}`);
  console.log(`URL: ${req.url}`);
  console.log("Headers:", Object.fromEntries(req.headers));
  
  try {
    // Handle preflight CORS request
    if (req.method === "OPTIONS") {
      console.log("Handling OPTIONS request (CORS preflight)");
      return new Response(null, {
        status: 200,
        headers: corsHeaders,
      });
    }

    // Only accept POST requests
    if (req.method !== "POST") {
      console.log(`Rejecting ${req.method} request - only POST is supported`);
      return new Response(
        JSON.stringify({
          error: "Only POST requests are accepted",
          success: false,
          message: "Please use POST method for this endpoint"
        }),
        {
          status: 200, // Use 200 to avoid client-side fetch errors
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    // Clone the request for logging raw body
    const reqClone = req.clone();
    const rawBody = await reqClone.text();
    console.log("Raw request body:", rawBody);

    // Get the request body
    let requestData;
    try {
      requestData = await req.json();
      // Ensure name field exists for validation with n8n webhook
      if (!requestData.name) {
        requestData.name = "Functions";
      }
      console.log("Parsed request data:", JSON.stringify(requestData));
    } catch (error) {
      console.error("Error parsing request JSON:", error);
      console.error("Error details:", error instanceof Error ? error.message : "Unknown error");
      return new Response(
        JSON.stringify({ 
          error: "Invalid JSON in request body",
          success: false,
          fallback: true,
          message: "Unable to parse request data",
          raw_body: rawBody.substring(0, 100) + (rawBody.length > 100 ? "..." : "")
        }),
        {
          status: 200, // Use 200 to avoid client-side fetch errors
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }
    
    // Log original action and prompt before normalization
    console.log("Original action:", requestData.action);
    console.log("Original prompt:", requestData.prompt);

    // STANDARDIZED ACTION MAPPING
    // Store the original action in the prompt field if it's not one of our standardized actions
    if (!["start_sprint", "get_next_sprint", "continue_sprint"].includes(requestData.action)) {
      console.log(`Normalizing non-standard action '${requestData.action}' to a standard action`);
      
      // Store original action as prompt if not already set
      if (!requestData.prompt) {
        requestData.prompt = requestData.action;
      }
      
      // Map to standardized actions
      if (requestData.action === "get_sprints") {
        requestData.action = "get_next_sprint";
      } else if (requestData.action === "submit_answer" || 
                 requestData.action === "submit_reflection" || 
                 requestData.action === "complete_sprint" ||
                 requestData.action === "get_user_progress" || 
                 requestData.action === "retrospective_check") {
        requestData.action = "continue_sprint";
      } else {
        // Default to get_next_sprint for unknown actions
        requestData.action = "get_next_sprint";
      }
      
      console.log(`Action normalized to: ${requestData.action}, original preserved in prompt: ${requestData.prompt}`);
    }

    // Log request after normalization
    console.log("==== SENDING TO WEBHOOK ====");
    console.log("Webhook URL:", WEBHOOK_URL);
    console.log("Normalized payload:", JSON.stringify(requestData));

    try {
      // Forward the request to the actual webhook
      console.log("Sending fetch request to webhook...");
      const fetchStartTime = Date.now();
      
      const response = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify(requestData),
      });
      
      const fetchEndTime = Date.now();
      const fetchDuration = fetchEndTime - fetchStartTime;
      
      // Log webhook response details
      console.log("==== WEBHOOK RESPONSE RECEIVED ====");
      console.log(`Fetch duration: ${fetchDuration}ms`);
      console.log(`Response status: ${response.status} ${response.statusText}`);
      console.log("Response headers:", Object.fromEntries(response.headers));

      // Get response data
      let responseData;
      const contentType = response.headers.get("Content-Type") || "";
      console.log("Response Content-Type:", contentType);
      
      if (contentType.includes("application/json")) {
        try {
          const responseText = await response.text();
          console.log("Raw JSON response text:", responseText.substring(0, 1000) + (responseText.length > 1000 ? "..." : ""));
          
          try {
            responseData = JSON.parse(responseText);
            console.log("Successfully parsed JSON response");
          } catch (parseError) {
            console.error("Error parsing JSON response:", parseError);
            console.error("Error details:", parseError instanceof Error ? parseError.message : "Unknown error");
            console.error("Problematic JSON text:", responseText.substring(0, 200) + (responseText.length > 200 ? "..." : ""));
            
            console.log("Using fallback response due to JSON parse error");
            responseData = getFallbackResponse(requestData.prompt || requestData.action, requestData.sprint_id);
          }
        } catch (error) {
          console.error("Error reading response text:", error);
          console.error("Error details:", error instanceof Error ? error.message : "Unknown error");
          
          console.log("Using fallback response due to text reading error");
          responseData = getFallbackResponse(requestData.prompt || requestData.action, requestData.sprint_id);
        }
      } else {
        try {
          const text = await response.text();
          console.log("Raw text response:", text.substring(0, 1000) + (text.length > 1000 ? "..." : ""));
          
          // Try to parse as JSON anyway, since some APIs return JSON with incorrect Content-Type
          try {
            responseData = JSON.parse(text);
            console.log("Successfully parsed text response as JSON (despite Content-Type)");
          } catch (parseError) {
            console.error("Could not parse response as JSON:", parseError);
            console.error("Error details:", parseError instanceof Error ? parseError.message : "Unknown error");
            
            console.log("Using fallback response due to non-JSON response");
            responseData = getFallbackResponse(requestData.prompt || requestData.action, requestData.sprint_id);
          }
        } catch (error) {
          console.error("Error reading response text:", error);
          console.error("Error details:", error instanceof Error ? error.message : "Unknown error");
          
          console.log("Using fallback response due to text reading error");
          responseData = getFallbackResponse(requestData.prompt || requestData.action, requestData.sprint_id);
        }
      }
      
      // Log response data preview
      console.log("Response data preview:", 
        typeof responseData === 'string' 
          ? responseData.substring(0, 500) + (responseData.length > 500 ? "..." : "")
          : JSON.stringify(responseData).substring(0, 500) + (JSON.stringify(responseData).length > 500 ? "..." : "")
      );

      // If we didn't get a meaningful response from the webhook, provide a fallback
      if (!responseData || responseData.error) {
        console.warn("Webhook returned error or invalid data, using fallback response");
        console.warn("Response data error:", responseData?.error || "No data");
        
        responseData = await getFallbackFromDatabase(requestData.prompt || requestData.action, requestData.sprint_id);
        console.log("Database fallback response generated:", JSON.stringify(responseData).substring(0, 500) + "...");
      }

      // Prepare final response
      const finalResponse = JSON.stringify(responseData);
      
      console.log("==== SENDING FINAL RESPONSE TO CLIENT ====");
      console.log(`Response size: ${finalResponse.length} characters`);
      console.log("Response status: 200");
      
      // Return the response with CORS headers
      return new Response(finalResponse, {
        status: 200, // Always use 200 for fallback responses
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      });
    } catch (fetchError) {
      console.error("==== FETCH ERROR ====");
      console.error("Error fetching from webhook:", fetchError);
      console.error("Error details:", fetchError instanceof Error ? fetchError.message : "Unknown error");
      console.error("Error stack:", fetchError instanceof Error ? fetchError.stack : "No stack trace available");
      console.warn("Webhook request failed, using fallback response");
      
      // Generate fallback response
      console.log("Generating fallback response for action/prompt:", requestData.prompt || requestData.action);
      const fallbackResponse = await getFallbackFromDatabase(requestData.prompt || requestData.action, requestData.sprint_id);
      console.log("Fallback response:", JSON.stringify(fallbackResponse).substring(0, 500) + "...");
      
      return new Response(
        JSON.stringify({
          ...fallbackResponse,
          fallback: true, // Add flag to indicate this is fallback data
          error_details: fetchError instanceof Error ? fetchError.message : "Unknown error"
        }),
        {
          status: 200,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }
  } catch (error) {
    console.error("==== CRITICAL ERROR ====");
    console.error("Critical error in skill sprint proxy:", error);
    console.error("Error details:", error instanceof Error ? error.message : "Unknown error");
    console.error("Error stack:", error instanceof Error ? error.stack : "No stack trace available");
    
    // Enhanced error handling to prevent undefined error messages
    const errorMessage = error instanceof Error 
      ? error.message 
      : typeof error === 'string' 
        ? error 
        : "An unexpected error occurred";
    
    // Return a safe fallback response for any critical errors
    const fallbackResponse = await getFallbackFromDatabase("unknown", undefined);
    
    return new Response(
      JSON.stringify({
        ...fallbackResponse,
        error: errorMessage,
        fallback: true,
        critical_error: true
      }),
      {
        status: 200, // Always return 200 to prevent client-side fetch failures
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});

// Get fallback data from database first, then use hardcoded fallbacks as a last resort
async function getFallbackFromDatabase(action: string, sprintId?: string): Promise<any> {
  console.log(`Trying to get fallback data from database for action: ${action}, sprintId: ${sprintId || 'none'}`);
  
  try {
    // Initialize supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    if (!supabaseUrl || !supabaseKey) {
      console.log("Supabase environment variables not available, using hardcoded fallback");
      return getFallbackResponse(action, sprintId);
    }

    // Use Supabase JS client
    const { createClient } = await import("npm:@supabase/supabase-js@2.39.0");
    const supabase = createClient(supabaseUrl, supabaseKey);
    
    // Different queries based on the action
    if (action === 'get_sprints' || action === 'get_next_sprint') {
      console.log("Fetching sprints from skill_sprint_metadata table");
      
      const { data, error } = await supabase
        .from('skill_sprint_metadata')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);
      
      if (error) {
        console.error("Error fetching from database:", error);
        return getFallbackResponse(action, sprintId);
      }
      
      if (data && data.length > 0) {
        console.log(`Found ${data.length} sprints in database`);
        // Transform to expected format
        return data.map(sprint => ({
          id: sprint.id,
          title: sprint.title,
          description: sprint.type || '',
          duration: '30-45 min',
          difficulty: sprint.category || 'Intermediate',
          tags: sprint.tags || [],
          week: Math.floor(Math.random() * 5) + 1, // Random week number for now
          xp_reward: 150,
          created_at: sprint.created_at,
          is_featured: sprint.enabled
        }));
      }
    } 
    
    else if (action === 'start_sprint' && sprintId) {
      console.log(`Fetching sprint data for ID: ${sprintId}`);
      
      const { data, error } = await supabase
        .from('skill_sprint_metadata')
        .select('*')
        .eq('id', sprintId)
        .single();
      
      if (error || !data) {
        console.error("Error fetching sprint from database:", error);
        return getFallbackResponse(action, sprintId);
      }
      
      console.log("Found sprint in database:", data.title);
      
      // Generate steps from RAG context
      const steps = [
        {
          id: 1,
          question: 'What approach would you take to handle this situation?',
          options: [
            'Use data-driven prioritization frameworks',
            'Focus on stakeholder consensus',
            'Make an executive decision',
            'Delegate the decision to the team'
          ]
        },
        {
          id: 2,
          question: 'What information would you need to make a good decision?',
          options: [
            'Current metrics and user feedback',
            'Business impact assessment',
            'Technical complexity evaluation',
            'All of the above'
          ]
        },
        {
          id: 3,
          question: 'How would you communicate your process and decision?',
          options: [
            'Written document with supporting data',
            'In-person presentation to stakeholders',
            'Decision matrix with transparent scoring',
            'Multi-stage communication strategy with different formats'
          ]
        }
      ];
      
      return {
        id: data.id,
        title: data.title,
        scenario: data.rag_context || 'No scenario provided',
        skills_tagged: data.tags || [],
        difficulty: data.category || 'Intermediate',
        steps: steps,
        is_featured: data.enabled,
        description: data.type || '',
        duration: '30-45 min',
        xp_reward: 150
      };
    }
    
    // Fallback to hardcoded responses for other actions
    console.log("No suitable database data found, using hardcoded fallback");
    return getFallbackResponse(action, sprintId);
    
  } catch (dbError) {
    console.error("Database fallback error:", dbError);
    console.log("Using hardcoded fallback due to database error");
    return getFallbackResponse(action, sprintId);
  }
}

// Provide hardcoded fallback responses as a last resort
function getFallbackResponse(action: string, sprintId?: string): any {
  console.log(`Generating hardcoded fallback response for action: ${action}, sprintId: ${sprintId || 'none'}`);
  
  // Use the preserved original action (prompt) to determine the correct fallback
  switch(action) {
    case 'get_sprints':
    case 'get_next_sprint':
      console.log("Generating sprints list fallback");
      return [
        {
          id: 'sprint_dynamic_001',
          title: 'Product Prioritization Mastery',
          description: 'Master frameworks like RICE, Value vs Effort, and Kano Model to make strategic prioritization decisions.',
          duration: '45 min',
          difficulty: 'Intermediate',
          tags: ['Prioritization', 'Strategic Thinking', 'Stakeholder Management'],
          week: 1,
          xp_reward: 150,
          created_at: new Date().toISOString(),
          is_featured: true
        },
        {
          id: 'sprint_dynamic_002',
          title: 'User Story & Acceptance Criteria',
          description: 'Learn to write compelling user stories and clear acceptance criteria that drive development success.',
          duration: '35 min',
          difficulty: 'Beginner',
          tags: ['User Stories', 'Requirements', 'Communication'],
          week: 2,
          xp_reward: 100,
          created_at: new Date().toISOString()
        },
        {
          id: 'sprint_dynamic_003',
          title: 'Metrics & KPI Design',
          description: 'Design meaningful metrics that actually drive product decisions and business outcomes.',
          duration: '50 min',
          difficulty: 'Advanced',
          tags: ['Analytics', 'Metrics', 'Data-Driven Decisions'],
          week: 3,
          xp_reward: 200,
          created_at: new Date().toISOString()
        }
      ];
      
    case 'start_sprint':
      console.log("Generating start_sprint fallback for sprint ID:", sprintId);
      return {
        id: sprintId || 'sprint_dynamic_001',
        title: 'Product Prioritization Challenge',
        scenario: 'You are the product manager for a growing SaaS platform. Your engineering team has capacity to build only one major feature this quarter. Your CEO wants a revenue-driving feature, your CTO wants to reduce technical debt, and your customers are asking for usability improvements. How do you prioritize?',
        skills_tagged: ['Prioritization', 'Stakeholder Management', 'Strategic Thinking'],
        difficulty: 'Intermediate',
        steps: [
          {
            id: 1,
            question: 'Which prioritization framework would be most appropriate in this scenario?',
            options: [
              'RICE (Reach, Impact, Confidence, Effort)',
              'MoSCoW (Must have, Should have, Could have, Won\'t have)',
              'Cost of Delay / CD3',
              'Kano Model'
            ],
            correct: 0
          },
          {
            id: 2,
            question: 'What critical information is missing that you would need to properly prioritize?',
            options: [
              'Current customer churn metrics',
              'Revenue impact estimates for each option',
              'Technical debt impact on future velocity',
              'All of the above'
            ],
            correct: 3
          },
          {
            id: 3,
            question: 'How would you communicate your decision to stakeholders?',
            options: [
              'Present options with a clear recommendation and supporting data',
              'Defer to the CEO since revenue is the primary company goal',
              'Build consensus by choosing a compromise solution',
              'Split the engineering team to work on multiple priorities simultaneously'
            ],
            correct: 0
          }
        ],
        is_featured: true,
        description: 'Master frameworks like RICE, Value vs Effort, and Kano Model to make strategic prioritization decisions.',
        duration: '45 min',
        xp_reward: 150
      };
      
    case 'submit_answer':
      console.log("Generating submit_answer fallback");
      return {
        success: true,
        feedback: "Good choice! This approach helps you balance multiple factors and make data-driven decisions.",
        score: 90
      };
      
    case 'submit_reflection':
      console.log("Generating submit_reflection fallback");
      return {
        success: true,
        feedback: "Thank you for your reflection. Your insights show good understanding of the concepts covered.",
        recommendations: [
          "Consider diving deeper into quantitative prioritization methods",
          "Practice communicating prioritization decisions to different audiences",
          "Explore ways to balance short-term business needs with long-term technical health"
        ]
      };
      
    case 'complete_sprint':
      console.log("Generating complete_sprint fallback for sprint ID:", sprintId);
      return {
        success: true,
        message: "Sprint completed successfully!",
        xp_earned: 150,
        feedback: "Great work! You've demonstrated strong product thinking in this challenge."
      };
      
    case 'get_user_progress':
      console.log("Generating user_progress fallback");
      return {
        completedSprints: 3,
        totalXp: 450,
        currentStreak: 2
      };
      
    case 'retrospective_check':
      console.log("Generating retrospective_check fallback");
      return {
        shouldShowRetrospective: false,
        message: "Not enough sprints completed yet"
      };
      
    case 'continue_sprint':
      console.log("Generating generic continue_sprint fallback");
      // Generic fallback for continue_sprint without a specific prompt
      return {
        success: true,
        message: "Your progress has been saved",
        next_step: "continue"
      };
      
    default:
      console.log(`Generating default fallback for unknown action: ${action}`);
      return {
        success: false,
        message: "Unknown action or fallback response provided",
        action: action,
        note: "This is a fallback response. The actual webhook may be unavailable."
      };
  }
}