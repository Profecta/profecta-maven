// User sync edge function - handles cross-database user synchronization
import { createClient } from "npm:@supabase/supabase-js@2.39.0";

// Define the response types
interface SyncResponse {
  success: boolean;
  message: string;
  dailyStatus?: {
    profileCreated: boolean;
    profileExists: boolean;
    error?: string;
  };
  mavenStatus?: {
    syncCreated: boolean;
    syncExists: boolean;
    error?: string;
  };
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

Deno.serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    // Get the request body
    let requestBody;
    try {
      requestBody = await req.json();
      console.log("Received request body:", JSON.stringify(requestBody));
    } catch (parseError) {
      console.error("Failed to parse request body:", parseError);
      return new Response(
        JSON.stringify({
          success: false,
          message: "Invalid request body format. Expected JSON."
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        }
      );
    }

    // Support both formats: { user_id, email, full_name } and { name: "Functions" }
    let user_id, email, full_name;

    if (requestBody.name === "Functions" && !requestBody.user_id) {
      // If it's just a validation request with { name: "Functions" }, return success
      console.log("Received validation request with name: 'Functions'");
      return new Response(
        JSON.stringify({
          success: true,
          message: "Edge function is operational",
          validated: true
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        }
      );
    } else {
      // Extract user data from request
      user_id = requestBody.user_id;
      email = requestBody.email;
      full_name = requestBody.full_name;
    }

    // Validate inputs
    if (!user_id || !email) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Missing required fields: user_id and email are required"
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        }
      );
    }

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(user_id)) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Invalid user_id format. Must be a valid UUID."
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        }
      );
    }

    // Get environment variables - try custom ones first, then fall back to built-in ones
    const dailyUrl = Deno.env.get("SUPABASE_DAILY_URL") || Deno.env.get("SUPABASE_URL");
    const dailyServiceKey = Deno.env.get("SUPABASE_DAILY_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const mavenUrl = Deno.env.get("SUPABASE_MAVEN_URL") || Deno.env.get("SUPABASE_URL");
    const mavenServiceKey = Deno.env.get("SUPABASE_MAVEN_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    console.log("Environment variables loaded:", {
      dailyUrl: dailyUrl ? "present" : "missing",
      dailyServiceKey: dailyServiceKey ? "present" : "missing",
      mavenUrl: mavenUrl ? "present" : "missing",
      mavenServiceKey: mavenServiceKey ? "present" : "missing"
    });

    // Initialize response object
    const response: SyncResponse = {
      success: true,
      message: "User sync completed",
      dailyStatus: {
        profileCreated: false,
        profileExists: false
      },
      mavenStatus: {
        syncCreated: false,
        syncExists: false
      }
    };

    // Handle Daily DB sync if configured
    if (dailyUrl && dailyServiceKey) {
      console.log("Setting up Daily Supabase client");
      const dailySupabase = createClient(dailyUrl, dailyServiceKey);

      try {
        // Check if user exists in Daily DB
        const { data: existingProfile, error: profileError } = await dailySupabase
          .from("user_profiles")
          .select("id")
          .eq("id", user_id)
          .maybeSingle();

        if (profileError) {
          console.error("Error checking Daily profile:", profileError);
          response.dailyStatus!.error = profileError.message;
        } else {
          response.dailyStatus!.profileExists = !!existingProfile;
          console.log("Daily profile exists:", response.dailyStatus!.profileExists);

          // Create/update user in Daily DB
          const { error: upsertError } = await dailySupabase
            .from("user_profiles")
            .upsert({
              id: user_id,
              email: email,
              full_name: full_name || email.split("@")[0],
              current_streak: 0,
              longest_streak: 0,
              total_challenges_completed: 0,
              total_sprints_completed: 0,
              total_xp: 0,
              level: 1,
              updated_at: new Date().toISOString()
            }, {
              onConflict: "id"
            });

          if (upsertError) {
            console.error("Error upserting Daily profile:", upsertError);
            response.dailyStatus!.error = upsertError.message;
          } else {
            console.log("Daily profile upsert successful");
            response.dailyStatus!.profileCreated = !response.dailyStatus!.profileExists;
          }
        }
      } catch (dailyError) {
        console.error("Exception during Daily DB operations:", dailyError);
        response.dailyStatus!.error = dailyError instanceof Error ? dailyError.message : "Unknown Daily DB error";
      }
    } else {
      console.warn("Daily Supabase configuration missing");
      response.dailyStatus!.error = "Daily Supabase configuration missing";
    }

    // Handle Maven DB sync - use current instance if no custom URLs provided
    if (mavenUrl && mavenServiceKey) {
      console.log("Setting up Maven Supabase client");
      const mavenSupabase = createClient(mavenUrl, mavenServiceKey);

      try {
        // Check if user sync record exists
        const { data: existingSync, error: syncError } = await mavenSupabase
          .from("user_sync")
          .select("id")
          .eq("user_id", user_id)
          .maybeSingle();

        if (syncError) {
          console.error("Error checking Maven sync:", syncError);
          response.mavenStatus!.error = syncError.message;
        } else {
          response.mavenStatus!.syncExists = !!existingSync;
          console.log("Maven sync exists:", response.mavenStatus!.syncExists);

          // Create/update user sync record
          const { error: upsertError } = await mavenSupabase
            .from("user_sync")
            .upsert({
              user_id: user_id,
              email: email,
              full_name: full_name || email.split("@")[0],
              maven_db_synced_at: new Date().toISOString()
            }, {
              onConflict: "user_id"
            });

          if (upsertError) {
            console.error("Error upserting Maven sync:", upsertError);
            response.mavenStatus!.error = upsertError.message;
          } else {
            console.log("Maven sync upsert successful");
            response.mavenStatus!.syncCreated = !response.mavenStatus!.syncExists;
          }
        }
      } catch (mavenError) {
        console.error("Exception during Maven DB operations:", mavenError);
        response.mavenStatus!.error = mavenError instanceof Error ? mavenError.message : "Unknown Maven DB error";
      }
    } else {
      // Try to sync to current instance (this edge function's database)
      console.log("Trying to use current instance for Maven sync");
      try {
        const currentSupabase = createClient(
          Deno.env.get("SUPABASE_URL")!,
          Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
        );

        const { data: existingSync, error: syncError } = await currentSupabase
          .from("user_sync")
          .select("id")
          .eq("user_id", user_id)
          .maybeSingle();

        if (syncError) {
          console.error("Error checking current instance sync:", syncError);
          response.mavenStatus!.error = syncError.message;
        } else {
          response.mavenStatus!.syncExists = !!existingSync;
          console.log("Current instance sync exists:", response.mavenStatus!.syncExists);

          const { error: upsertError } = await currentSupabase
            .from("user_sync")
            .upsert({
              user_id: user_id,
              email: email,
              full_name: full_name || email.split("@")[0],
              maven_db_synced_at: new Date().toISOString()
            }, {
              onConflict: "user_id"
            });

          if (upsertError) {
            console.error("Error upserting current instance sync:", upsertError);
            response.mavenStatus!.error = upsertError.message;
          } else {
            console.log("Current instance sync upsert successful");
            response.mavenStatus!.syncCreated = !response.mavenStatus!.syncExists;
          }
        }
      } catch (currentError) {
        console.error("Exception during current instance sync:", currentError);
        response.mavenStatus!.error = currentError instanceof Error ? currentError.message : "Unknown current DB error";
      }
    }

    // Determine overall success - consider it successful if at least one database worked
    const dailySuccess = !response.dailyStatus?.error;
    const mavenSuccess = !response.mavenStatus?.error;
    
    if (!dailySuccess && !mavenSuccess) {
      response.success = false;
      response.message = "Sync failed for both databases";
    } else if (!dailySuccess) {
      response.success = true;
      response.message = "Sync completed with Daily database errors";
    } else if (!mavenSuccess) {
      response.success = true;
      response.message = "Sync completed with Maven database errors";
    }

    console.log("Returning sync response:", JSON.stringify(response));
    return new Response(JSON.stringify(response), {
      status: response.success ? 200 : 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });

  } catch (error) {
    console.error("Unhandled error in user-sync edge function:", error);
    
    return new Response(
      JSON.stringify({
        success: false,
        message: error instanceof Error ? error.message : "Unknown error in edge function"
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});