import React, { createContext, useContext } from 'react';
import { useSupabaseAuth, User, AuthState } from '../hooks/useSupabaseAuth';
import { useSubscription } from '../hooks/useSubscription';

interface SupabaseContextType extends AuthState {
  signIn: (email: string, password: string) => Promise<{ success: boolean; user?: any; error?: string }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ success: boolean; user?: any; error?: string }>;
  signOut: () => Promise<{ success: boolean; error?: string }>;
  // Subscription-related
  profile: any;
  usageLimits: any;
  planFeatures: any;
  canPerformAction: (actionType: 'ai_question' | 'challenge' | 'sprint') => { canPerform: boolean; reason?: string };
  logUsage: (eventType: any, metadata?: any) => Promise<{ success: boolean; error?: string }>;
}

const SupabaseContext = createContext<SupabaseContextType | undefined>(undefined);

export const useSupabase = () => {
  const context = useContext(SupabaseContext);
  if (context === undefined) {
    throw new Error('useSupabase must be used within a SupabaseProvider');
  }
  return context;
};

interface SupabaseProviderProps {
  children: React.ReactNode;
}

export const SupabaseProvider: React.FC<SupabaseProviderProps> = ({ children }) => {
  const authState = useSupabaseAuth();
  const subscription = useSubscription(authState.user, authState.loading);

  const contextValue = {
    ...authState,
    // Add subscription data
    profile: subscription.profile,
    usageLimits: subscription.usageLimits,
    planFeatures: subscription.planFeatures,
    canPerformAction: subscription.canPerformAction,
    logUsage: subscription.logUsage
  };

  return (
    <SupabaseContext.Provider value={contextValue}>
      {children}
    </SupabaseContext.Provider>
  );
};