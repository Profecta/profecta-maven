import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  Eye, 
  EyeOff, 
  Mail, 
  Lock, 
  ArrowRight, 
  CheckCircle, 
  AlertCircle,
  Github,
  Chrome,
  Sparkles,
  Brain,
  Target,
  Zap,
  Shield,
  Users
} from 'lucide-react';
import { Figma } from 'lucide-react';
import Navigation from '../components/Navigation';
import { useSupabase } from '../components/SupabaseProvider';

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, signInWithGoogle, signInWithGitHub, signInWithAzure, signInWithFigma } = useSupabase();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [isLoading, setIsLoading] = useState(false);

  // Form validation
  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};
    
    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear errors when user starts typing
    if (errors[name as keyof typeof errors]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    setErrors({});
    
    try {
      const result = await signIn(formData.email, formData.password);
      
      if (result.success) {
        // Redirect to the page they were trying to access, or home
        const from = (location.state as any)?.from?.pathname || '/';
        navigate(from, { replace: true });
      } else {
        setErrors({ password: result.error || 'Login failed' });
      }
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      setErrors({ password: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  const isFormValid = formData.email && formData.password && Object.keys(errors).length === 0;

  return (
    <div className="min-h-screen bg-background text-primary">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <motion.div 
          className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-primary opacity-5 rounded-full blur-[120px]"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.05, 0.1, 0.05]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div 
          className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gradient-primary opacity-5 rounded-full blur-[100px]"
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.05, 0.08, 0.05]
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
        />
      </div>

      <Navigation currentPath={location.pathname} />

      <div className="container mx-auto px-4 pt-32 pb-20 relative z-10">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center min-h-[80vh]">
          
          {/* Left Side - Branding & Illustration */}
          <motion.div
            className="hidden lg:flex flex-col justify-center"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              className="mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <motion.img 
                  src="/Profecta_Logo Icon - White copy copy.png" 
                  alt="Profecta" 
                  className="h-16 w-16 object-contain filter drop-shadow-lg"
                  animate={{
                    rotate: [0, 5, 0, -5, 0],
                    scale: [1, 1.05, 1]
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-primary text-transparent bg-clip-text">
                    Profecta
                  </h1>
                  <p className="text-accent-blue font-medium">Smarter Thinking. Better Product.</p>
                </div>
              </div>
              
              <h2 className="text-3xl font-bold mb-4">
                Welcome Back to Your Product Mastery Journey
              </h2>
              <p className="text-xl text-secondary leading-relaxed mb-8">
                Continue advancing your product leadership with AI-powered skill development, 
                strategic frameworks, and Maven's personalized guidance.
              </p>
              
              {/* Enhanced Value Propositions */}
              <motion.div
                className="bg-background-light/30 rounded-2xl p-6 mb-8 border border-accent-blue/20"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
              >
                <h3 className="text-lg font-bold text-accent-blue mb-4">What's Waiting for You:</h3>
                <div className="grid grid-cols-1 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-accent-blue"></div>
                    <span className="text-secondary">Your personalized learning dashboard</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-accent-blue"></div>
                    <span className="text-secondary">Progress tracking across skill sprints & challenges</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-accent-blue"></div>
                    <span className="text-secondary">Maven AI conversations and strategic insights</span>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* Feature highlights */}
            <motion.div
              className="space-y-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              {[
                { icon: <Brain className="w-6 h-6" />, title: "Maven AI Copilot", text: "Your personal AI strategist for product decisions" },
                { icon: <Target className="w-6 h-6" />, title: "Skill Sprints", text: "Deep-dive challenges that build PM expertise" },
                { icon: <Zap className="w-6 h-6" />, title: "Daily Practice", text: "15-minute challenges to sharpen thinking habits" }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  className="flex items-start gap-4 p-4 rounded-xl bg-background-light/20 border border-accent-blue/10 hover:border-accent-blue/30 transition-all duration-300"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                  whileHover={{ scale: 1.02, boxShadow: '0 5px 15px rgba(0, 163, 255, 0.1)' }}
                >
                  <div className="w-12 h-12 rounded-xl bg-accent-blue/10 flex items-center justify-center text-accent-blue shrink-0">
                    {feature.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-primary mb-1">{feature.title}</h4>
                    <p className="text-sm text-secondary">{feature.text}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* Trust Indicators */}
            <motion.div
              className="mt-12 p-6 bg-gradient-to-r from-accent-blue/5 to-green-400/5 rounded-2xl border border-accent-blue/20"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
            >
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-accent-blue mb-2">2K+</div>
                  <p className="text-xs text-secondary">Product Leaders</p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-accent-blue mb-2">50K+</div>
                  <p className="text-xs text-secondary">Challenges Completed</p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-accent-blue mb-2">4.9★</div>
                  <p className="text-xs text-secondary">User Rating</p>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Side - Login Form */}
          <motion.div
            className="w-full max-w-lg mx-auto lg:mx-0"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <motion.div
              className="bg-background-light/90 backdrop-blur-xl rounded-3xl p-10 border-2 border-secondary/20 shadow-2xl relative overflow-hidden"
              whileHover={{ 
                borderColor: 'rgba(0, 163, 255, 0.3)',
                boxShadow: '0 25px 50px rgba(0, 163, 255, 0.15)'
              }}
              transition={{ duration: 0.3 }}
            >
              {/* Card background glow */}
              <motion.div 
                className="absolute inset-0 bg-gradient-primary opacity-8 rounded-3xl"
                animate={{
                  opacity: [0.08, 0.15, 0.08]
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
              
              <div className="relative z-10">
                {/* Header */}
                <div className="text-center mb-8">
                  <motion.div
                    className="inline-flex items-center gap-2 bg-accent-blue/15 text-accent-blue px-5 py-2.5 rounded-full mb-6 border border-accent-blue/20"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Welcome Back</span>
                  </motion.div>
                  
                  <h2 className="text-3xl font-bold mb-2">Sign In to Profecta</h2>
                  <p className="text-secondary">Continue your product mastery journey</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Email Field */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.6 }}
                  >
                    <label htmlFor="email" className="block text-sm font-medium mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Mail className={`w-5 h-5 transition-colors ${
                          errors.email ? 'text-red-400' : formData.email ? 'text-accent-blue' : 'text-secondary'
                        }`} />
                      </div>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className={`w-full pl-12 pr-4 py-4 bg-background/80 border-2 rounded-xl focus:outline-none transition-all duration-300 text-lg ${
                          errors.email 
                            ? 'border-red-400 focus:border-red-400 focus:ring-2 focus:ring-red-400/20' 
                            : 'border-secondary/30 focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/30 hover:border-secondary/40'
                        }`}
                        placeholder="Enter your email"
                        disabled={isLoading}
                      />
                    </div>
                    {errors.email && (
                      <motion.div
                        className="mt-2 flex items-center gap-2 text-red-400 text-sm"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <AlertCircle className="w-4 h-4" />
                        <span>{errors.email}</span>
                      </motion.div>
                    )}
                  </motion.div>

                  {/* Password Field */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.7 }}
                  >
                    <label htmlFor="password" className="block text-sm font-medium mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Lock className={`w-5 h-5 transition-colors ${
                          errors.password ? 'text-red-400' : formData.password ? 'text-accent-blue' : 'text-secondary'
                        }`} />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        id="password"
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        className={`w-full pl-12 pr-12 py-4 bg-background/80 border-2 rounded-xl focus:outline-none transition-all duration-300 text-lg ${
                          errors.password 
                            ? 'border-red-400 focus:border-red-400 focus:ring-2 focus:ring-red-400/20' 
                            : 'border-secondary/30 focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/30 hover:border-secondary/40'
                        }`}
                        placeholder="Enter your password"
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-secondary hover:text-primary transition-colors"
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={isLoading}
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                    {errors.password && (
                      <motion.div
                        className="mt-2 flex items-center gap-2 text-red-400 text-sm"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <AlertCircle className="w-4 h-4" />
                        <span>
                          {errors.password === 'Email not confirmed' 
                            ? 'Please check your inbox for a confirmation email and click the link to activate your account. If you don\'t see it, check your spam folder.'
                            : errors.password
                          }
                        </span>
                      </motion.div>
                    )}
                  </motion.div>

                  {/* Remember Me & Forgot Password */}
                  <motion.div
                    className="flex items-center justify-between"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.8 }}
                  >
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        name="rememberMe"
                        checked={formData.rememberMe}
                        onChange={handleInputChange}
                        className="w-4 h-4 rounded border-2 border-secondary/20 text-accent-blue focus:ring-accent-blue focus:ring-2 focus:ring-offset-0 bg-background"
                      />
                      <span className="text-sm text-secondary">Remember me</span>
                    </label>
                    
                    <button
                      type="button"
                      className="text-sm text-accent-blue hover:text-accent-blue/80 transition-colors"
                      onClick={() => {
                        // Placeholder for forgot password functionality
                        alert('Forgot password functionality coming soon!');
                      }}
                      disabled={isLoading}
                    >
                      Forgot password?
                    </button>
                  </motion.div>

                  {/* Submit Button */}
                  <motion.button
                    type="submit"
                    disabled={!isFormValid || isLoading}
                    className={`w-full py-5 px-6 rounded-xl font-bold text-lg transition-all duration-300 flex items-center justify-center gap-2 relative overflow-hidden ${
                      isFormValid && !isLoading
                        ? 'bg-gradient-primary text-background hover:opacity-90 hover:shadow-glow transform hover:scale-[1.02]'
                        : 'bg-secondary/20 text-secondary cursor-not-allowed'
                    }`}
                    whileHover={isFormValid && !isLoading ? { scale: 1.02 } : {}}
                    whileTap={isFormValid && !isLoading ? { scale: 0.98 } : {}}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.9 }}
                  >
                    {isLoading ? (
                      <>
                        <motion.div
                          className="w-5 h-5 border-2 border-background/30 border-t-background rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        />
                        <span>Signing In...</span>
                      </>
                    ) : (
                      <>
                        <span>Continue to Profecta</span>
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                    
                    {isFormValid && !isLoading && (
                      <motion.span
                        className="absolute inset-0 bg-white opacity-0 hover:opacity-10 transition-opacity rounded-xl"
                        whileHover={{ opacity: 0.1 }}
                      />
                    )}
                  </motion.button>

                  {/* Social Login Options */}
                  <motion.div
                    className="relative"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 1.0 }}
                  >
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-secondary/30"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-4 bg-background-light text-secondary">Or continue with</span>
                    </div>
                  </motion.div>

                  <motion.div
                    className="grid grid-cols-2 gap-3"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 1.1 }}
                  >
                    <button
                      type="button"
                      className="flex items-center justify-center gap-2 py-3 px-3 border-2 border-secondary/30 rounded-xl hover:border-accent-blue hover:bg-accent-blue/10 transition-all duration-300 font-medium text-sm"
                      onClick={signInWithGoogle}
                      disabled={isLoading}
                    >
                      <Chrome className="w-5 h-5" />
                      <span>Google</span>
                    </button>
                    <button
                      type="button"
                      className="flex items-center justify-center gap-2 py-3 px-3 border-2 border-secondary/30 rounded-xl hover:border-accent-blue hover:bg-accent-blue/10 transition-all duration-300 font-medium text-sm"
                      onClick={signInWithGitHub}
                      disabled={isLoading}
                    >
                      <Github className="w-5 h-5" />
                      <span>GitHub</span>
                    </button>
                    <button
                      type="button"
                      className="flex items-center justify-center gap-2 py-3 px-3 border-2 border-secondary/30 rounded-xl hover:border-accent-blue hover:bg-accent-blue/10 transition-all duration-300 font-medium text-sm"
                      onClick={signInWithAzure}
                      disabled={isLoading}
                    >
                      <Users className="w-5 h-5" />
                      <span>Azure</span>
                    </button>
                    <button
                      type="button"
                      className="flex items-center justify-center gap-2 py-3 px-3 border-2 border-secondary/30 rounded-xl hover:border-accent-blue hover:bg-accent-blue/10 transition-all duration-300 font-medium text-sm"
                      onClick={signInWithFigma}
                      disabled={isLoading}
                    >
                      <Figma className="w-5 h-5" />
                      <span>Figma</span>
                    </button>
                  </motion.div>
                </form>

                {/* Sign Up Link */}
                <motion.div
                  className="mt-8 text-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 1.2 }}
                >
                  <p className="text-secondary text-lg">
                    Don't have an account?{' '}
                    <Link 
                      to="/signup" 
                      className="text-accent-blue hover:text-accent-blue/80 font-bold transition-colors underline decoration-accent-blue/50 hover:decoration-accent-blue"
                    >
                      Join Profecta free
                    </Link>
                  </p>
                </motion.div>
                
                {/* Security Badge */}
                <motion.div
                  className="mt-6 flex items-center justify-center gap-2 text-accent-blue/80 text-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.3 }}
                >
                  <Shield className="w-4 h-4" />
                  <span>Secure login with enterprise-grade encryption</span>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default Login;