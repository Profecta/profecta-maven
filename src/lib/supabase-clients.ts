import { createClient } from '@supabase/supabase-js';

// Main Supabase Configuration (for authentication and profiles)
const mainSupabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const mainSupabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Validate main Supabase configuration
if (!mainSupabaseUrl || !mainSupabaseAnonKey) {
  console.error('❌ Missing Main Supabase environment variables');
  console.error('Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file');
  throw new Error('Missing required Supabase configuration for authentication');
}

export const mainSupabase = createClient(
  mainSupabaseUrl, 
  mainSupabaseAnonKey, 
  {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
  global: {
    fetch: (url, options = {}) => {
      // Add timeout to all fetch requests
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
      
      return fetch(url, {
        ...options,
        signal: controller.signal
      }).finally(() => {
        clearTimeout(timeoutId);
      });
    }
  }
});

// Daily PM Challenge / Skill Sprint Database
const dailySupabaseUrl = import.meta.env.VITE_SUPABASE_DAILY_URL;
const dailySupabaseAnonKey = import.meta.env.VITE_SUPABASE_DAILY_ANON_KEY;

if (!dailySupabaseUrl || !dailySupabaseAnonKey) {
  console.warn('⚠️ Missing Daily PM Challenge Supabase environment variables - some features may be limited');
}

// Only create dailySupabase if we have valid credentials
export const dailySupabase = dailySupabaseUrl && dailySupabaseAnonKey ? createClient(
  dailySupabaseUrl, 
  dailySupabaseAnonKey, 
  {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
  global: {
    fetch: (url, options = {}) => {
      // Add timeout to all fetch requests
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      return fetch(url, {
        ...options,
        signal: controller.signal
      }).finally(() => {
        clearTimeout(timeoutId);
      });
    }
  }
}) : mainSupabase; // Fallback to main Supabase if daily config is missing

// Maven Database
const mavenSupabaseUrl = import.meta.env.VITE_SUPABASE_MAVEN_URL;
const mavenSupabaseAnonKey = import.meta.env.VITE_SUPABASE_MAVEN_ANON_KEY;

if (!mavenSupabaseUrl || !mavenSupabaseAnonKey) {
  console.warn('⚠️ Missing Maven Supabase environment variables - some features may be limited');
}

// Create a smart Maven Supabase client that fails gracefully
let mavenSupabaseInstance: any = null;

const createMavenSupabase = () => {
  if (mavenSupabaseInstance) return mavenSupabaseInstance;
  
  if (!mavenSupabaseUrl || !mavenSupabaseAnonKey) {
    console.warn('⚠️ Maven Supabase not configured, using main Supabase as fallback');
    mavenSupabaseInstance = mainSupabase;
    return mavenSupabaseInstance;
  }
  
  try {
    mavenSupabaseInstance = createClient(
      mavenSupabaseUrl, 
      mavenSupabaseAnonKey, 
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
        realtime: {
          params: {
            eventsPerSecond: 10,
          },
        },
        global: {
          fetch: async (url, options = {}) => {
            // Add timeout and connection check to all fetch requests
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout for faster fallback
            
            try {
              const response = await fetch(url, {
                ...options,
                signal: controller.signal
              });
              
              // If we get a connection refused or timeout, switch to fallback
              if (!response.ok && (response.status === 0 || response.status >= 500)) {
                console.warn('⚠️ Maven Supabase connection failed, switching to fallback');
                mavenSupabaseInstance = mainSupabase;
                throw new Error('Maven Supabase unavailable');
              }
              
              return response;
            } catch (error) {
              clearTimeout(timeoutId);
              
              // On any fetch error, switch to mainSupabase as fallback
              if (error instanceof Error && (error.name === 'AbortError' || error.message.includes('refused'))) {
                console.warn('⚠️ Maven Supabase connection refused/timeout, switching to main Supabase fallback');
                mavenSupabaseInstance = mainSupabase;
              }
              
              throw error;
            } finally {
              clearTimeout(timeoutId);
            }
          }
        }
      }
    );
    
    console.log('✅ Maven Supabase client created successfully');
    return mavenSupabaseInstance;
  } catch (error) {
    console.error('❌ Failed to create Maven Supabase client, using main Supabase fallback:', error);
    mavenSupabaseInstance = mainSupabase;
    return mavenSupabaseInstance;
  }
};

// Export a getter function that returns the appropriate client
export const mavenSupabase = new Proxy({}, {
  get(target, prop) {
    const client = createMavenSupabase();
    return client[prop];
  }
});

// Types for better TypeScript support
export type Database = {
  // Daily PM Challenge / Skill Sprint Database Schema
  daily: {
    Tables: {
      user_profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          created_at: string;
          updated_at: string;
          current_streak: number;
          longest_streak: number;
          total_challenges_completed: number;
          total_sprints_completed: number;
          total_xp: number;
          level: number;
        };
        Insert: Omit<Database['daily']['Tables']['user_profiles']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['daily']['Tables']['user_profiles']['Insert']>;
      };
      daily_challenges: {
        Row: {
          id: string;
          day: number;
          week: number;
          type: string;
          product_type: string;
          lifecycle_stage: string;
          team_goal: string;
          situation: string;
          task: string;
          creative_twist: string | null;
          skill_focus: string[];
          xp_reward: number;
          created_at: string;
        };
        Insert: Omit<Database['daily']['Tables']['daily_challenges']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['daily']['Tables']['daily_challenges']['Insert']>;
      };
      user_challenge_completions: {
        Row: {
          id: string;
          user_id: string;
          challenge_id: string;
          action_response: string;
          result_response: string;
          completed_at: string;
          score: number | null;
        };
        Insert: Omit<Database['daily']['Tables']['user_challenge_completions']['Row'], 'id' | 'completed_at'>;
        Update: Partial<Database['daily']['Tables']['user_challenge_completions']['Insert']>;
      };
      skill_sprints: {
        Row: {
          id: string;
          title: string;
          description: string;
          duration: string;
          difficulty: string;
          skills: string[];
          week: number;
          xp_reward: number;
          created_at: string;
        };
        Insert: Omit<Database['daily']['Tables']['skill_sprints']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['daily']['Tables']['skill_sprints']['Insert']>;
      };
      user_sprint_completions: {
        Row: {
          id: string;
          user_id: string;
          sprint_id: string;
          session_id: string;
          answers: string[];
          reflection: string;
          score: number;
          completed_at: string;
        };
        Insert: Omit<Database['daily']['Tables']['user_sprint_completions']['Row'], 'id' | 'completed_at'>;
        Update: Partial<Database['daily']['Tables']['user_sprint_completions']['Insert']>;
      };
    };
  };
  // Maven Database Schema
  maven: {
    Tables: {
      maven_sessions: {
        Row: {
          id: string;
          user_id: string;
          session_id: string;
          context: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['maven']['Tables']['maven_sessions']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['maven']['Tables']['maven_sessions']['Insert']>;
      };
      maven_messages: {
        Row: {
          id: string;
          session_id: string;
          role: 'user' | 'assistant';
          content: string;
          metadata: Record<string, any> | null;
          created_at: string;
        };
        Insert: Omit<Database['maven']['Tables']['maven_messages']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['maven']['Tables']['maven_messages']['Insert']>;
      };
      user_sync: {
        Row: {
          id: string;
          user_id: string;
          email: string;
          full_name: string;
          daily_db_synced_at: string | null;
          maven_db_synced_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['maven']['Tables']['user_sync']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['maven']['Tables']['user_sync']['Insert']>;
      };
    };
  };
};