import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  Eye, 
  EyeOff, 
  Mail, 
  Lock, 
  User, 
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
  Bell,
  Star,
  Rocket,
  Users,
  Trophy,
  Figma
} from 'lucide-react';
import Navigation from '../components/Navigation';
import { useSupabase } from '../components/SupabaseProvider';

function Signup() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signUp, signInWithGoogle, signInWithGitHub, signInWithAzure, signInWithFigma } = useSupabase();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false,
    notifyWhenReady: true
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isLoading, setIsLoading] = useState(false);

  // Form validation
  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    
    // Full name validation
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = 'Please enter your full name';
    }
    
    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = 'Password must contain uppercase, lowercase, and number';
    }
    
    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    // Terms validation
    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = 'Please accept the terms and conditions';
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
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    setErrors({});
    
    try {
      const result = await signUp(formData.email, formData.password, formData.fullName);
      
      if (result.success) {
        // Show success message and redirect
        alert('🎉 Welcome to Profecta! Your account has been created successfully.');
        navigate('/', { replace: true });
      } else {
        setErrors({ general: result.error || 'Signup failed' });
      }
    } catch (error) {
      console.error('Signup error:', error);
      setErrors({ general: 'An unexpected error occurred' });
    } finally {
      setIsLoading(false);
    }
  };

  const isFormValid = formData.fullName && formData.email && formData.password && 
                     formData.confirmPassword && formData.agreeToTerms && Object.keys(errors).length === 0;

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
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center min-h-[85vh]">
          
          {/* Left Side - Branding & Benefits */}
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
                  src="/Profecta Logo Icon copy copy copy.png" 
                  alt="Profecta" 
                  className="h-16 w-16 object-contain"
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
                  <p className="text-accent-blue font-medium">Smarter thinking. Better product.</p>
                </div>
              </div>
              
              <h2 className="text-4xl font-bold mb-6 leading-tight">
                <span className="bg-gradient-primary text-transparent bg-clip-text">
                  Master Product Thinking
                </span>
                <br />
                Through Daily Practice
              </h2>
              <p className="text-xl text-secondary leading-relaxed mb-8">
                Join thousands of product managers building better thinking habits with 
                daily challenges, skill sprints, and AI-powered guidance from Maven.
              </p>
            </motion.div>

            {/* Benefits List */}
            <motion.div
              className="space-y-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              {[
                { 
                  icon: <Brain className="w-6 h-6" />, 
                  title: "AI-Powered Learning", 
                  description: "Get personalized guidance from Maven, your AI product mentor" 
                },
                { 
                  icon: <Target className="w-6 h-6" />, 
                  title: "Daily Challenges", 
                  description: "Build consistent habits with 15-minute practice sessions" 
                },
                { 
                  icon: <Zap className="w-6 h-6" />, 
                  title: "Strategic Frameworks", 
                  description: "Master proven methodologies from top product leaders" 
                }
              ].map((benefit, index) => (
                <motion.div
                  key={index}
                  className="flex items-start gap-4"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                >
                  <div className="w-12 h-12 rounded-full bg-accent-blue/10 flex items-center justify-center text-accent-blue shrink-0">
                    {benefit.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-1">{benefit.title}</h3>
                    <p className="text-secondary">{benefit.description}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* Social Proof */}
            <motion.div
              className="mt-12 p-6 bg-background-light/50 rounded-2xl border border-secondary/10"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
            >
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="flex items-center justify-center gap-1 mb-2">
                    <Users className="w-5 h-5 text-accent-blue" />
                    <span className="text-2xl font-bold">2K+</span>
                  </div>
                  <p className="text-sm text-secondary">Product Managers</p>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1 mb-2">
                    <Star className="w-5 h-5 text-accent-blue" />
                    <span className="text-2xl font-bold">4.9</span>
                  </div>
                  <p className="text-sm text-secondary">Average Rating</p>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1 mb-2">
                    <Trophy className="w-5 h-5 text-accent-blue" />
                    <span className="text-2xl font-bold">50K+</span>
                  </div>
                  <p className="text-sm text-secondary">Challenges Completed</p>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Side - Signup Form */}
          <motion.div
            className="w-full max-w-lg mx-auto lg:mx-0"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <motion.div
              className="bg-background-light/80 backdrop-blur-xl rounded-3xl p-8 border-2 border-secondary/10 shadow-2xl relative overflow-hidden"
              whileHover={{ 
                borderColor: 'rgba(0, 163, 255, 0.3)',
                boxShadow: '0 25px 50px rgba(0, 163, 255, 0.1)'
              }}
              transition={{ duration: 0.3 }}
            >
              {/* Card background glow */}
              <motion.div 
                className="absolute inset-0 bg-gradient-primary opacity-5 rounded-3xl"
                animate={{
                  opacity: [0.05, 0.1, 0.05]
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
                    className="inline-flex items-center gap-2 bg-accent-blue/10 text-accent-blue px-4 py-2 rounded-full mb-6"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span className="text-sm font-medium">Start Your Journey</span>
                  </motion.div>
                  
                  <motion.h2 
                    className="text-3xl font-bold mb-2"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.4 }}
                  >
                    Create Your Profecta Account
                  </motion.h2>
                  <motion.p 
                    className="text-secondary"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.5 }}
                  >
                    Join thousands of product leaders building better thinking habits
                  </motion.p>
                </div>

                {/* Error Message */}
                {errors.general && (
                  <motion.div
                    className="mb-6 p-4 bg-red-400/10 border border-red-400/30 rounded-xl flex items-center gap-3"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    <AlertCircle className="w-5 h-5 text-red-400" />
                    <div>
                      <p className="text-red-400 font-medium">{errors.general}</p>
                    </div>
                  </motion.div>
                )}

                {/* Signup Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Full Name Field */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.6 }}
                  >
                    <label htmlFor="fullName" className="block text-sm font-medium mb-2">
                      Full Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <User className={`w-5 h-5 transition-colors ${
                          errors.fullName ? 'text-red-400' : formData.fullName ? 'text-accent-blue' : 'text-secondary'
                        }`} />
                      </div>
                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        className={`w-full pl-12 pr-4 py-4 bg-background border-2 rounded-xl focus:outline-none transition-all duration-300 ${
                          errors.fullName 
                            ? 'border-red-400 focus:border-red-400 focus:ring-2 focus:ring-red-400/20' 
                            : 'border-secondary/20 focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20'
                        }`}
                        placeholder="Enter your full name"
                      />
                    </div>
                    {errors.fullName && (
                      <motion.div
                        className="mt-2 flex items-center gap-2 text-red-400 text-sm"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <AlertCircle className="w-4 h-4" />
                        <span>{errors.fullName}</span>
                      </motion.div>
                    )}
                  </motion.div>

                  {/* Email Field */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.7 }}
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
                        className={`w-full pl-12 pr-4 py-4 bg-background border-2 rounded-xl focus:outline-none transition-all duration-300 ${
                          errors.email 
                            ? 'border-red-400 focus:border-red-400 focus:ring-2 focus:ring-red-400/20' 
                            : 'border-secondary/20 focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20'
                        }`}
                        placeholder="Enter your email"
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
                    transition={{ duration: 0.6, delay: 0.8 }}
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
                        className={`w-full pl-12 pr-12 py-4 bg-background border-2 rounded-xl focus:outline-none transition-all duration-300 ${
                          errors.password 
                            ? 'border-red-400 focus:border-red-400 focus:ring-2 focus:ring-red-400/20' 
                            : 'border-secondary/20 focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20'
                        }`}
                        placeholder="Create a strong password"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-secondary hover:text-primary transition-colors"
                        onClick={() => setShowPassword(!showPassword)}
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
                        <span>{errors.password}</span>
                      </motion.div>
                    )}
                  </motion.div>

                  {/* Confirm Password Field */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.9 }}
                  >
                    <label htmlFor="confirmPassword" className="block text-sm font-medium mb-2">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Lock className={`w-5 h-5 transition-colors ${
                          errors.confirmPassword ? 'text-red-400' : formData.confirmPassword ? 'text-accent-blue' : 'text-secondary'
                        }`} />
                      </div>
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        id="confirmPassword"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                        className={`w-full pl-12 pr-12 py-4 bg-background border-2 rounded-xl focus:outline-none transition-all duration-300 ${
                          errors.confirmPassword 
                            ? 'border-red-400 focus:border-red-400 focus:ring-2 focus:ring-red-400/20' 
                            : 'border-secondary/20 focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20'
                        }`}
                        placeholder="Confirm your password"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-secondary hover:text-primary transition-colors"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <motion.div
                        className="mt-2 flex items-center gap-2 text-red-400 text-sm"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <AlertCircle className="w-4 h-4" />
                        <span>{errors.confirmPassword}</span>
                      </motion.div>
                    )}
                  </motion.div>

                  {/* Checkboxes */}
                  <motion.div
                    className="space-y-4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 1.0 }}
                  >
                    {/* Notify when ready */}
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        name="notifyWhenReady"
                        checked={formData.notifyWhenReady}
                        onChange={handleInputChange}
                        className="w-5 h-5 mt-0.5 rounded border-2 border-secondary/20 text-accent-blue focus:ring-accent-blue focus:ring-2 focus:ring-offset-0 bg-background"
                        disabled={isLoading}
                      />
                      <div>
                        <span className="text-sm font-medium">Send me product insights and tips</span>
                        <p className="text-xs text-secondary mt-1">Weekly newsletter with PM frameworks and strategies</p>
                      </div>
                    </label>

                    {/* Terms and conditions */}
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        name="agreeToTerms"
                        checked={formData.agreeToTerms}
                        onChange={handleInputChange}
                        className="w-5 h-5 mt-0.5 rounded border-2 border-secondary/20 text-accent-blue focus:ring-accent-blue focus:ring-2 focus:ring-offset-0 bg-background"
                        disabled={isLoading}
                      />
                      <span className="text-sm text-secondary">
                        I agree to the <button type="button" className="text-accent-blue hover:underline">Terms of Service</button> and{' '}
                        <button type="button" className="text-accent-blue hover:underline">Privacy Policy</button>
                      </span>
                    </label>
                    {errors.agreeToTerms && (
                      <motion.div
                        className="flex items-center gap-2 text-red-400 text-sm"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <AlertCircle className="w-4 h-4" />
                        <span>{errors.agreeToTerms}</span>
                      </motion.div>
                    )}
                  </motion.div>

                  {/* Submit Button */}
                  <motion.button
                    type="submit"
                    disabled={!isFormValid || isLoading}
                    className={`w-full py-4 px-6 rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2 relative overflow-hidden ${
                      isFormValid && !isLoading
                        ? 'bg-gradient-primary text-background hover:opacity-90 hover:shadow-glow'
                        : 'bg-secondary/20 text-secondary cursor-not-allowed'
                    }`}
                    whileHover={isFormValid && !isLoading ? { scale: 1.02 } : {}}
                    whileTap={isFormValid && !isLoading ? { scale: 0.98 } : {}}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 1.1 }}
                  >
                    {isLoading ? (
                      <>
                        <motion.div
                          className="w-5 h-5 border-2 border-background/30 border-t-background rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        />
                        <span>Joining Waitlist...</span>
                      </>
                    ) : (
                      <>
                        <Rocket className="w-5 h-5" />
                        <span>Create Account</span>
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
                </form>

                {/* Login Link */}
                <motion.div
                  className="mt-8 text-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 1.4 }}
                >
                  <p className="text-secondary">
                    Already have an account?{' '}
                    <Link 
                      to="/login" 
                      className="text-accent-blue hover:text-accent-blue/80 font-medium transition-colors"
                    >
                      Sign in
                    </Link>
                  </p>
                </motion.div>

                {/* Security Note */}
                <motion.div
                  className="mt-6 flex items-center justify-center gap-2 text-accent-blue text-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.5 }}
                >
                  <Shield className="w-4 h-4" />
                  <p>Your data is encrypted and secure</p>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default Signup;