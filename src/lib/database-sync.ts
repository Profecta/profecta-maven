import { dailySupabase, mavenSupabase } from './supabase-clients';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  current_streak: number;
  longest_streak: number;
  total_challenges_completed: number;
  total_sprints_completed: number;
  total_xp: number;
  level: number;
  created_at: string;
  updated_at: string;
}

// Cross-database user synchronization
export class DatabaseSync {
  static async syncUserAcrossDatabases(userId: string, email: string, fullName: string): Promise<void> {
    try {
      console.log('🔄 [DB SYNC] Starting user sync across databases...');
      
      // First, try to use the edge function for cross-database sync with better error handling
      try {
        const dailyUrl = import.meta.env.VITE_SUPABASE_DAILY_URL;
        const dailyAnonKey = import.meta.env.VITE_SUPABASE_DAILY_ANON_KEY;
        
        // Try Daily database edge function first
        if (dailyUrl && dailyAnonKey) {
          try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
            
            const response = await fetch(`${dailyUrl}/functions/v1/user-sync`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${dailyAnonKey}`
              },
              body: JSON.stringify({
                user_id: userId,
                email: email,
                full_name: fullName
              }),
              signal: controller.signal
            });
            
            clearTimeout(timeoutId);

            if (response.ok) {
              const result = await response.json();
              console.log('✅ [DB SYNC] Daily edge function sync result:', result);
              
              // If edge function succeeded, we're done
              if (result.success) {
                console.log('✅ [DB SYNC] User synchronized successfully via Daily edge function');
                return;
              }
            } else {
              const errorText = await response.text();
              console.warn('⚠️ [DB SYNC] Daily edge function failed, trying Maven edge function. Error:', errorText);
            }
          } catch (fetchError: any) {
            if (fetchError.name === 'AbortError') {
              console.warn('⚠️ [DB SYNC] Daily edge function timed out');
            } else {
              console.warn('⚠️ [DB SYNC] Daily edge function fetch failed:', fetchError);
            }
          }
        }

        // Try Maven database edge function as fallback
        const mavenUrl = import.meta.env.VITE_SUPABASE_MAVEN_URL;
        const mavenAnonKey = import.meta.env.VITE_SUPABASE_MAVEN_ANON_KEY;
        
        if (mavenUrl && mavenAnonKey) {
          try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
            
            const response = await fetch(`${mavenUrl}/functions/v1/user-sync`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${mavenAnonKey}`
              },
              body: JSON.stringify({
                user_id: userId,
                email: email,
                full_name: fullName
              }),
              signal: controller.signal
            });
            
            clearTimeout(timeoutId);

            if (response.ok) {
              const result = await response.json();
              console.log('✅ [DB SYNC] Maven edge function sync result:', result);
              
              // If edge function succeeded, we're done
              if (result.success) {
                console.log('✅ [DB SYNC] User synchronized successfully via Maven edge function');
                return;
              }
            } else {
              const errorText = await response.text();
              console.warn('⚠️ [DB SYNC] Maven edge function failed, falling back to client-side sync. Error:', errorText);
            }
          } catch (fetchError: any) {
            if (fetchError.name === 'AbortError') {
              console.warn('⚠️ [DB SYNC] Maven edge function timed out');
            } else {
              console.warn('⚠️ [DB SYNC] Maven edge function fetch failed:', fetchError);
            }
          }
        }
      } catch (edgeError) {
        console.warn('⚠️ [DB SYNC] Edge function error, falling back to client-side sync:', edgeError);
      }
      
      // Client-side fallback: Try to sync to both databases independently
      let dailySuccess = false;
      let mavenSuccess = false;
      
      // Try Daily database sync with timeout and better error handling
      try {
        console.log('🔄 [DB SYNC] Attempting Daily database client-side sync...');
        
        // Add a timeout to the Daily database operation
        const dailyPromise = dailySupabase
          .from('user_profiles')
          .upsert({
            id: userId,
            email: email,
            full_name: fullName,
            current_streak: 0,
            longest_streak: 0,
            total_challenges_completed: 0,
            total_sprints_completed: 0,
            total_xp: 0,
            level: 1,
            updated_at: new Date().toISOString()
          }, {
            onConflict: 'id'
          });
        
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Daily database operation timed out')), 8000)
        );
        
        const { error: dailyProfileError } = await Promise.race([dailyPromise, timeoutPromise]) as any;

        if (dailyProfileError) {
          console.error('❌ [DB SYNC] Daily profile sync error:', dailyProfileError);
        } else {
          console.log('✅ [DB SYNC] Daily database sync completed successfully');
          dailySuccess = true;
        }
      } catch (dailyError) {
        console.error('❌ [DB SYNC] Daily database sync failed:', dailyError);
      }

      // Try to sync to Maven database independently
      try {
        console.log('🔄 [DB SYNC] Attempting Maven database client-side sync...');
        
        // Add a timeout to the Maven database operation
        const mavenPromise = mavenSupabase
          .from('user_sync')
          .upsert({
            user_id: userId,
            email: email,
            full_name: fullName,
            maven_db_synced_at: new Date().toISOString()
          }, {
            onConflict: 'user_id'
          });
        
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Maven database operation timed out')), 8000)
        );
        
        const { error: mavenSyncError } = await Promise.race([mavenPromise, timeoutPromise]) as any;

        if (mavenSyncError) {
          // Check for specific error codes that indicate table doesn't exist
          if (mavenSyncError.code === 'PGRST106' || 
              mavenSyncError.code === '42P01' || 
              mavenSyncError.code === 'PGRST204' ||
              (mavenSyncError.message?.includes('relation') && mavenSyncError.message?.includes('does not exist')) ||
              mavenSyncError.message?.includes('404')) {
            console.warn('⚠️ [DB SYNC] Maven user_sync table does not exist, skipping Maven sync');
            mavenSuccess = true; // Don't treat this as a failure
          } else {
            console.warn('⚠️ [DB SYNC] Maven sync failed, but continuing:', mavenSyncError);
          }
        } else {
          console.log('✅ [DB SYNC] Maven sync completed successfully');
          mavenSuccess = true;
        }
      } catch (mavenError: any) {
        // Handle various error types that indicate table doesn't exist
        if (mavenError.message?.includes('timed out') ||
            mavenError.message?.includes('404') || 
            mavenError.status === 404 ||
            mavenError.code === '42P01' ||
            mavenError.code === 'PGRST204' ||
            (mavenError.message?.includes('relation') && mavenError.message?.includes('does not exist'))) {
          console.warn('⚠️ [DB SYNC] Maven sync issue (table not found or timeout), skipping Maven sync');
          mavenSuccess = true; // Don't treat this as a failure
        } else {
          console.warn('⚠️ [DB SYNC] Maven sync failed, but continuing:', mavenError);
        }
      }

      // Consider sync successful if at least one database worked, or provide graceful degradation
      if (!dailySuccess && !mavenSuccess) {
        console.warn('⚠️ [DB SYNC] Both database syncs failed, but allowing user to continue with limited functionality');
        // Don't throw error - allow user to continue with demo mode
      } else if (!dailySuccess) {
        console.warn('⚠️ [DB SYNC] Daily database sync failed, but Maven sync succeeded');
      } else if (!mavenSuccess) {
        console.warn('⚠️ [DB SYNC] Maven database sync failed, but Daily sync succeeded');
      }

      console.log(`✅ [DB SYNC] User sync completed - Daily: ${dailySuccess ? 'success' : 'failed'}, Maven: ${mavenSuccess ? 'success' : 'failed'}`);
    } catch (error) {
      console.error('💥 [DB SYNC] Failed to sync user across databases:', error);
      // Don't throw error to prevent blocking user authentication
      console.warn('⚠️ [DB SYNC] Continuing without full sync - user can still use the application');
    }
  }

  static async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await dailySupabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle(); // Use maybeSingle() instead of single() to handle no results gracefully

      if (error) {
        console.error('❌ [DB SYNC] Error fetching user profile:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('💥 [DB SYNC] Failed to get user profile:', error);
      return null;
    }
  }

  static async updateUserProgress(userId: string, updates: Partial<UserProfile>): Promise<void> {
    try {
      const { error } = await dailySupabase
        .from('user_profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId);

      if (error) {
        console.error('❌ [DB SYNC] Error updating user progress:', error);
        throw error;
      }

      console.log('✅ [DB SYNC] User progress updated successfully');
    } catch (error) {
      console.error('💥 [DB SYNC] Failed to update user progress:', error);
      throw error;
    }
  }

  // Get user's current status across both databases
  static async getUserStatus(userId: string): Promise<{
    profile: UserProfile | null;
    mavenSyncStatus: boolean;
    dailySyncStatus: boolean;
  }> {
    try {
      const profile = await this.getUserProfile(userId);
      
      // Try to check Maven sync status, but don't fail if table doesn't exist
      let mavenSyncStatus = false;
      try {
        const { data: mavenSync, error } = await mavenSupabase
          .from('user_sync')
          .select('*')
          .eq('user_id', userId)
          .maybeSingle(); // Use maybeSingle() here too
        
        mavenSyncStatus = !error && mavenSync !== null;
      } catch (error: any) {
        // If table doesn't exist or other errors, just set status to false
        if (error.message?.includes('404') || 
            error.status === 404 ||
            error.code === '42P01' ||
            error.code === 'PGRST204' ||
            (error.message?.includes('relation') && error.message?.includes('does not exist'))) {
          console.warn('⚠️ [DB SYNC] Maven user_sync table not found during status check');
        } else {
          console.warn('⚠️ [DB SYNC] Maven status check failed:', error);
        }
        mavenSyncStatus = false;
      }

      return {
        profile,
        mavenSyncStatus,
        dailySyncStatus: profile !== null
      };
    } catch (error) {
      console.error('💥 [DB SYNC] Failed to get user status:', error);
      return {
        profile: null,
        mavenSyncStatus: false,
        dailySyncStatus: false
      };
    }
  }

  // Real-time synchronization setup
  static setupRealtimeSync(userId: string): () => void {
    console.log('🔄 [DB SYNC] Setting up real-time synchronization...');

    // Subscribe to changes in daily database
    const dailySubscription = dailySupabase
      .channel('user_progress_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'user_profiles',
        filter: `id=eq.${userId}`
      }, (payload) => {
        console.log('📊 [DB SYNC] User progress changed:', payload);
        // Handle real-time updates here
      })
      .subscribe();

    // Try to subscribe to changes in maven database if available
    let mavenSubscription: any = null;
    try {
      mavenSubscription = mavenSupabase
        .channel('maven_session_changes')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'maven_sessions',
          filter: `user_id=eq.${userId}`
        }, (payload) => {
          console.log('🤖 [DB SYNC] Maven session changed:', payload);
          // Handle real-time updates here
        })
        .subscribe();
    } catch (error) {
      console.warn('⚠️ [DB SYNC] Could not set up Maven real-time sync:', error);
    }

    // Return cleanup function
    return () => {
      console.log('🧹 [DB SYNC] Cleaning up real-time subscriptions...');
      dailySupabase.removeChannel(dailySubscription);
      if (mavenSubscription) {
        mavenSupabase.removeChannel(mavenSubscription);
      }
    };
  }
}