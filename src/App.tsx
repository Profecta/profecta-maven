import React from 'react';
import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useLocation, Navigate } from 'react-router-dom';
import { SupabaseProvider } from './components/SupabaseProvider';
import { useSupabase } from './components/SupabaseProvider';
import { useMemo } from 'react';
import Home from './pages/Home';
import About from './pages/About';
import SkillSprints from './pages/SkillSprints';
import MavenCopilot from './pages/MavenCopilot';
import MavenChat from './pages/MavenChat';
import Strategize from './pages/Strategize';
import Pricing from './pages/Pricing';
import HowItWorks from './pages/HowItWorks';
import Login from './pages/Login';
import Signup from './pages/Signup';
import DailyChallenges from './pages/DailyChallenges';
import EnterpriseForm from './pages/EnterpriseForm';
import Investors from './pages/Investors';
import Insights from './pages/Insights';
import InvestorPresentation from './pages/InvestorPresentation';

// Component to handle scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

// Protected Route component - TEMPORARILY DISABLED FOR DEVELOPMENT
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  // 🔥 DEVELOPMENT MODE: OAuth disabled for AI backend testing
  // TODO: Re-enable authentication before production deployment

  // Check for development override flag
  const isDevelopmentMode = import.meta.env.VITE_DISABLE_AUTH === 'true' || import.meta.env.DEV;

  if (isDevelopmentMode) {
    console.log('🔧 [AUTH] Development mode: OAuth disabled for AI backend testing');
    return <>{children}</>;
  }

  // Normal authentication flow for production
  const { user, loading } = useSupabase();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-accent-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-secondary">Loading your Profecta workspace...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    // Store intended destination for after login
    sessionStorage.setItem('authRedirectTo', location.pathname);
    // Redirect to login page but remember where they tried to go
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

// Public Route component (redirects authenticated users away from login/signup)
function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useSupabase();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-accent-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-secondary">Loading...</p>
        </div>
      </div>
    );
  }

  if (user) {
    // Redirect authenticated users to home
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

// Inner component that uses Router context
function AppContent() {
  const { pathname } = useLocation();
  
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/about" element={<About />} />
        <Route path="/investors" element={<Investors />} />
        <Route path="/investor/deck" element={<InvestorPresentation />} />
        <Route path="/insights" element={<Insights />} />
        
        {/* Authentication routes */}
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
        
        {/* Protected routes */}
        <Route path="/sprints" element={<ProtectedRoute><SkillSprints /></ProtectedRoute>} />
        <Route path="/skill-sprint/play" element={<ProtectedRoute><SkillSprints /></ProtectedRoute>} />
        <Route path="/skill-sprint/play/:id" element={<ProtectedRoute><SkillSprints /></ProtectedRoute>} />
        <Route path="/maven" element={<ProtectedRoute><MavenCopilot /></ProtectedRoute>} />
        <Route path="/maven-chat" element={<ProtectedRoute><MavenChat /></ProtectedRoute>} />
        <Route path="/strategize" element={<ProtectedRoute><Strategize /></ProtectedRoute>} />
        <Route path="/strategize/board" element={<ProtectedRoute><Strategize /></ProtectedRoute>} />
        <Route path="/strategize/meeting" element={<ProtectedRoute><Strategize /></ProtectedRoute>} />
        <Route path="/strategize/projects" element={<ProtectedRoute><Strategize /></ProtectedRoute>} />
        <Route path="/challenges" element={<ProtectedRoute><DailyChallenges /></ProtectedRoute>} />
        <Route path="/enterprise-form" element={<EnterpriseForm />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <Router>
      <SupabaseProvider>
        <div className="App">
          <AppContent />
        </div>
      </SupabaseProvider>
    </Router>
  );
}

export default App;