import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSupabase } from '../components/SupabaseProvider';

function AuthCallback() {
  const navigate = useNavigate();
  const { user, loading } = useSupabase();

  useEffect(() => {
    // Wait for auth state to be determined
    if (!loading) {
      if (user) {
        // Successfully authenticated, redirect to home or intended destination
        const intendedDestination = sessionStorage.getItem('authRedirectTo') || '/';
        sessionStorage.removeItem('authRedirectTo'); // Clean up
        navigate(intendedDestination, { replace: true });
      } else {
        // Authentication failed, redirect to login
        navigate('/login', { replace: true });
      }
    }
  }, [user, loading, navigate]);

  // Show loading state while processing OAuth callback
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-accent-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-secondary">Completing sign in...</p>
      </div>
    </div>
  );
}

export default AuthCallback;