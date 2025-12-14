import { useState, useEffect } from 'react';
import { User as SupabaseUser } from '@supabase/supabase-js';
import { DatabaseSync } from '../lib/database-sync';
import { mainSupabase } from '../lib/supabase-clients';

export interface User {
  id: string;
  email: string;
  full_name?: string;
  plan?: 'free' | 'pro' | 'team';
  profile?: any;
}

export interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

export const useSupabaseAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null
  });

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      console.log('🔄 [AUTH] Starting initial session check...');
      try {
        // Add timeout to prevent hanging
        const sessionPromise = mainSupabase.auth.getSession();
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Session check timeout')), 60000)
        );
        
        console.log('📡 [AUTH] Calling getSession...');
        const { data: { session }, error } = await Promise.race([
          sessionPromise,
          timeoutPromise
        ]) as any;
        
        console.log('📡 [AUTH] getSession completed:', { 
          hasSession: !!session, 
          hasUser: !!session?.user,
          error: error?.message 
        });
        
        // Set loading to false immediately to unblock UI
        setAuthState(prev => ({ ...prev, loading: false }));
        
        if (error) {
          console.error('❌ [AUTH] Error getting session:', error);
          setAuthState({ user: null, loading: false, error: error.message });
          return;
        }

        if (session?.user) {
          console.log('👤 [AUTH] User found in session, formatting user data...');
          const user = await formatUser(session.user);
          console.log('✅ [AUTH] User formatted successfully:', { userId: user.id, email: user.email });
          setAuthState({ user, loading: false, error: null });
        } else {
          console.log('🚫 [AUTH] No user found in session');
          setAuthState({ user: null, loading: false, error: null });
        }
      } catch (error) {
        console.error('💥 [AUTH] Failed to get initial session:', error);
        setAuthState({ 
          user: null, 
          loading: false, 
          error: error instanceof Error ? error.message : 'Failed to initialize authentication' 
        });
      }
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = mainSupabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔄 [AUTH] Auth state changed:', event);
        
        // Don't set loading to true for auth state changes to avoid blocking UI
        if (session?.user) {
          console.log('👤 [AUTH] User authenticated via auth state change');
          const user = await formatUser(session.user);
          setAuthState(prev => ({ ...prev, user, error: null }));
        } else {
          console.log('🚫 [AUTH] User signed out via auth state change');
          setAuthState(prev => ({ ...prev, user: null, error: null }));
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Format Supabase user to our User interface
  const formatUser = async (supabaseUser: SupabaseUser): Promise<User> => {
    console.log('🔧 [AUTH] Formatting user:', supabaseUser.id);
    try {
      console.log('📊 [AUTH] Fetching user profile from database...');
      
      // Check if profiles table exists first
      const { data: tableCheck, error: tableError } = await mainSupabase
        .from('profiles')
        .select('id')
        .limit(1);

      if (tableError && tableError.code === '42P01') {
        console.warn('⚠️ [AUTH] Profiles table does not exist, using basic user data');
        return {
          id: supabaseUser.id,
          email: supabaseUser.email || supabaseUser.user_metadata?.email || '',
          full_name: supabaseUser.user_metadata?.full_name || supabaseUser.user_metadata?.name || '',
          plan: 'free',
          profile: null
        };
      }

      // Table exists, proceed with profile fetch
      let { data: profile, error: profileError } = await mainSupabase
        .from('profiles')
        .select('*')
        .eq('id', supabaseUser.id)
        .maybeSingle(); // Use maybeSingle instead of single to handle no rows gracefully
      
      if (profileError) {
        console.error('❌ [AUTH] Error fetching profile:', profileError);
      } else {
        console.log('✅ [AUTH] Profile fetched successfully:', { 
          hasProfile: !!profile, 
          plan: profile?.plan 
        });
      }
      
      // If no profile exists, create one to prevent loading hangs
      if (!profile) {
        console.log('📝 [AUTH] No profile found, creating default profile...');
        try {
          const newProfile = {
            id: supabaseUser.id,
            email: supabaseUser.email || '',
            full_name: supabaseUser.user_metadata?.full_name || supabaseUser.user_metadata?.name || supabaseUser.email || 'User',
            plan: 'free',
            subscription_started_at: new Date().toISOString(),
            marketing_opt_in: false,
            questions_monthly_used: 0,
            challenges_weekly_used: 0,
            sprints_monthly_used: 0,
            last_usage_reset_date: new Date().toISOString(),
            metadata: {}
          };

          const { data: createdProfile, error: createError } = await mainSupabase
            .from('profiles')
            .insert(newProfile)
            .select()
            .single();

          if (createError) {
            console.error('❌ [AUTH] Error creating profile:', createError);
            // Continue with null profile rather than failing completely
          } else {
            console.log('✅ [AUTH] Profile created successfully');
            profile = createdProfile;
          }
        } catch (createError) {
          console.error('💥 [AUTH] Exception creating profile:', createError);
          // Continue with null profile rather than failing completely
        }
      }
      
      console.log('🔄 [AUTH] Starting background database sync...');
      // Start database sync in background (don't await to avoid blocking UI)
      DatabaseSync.syncUserAcrossDatabases(
        supabaseUser.id,
        supabaseUser.email || '',
        supabaseUser.user_metadata?.full_name || supabaseUser.email || 'User'
      ).catch(syncError => {
        console.warn('⚠️ [AUTH] Background database sync failed but continuing:', syncError);
      });
      
      const formattedUser = {
        id: supabaseUser.id,
        email: supabaseUser.email || '',
        full_name: supabaseUser.user_metadata?.full_name || supabaseUser.email,
        plan: profile?.plan || 'free',
        profile: profile
      };
      
      console.log('✅ [AUTH] User formatting completed successfully');
      return formattedUser;
    } catch (error) {
      console.warn('⚠️ [AUTH] Error in formatUser, using defaults:', error);
      return {
        id: supabaseUser.id,
        email: supabaseUser.email || '',
        full_name: supabaseUser.user_metadata?.full_name || supabaseUser.email,
        plan: 'free'
      };
    }
  };

  const signIn = async (email: string, password: string) => {
    console.log('🔐 [AUTH] Starting sign in process...');
    setAuthState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const { data, error } = await mainSupabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      console.log('✅ [AUTH] Sign in successful');
      // Update last login time
      if (data.user) {
        console.log('📊 [AUTH] Updating last login time...');
        await mainSupabase
          .from('profiles')
          .update({ last_login_at: new Date().toISOString() })
          .eq('id', data.user.id);
      }

      // Auth state will be updated via the listener
      return { success: true, user: data.user };
    } catch (error) {
      console.error('❌ [AUTH] Sign in failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Sign in failed';
      setAuthState(prev => ({ ...prev, loading: false, error: errorMessage }));
      return { success: false, error: errorMessage };
    }
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    console.log('📝 [AUTH] Starting sign up process...');
    setAuthState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const { data, error } = await mainSupabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName
          }
        }
      });

      if (error) throw error;

      console.log('✅ [AUTH] Sign up successful');
      return { success: true, user: data.user };
    } catch (error) {
      console.error('❌ [AUTH] Sign up failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Sign up failed';
      setAuthState(prev => ({ ...prev, loading: false, error: errorMessage }));
      return { success: false, error: errorMessage };
    }
  };

  const signInWithGoogle = async () => {
    console.log('🔐 [AUTH] Starting Google OAuth sign in...');
    try {
      const { data, error } = await mainSupabase.auth.signInWithOAuth({
        provider: 'google'
      });

      if (error) throw error;

      console.log('✅ [AUTH] Google OAuth initiated successfully');
      // OAuth providers handle redirects automatically
      return { success: true };
    } catch (error) {
      console.error('❌ [AUTH] Google sign in failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Google sign in failed';
      return { success: false, error: errorMessage };
    }
  };

  const signInWithGitHub = async () => {
    console.log('🔐 [AUTH] Starting GitHub OAuth sign in...');
    try {
      const { data, error } = await mainSupabase.auth.signInWithOAuth({
        provider: 'github'
      });

      if (error) throw error;

      console.log('✅ [AUTH] GitHub OAuth initiated successfully');
      // OAuth providers handle redirects automatically
      return { success: true };
    } catch (error) {
      console.error('❌ [AUTH] GitHub sign in failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'GitHub sign in failed';
      return { success: false, error: errorMessage };
    }
  };

  const signInWithAzure = async () => {
    console.log('🔐 [AUTH] Starting Azure OAuth sign in...');
    try {
      const { data, error } = await mainSupabase.auth.signInWithOAuth({
        provider: 'azure'
      });

      if (error) throw error;

      console.log('✅ [AUTH] Azure OAuth initiated successfully');
      // OAuth providers handle redirects automatically
      return { success: true };
    } catch (error) {
      console.error('❌ [AUTH] Azure sign in failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Azure sign in failed';
      return { success: false, error: errorMessage };
    }
  };

  const signInWithFigma = async () => {
    console.log('🔐 [AUTH] Starting Figma OAuth sign in...');
    try {
      const { data, error } = await mainSupabase.auth.signInWithOAuth({
        provider: 'figma'
      });

      if (error) throw error;

      console.log('✅ [AUTH] Figma OAuth initiated successfully');
      // OAuth providers handle redirects automatically
      return { success: true };
    } catch (error) {
      console.error('❌ [AUTH] Figma sign in failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Figma sign in failed';
      return { success: false, error: errorMessage };
    }
  };
  const signOut = async () => {
    console.log('🚪 [AUTH] Starting sign out process...');
    try {
      const { error } = await mainSupabase.auth.signOut();
      if (error) throw error;
      
      console.log('✅ [AUTH] Sign out successful');
      return { success: true };
    } catch (error) {
      console.error('💥 [AUTH] Sign out failed:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Sign out failed' };
    }
  };

  return {
    ...authState,
    signIn,
    signUp,
    signInWithGoogle,
    signInWithGitHub,
    signInWithAzure,
    signInWithFigma,
    signOut
  };
};