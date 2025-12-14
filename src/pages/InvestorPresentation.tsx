import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  ArrowRight, 
  Eye, 
  EyeOff, 
  Lock, 
  Unlock, 
  Shield, 
  CheckCircle, 
  Users, 
  TrendingUp, 
  DollarSign, 
  Target, 
  Brain, 
  Zap, 
  Globe, 
  BarChart3, 
  PieChart, 
  LineChart, 
  Calendar, 
  Mail, 
  Phone, 
  ExternalLink, 
  Star, 
  Award, 
  Lightbulb, 
  Rocket, 
  Building, 
  Briefcase, 
  Crown, 
  Sparkles,
  Menu,
  X,
  ArrowUpRight,
  BookOpen,
  MessageSquare,
  ChevronRight,
  Plus,
  Minus,
  Download,
  Share2
} from 'lucide-react';

interface HolographicCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

const HolographicCard: React.FC<HolographicCardProps> = ({ children, className = "", delay = 0 }) => (
  <motion.div
    className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-background/80 to-background-light/60 backdrop-blur-xl border border-accent-blue/30 ${className}`}
    initial={{ opacity: 0, y: 20, scale: 0.95 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ duration: 0.6, delay }}
    whileHover={{ 
      scale: 1.02,
      boxShadow: '0 25px 50px rgba(0, 163, 255, 0.25)',
      borderColor: 'rgba(0, 163, 255, 0.5)'
    }}
  >
    {/* Corner accents */}
    <div className="absolute top-0 left-0 w-6 h-6 border-l-2 border-t-2 border-accent-blue opacity-50" />
    <div className="absolute top-0 right-0 w-6 h-6 border-r-2 border-t-2 border-accent-blue opacity-50" />
    <div className="absolute bottom-0 left-0 w-6 h-6 border-l-2 border-b-2 border-accent-blue opacity-50" />
    <div className="absolute bottom-0 right-0 w-6 h-6 border-r-2 border-b-2 border-accent-blue opacity-50" />
    
    {/* Shimmer effect */}
    <motion.div
      className="absolute inset-0 bg-gradient-to-r from-transparent via-accent-blue/5 to-transparent"
      animate={{ x: ['-100%', '100%'] }}
      transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
    />
    
    {children}
  </motion.div>
);

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  decimals?: number;
}

const AnimatedCounter: React.FC<AnimatedCounterProps> = ({ 
  value, 
  prefix = "", 
  suffix = "", 
  duration = 2,
  decimals = 0 
}) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const startTime = Date.now();
    const startValue = 0;
    
    const updateCounter = () => {
      const now = Date.now();
      const elapsed = (now - startTime) / 1000;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentValue = startValue + (value - startValue) * easeOut;
      
      setDisplayValue(currentValue);
      
      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        setDisplayValue(value);
      }
    };
    
    updateCounter();
  }, [value, duration]);

  return (
    <span>
      {prefix}{displayValue.toFixed(decimals)}{suffix}
    </span>
  );
};

const ParticleField: React.FC = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {Array(50).fill(0).map((_, i) => (
      <motion.div
        key={i}
        className="absolute w-1 h-1 bg-accent-blue rounded-full opacity-30"
        style={{
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
        }}
        animate={{
          y: [0, -100, 0],
          opacity: [0, 1, 0],
        }}
        transition={{
          duration: Math.random() * 3 + 2,
          repeat: Infinity,
          delay: Math.random() * 2,
          ease: "easeInOut"
        }}
      />
    ))}
  </div>
);

export default function InvestorPresentation() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [emailCaptured, setEmailCaptured] = useState(false);
  const [investorEmail, setInvestorEmail] = useState('');
  const [isCapturingEmail, setIsCapturingEmail] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState('');
  const [activeSection, setActiveSection] = useState('hero');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Section refs for IntersectionObserver
  const sectionRefs = useRef<{ [key: string]: HTMLElement | null }>({});

  const sections = [
    { id: 'hero', label: 'Overview', icon: <Eye className="w-4 h-4" /> },
    { id: 'market', label: 'Market', icon: <Globe className="w-4 h-4" /> },
    { id: 'edge', label: 'Our Edge', icon: <Zap className="w-4 h-4" /> },
    { id: 'business', label: 'Business', icon: <Building className="w-4 h-4" /> },
    { id: 'terms', label: 'Terms', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'projections', label: 'Projections', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'team', label: 'Team', icon: <Users className="w-4 h-4" /> },
    { id: 'cta', label: 'Contact', icon: <Mail className="w-4 h-4" /> }
  ];

  const marketData = [
    { label: 'TAM', value: 462, description: 'Global L&D market by 2027' },
    { label: 'SAM', value: 300, description: 'PM education market' },
    { label: 'SOM', value: 2000, description: 'Tech firms with PM teams', isFirms: true }
  ];

  const businessMetrics = [
    { icon: <Users className="w-6 h-6" />, value: '100', label: 'Early Users', change: '+1000%' },
    { icon: <Building className="w-6 h-6" />, value: '2', label: 'Enterprise Pilots', change: 'New' },
    { icon: <DollarSign className="w-6 h-6" />, value: '35%', label: 'Weekly Retention', change: '+12%' },
    { icon: <Target className="w-6 h-6" />, value: '3', label: 'Paid Partnerships', change: 'Pipeline' }
  ];

  const financialProjections = [
    {
      year: 'Year 1',
      revenue: 588000,
      users: 1000,
      focus: 'Infrastructure & Growth Ops',
      cac: 50,
      ltv: 588,
      arr: 180000
    },
    {
      year: 'Year 2', 
      revenue: 3430000,
      users: 5000,
      focus: 'Enterprise + Institutional',
      cac: 130,
      ltv: 2300,
      arr: 950000
    },
    {
      year: 'Year 3',
      revenue: 10560000,
      users: 12000,
      focus: 'Scale + Integrations',
      cac: 200,
      ltv: 3500,
      arr: 2750000
    }
  ];

  const teamMembers = [
    {
      name: 'Jamelle Eugene',
      role: 'Founder & CPO',
      background: 'Former athlete turned operator. Led patented product launches and AI-first teams.',
      image: '/team/jamelle.jpg',
      linkedin: '#'
    },
    {
      name: 'Jane Doe',
      role: 'CTO',
      background: 'Ex-edtech leader who scaled platforms to 500K+ users',
      image: '/team/sarah.jpg',
      linkedin: '#'
    },
    {
      name: 'John Doe',
      role: 'Head of Content',
      background: 'Veteran PM coach & curriculum designer',
      image: '/team/marcus.jpg',
      linkedin: '#'
    }
  ];

  const investmentTerms = [
    { label: 'Raise Amount', value: '$750,000' },
    { label: 'Min Investment', value: '$25,000' },
    { label: 'Type', value: 'Convertible Note' },
    { label: 'Interest', value: '6% Annual' },
    { label: 'Term', value: '24 Months' },
    { label: 'Valuation Cap', value: '$5M' }
  ];

  const faqData = [
    {
      question: 'What is a convertible note?',
      answer: 'A convertible note is a form of short-term debt that converts into equity at a future fundraising round. Instead of getting shares today, your investment turns into stock when Profecta raises a priced round—at a discount or valuation cap.'
    },
    {
      question: 'What does a $5M valuation cap mean?',
      answer: 'It means your investment converts to equity as if the company were valued at no more than $5 million, even if our next round is priced higher—giving you an early investor advantage.'
    },
    {
      question: 'What happens at the end of the 2-year term?',
      answer: 'If we haven\'t raised a qualified round, the note matures, and you may choose repayment or conversion terms depending on the terms of our convertible note agreement.'
    },
    {
      question: 'Why are you raising $750,000?',
      answer: 'To accelerate platform development, grow our user base, launch key integrations, and close enterprise pilots. These funds help us reach profitability within 24–30 months.'
    },
    {
      question: 'Who can invest?',
      answer: 'Accredited investors or institutions investing a minimum of $25,000 under our convertible note terms. We\'re open to angels, syndicates, early-stage funds, and strategic partners.'
    }
  ];

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsCapturingEmail(true);
    setEmailError('');
    
    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(investorEmail)) {
      setEmailError('Please enter a valid email address');
      setIsCapturingEmail(false);
      return;
    }
    
    setTimeout(() => {
      // Here you would typically send the email to your backend/analytics
      console.log('Investor email captured:', investorEmail);
      setEmailCaptured(true);
      setIsCapturingEmail(false);
    }, 1000);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsValidating(true);
    setError('');
    
    setTimeout(() => {
      if (password === '0029') {
        setIsUnlocked(true);
      } else {
        setError('Invalid passcode. Please try again.');
        setPassword('');
      }
      setIsValidating(false);
    }, 1500);
  };

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    setSidebarOpen(false);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // IntersectionObserver for better section detection
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -60% 0px', // Trigger when section is 20% into viewport
      threshold: 0
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const sectionId = entry.target.id;
          setActiveSection(sectionId);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    // Observe all sections
    sections.forEach(section => {
      const element = document.getElementById(section.id);
      if (element) {
        sectionRefs.current[section.id] = element;
        observer.observe(element);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, [sections]);

  // Back to top button visibility
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Email Capture Gate
  if (!emailCaptured) {
    return (
      <div className="min-h-screen bg-background text-primary relative overflow-hidden flex items-center justify-center">
        <ParticleField />
        
        {/* Animated background */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-accent-blue/10 via-background to-background"
          animate={{
            backgroundPosition: ['0% 0%', '100% 100%']
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
          style={{
            backgroundSize: '400% 400%'
          }}
        />
        
        {/* Orbital rings */}
        <div className="absolute inset-0 flex items-center justify-center">
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute border border-accent-blue/20 rounded-full"
              style={{
                width: `${300 + i * 100}px`,
                height: `${300 + i * 100}px`,
              }}
              animate={{
                rotate: [0, 360]
              }}
              transition={{
                duration: 20 + i * 10,
                repeat: Infinity,
                ease: "linear"
              }}
            />
          ))}
        </div>

        <motion.div
          className="relative z-10 w-full max-w-md mx-auto p-6"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
        >
          <HolographicCard className="p-8">
            <div className="text-center mb-8">
              <motion.div
                className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-primary flex items-center justify-center"
                animate={{
                  boxShadow: [
                    '0 0 20px rgba(0, 163, 255, 0.3)',
                    '0 0 40px rgba(0, 163, 255, 0.6)',
                    '0 0 20px rgba(0, 163, 255, 0.3)'
                  ]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Mail className="w-10 h-10 text-background" />
              </motion.div>
              
              <h1 className="text-3xl font-bold mb-2">Investor Access</h1>
              <p className="text-secondary">Enter your email to access the presentation</p>
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-6">
              <div className="relative">
                <input
                  type="email"
                  value={investorEmail}
                  onChange={(e) => setInvestorEmail(e.target.value)}
                  className="w-full px-4 py-4 bg-background border-2 border-secondary/20 rounded-xl focus:border-accent-blue focus:outline-none transition-colors text-lg"
                  placeholder="investor@company.com"
                  required
                  disabled={isCapturingEmail}
                />
              </div>

              {emailError && (
                <motion.div
                  className="text-red-400 text-center text-sm bg-red-400/10 p-3 rounded-xl border border-red-400/20"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {emailError}
                </motion.div>
              )}

              <motion.button
                type="submit"
                className="w-full bg-gradient-primary text-background py-4 rounded-xl font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                disabled={isCapturingEmail || !investorEmail.trim()}
                whileHover={{ scale: investorEmail.trim() ? 1.02 : 1 }}
                whileTap={{ scale: 0.98 }}
              >
                {isCapturingEmail ? (
                  <>
                    <motion.div
                      className="w-5 h-5 border-2 border-background/30 border-t-background rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    Processing...
                  </>
                ) : (
                  <>
                    <ArrowRight className="w-5 h-5" />
                    Continue to Presentation
                  </>
                )}
              </motion.button>
            </form>

            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-secondary">
              <Shield className="w-4 h-4" />
              <span>Your information is secure and confidential</span>
            </div>
          </HolographicCard>
        </motion.div>
      </div>
    );
  }

  // Password Gate
  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-background text-primary relative overflow-hidden flex items-center justify-center">
        <ParticleField />
        
        {/* Animated background */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-accent-blue/10 via-background to-background"
          animate={{
            backgroundPosition: ['0% 0%', '100% 100%']
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
          style={{
            backgroundSize: '400% 400%'
          }}
        />
        
        {/* Orbital rings */}
        <div className="absolute inset-0 flex items-center justify-center">
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute border border-accent-blue/20 rounded-full"
              style={{
                width: `${300 + i * 100}px`,
                height: `${300 + i * 100}px`,
              }}
              animate={{
                rotate: [0, 360]
              }}
              transition={{
                duration: 20 + i * 10,
                repeat: Infinity,
                ease: "linear"
              }}
            />
          ))}
        </div>

        <motion.div
          className="relative z-10 w-full max-w-md mx-auto p-6"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
        >
          <HolographicCard className="p-8">
            <div className="text-center mb-8">
              <motion.div
                className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-primary flex items-center justify-center"
                animate={{
                  boxShadow: [
                    '0 0 20px rgba(0, 163, 255, 0.3)',
                    '0 0 40px rgba(0, 163, 255, 0.6)',
                    '0 0 20px rgba(0, 163, 255, 0.3)'
                  ]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Lock className="w-10 h-10 text-background" />
              </motion.div>
              
              <h1 className="text-3xl font-bold mb-2">Secure Access</h1>
              <p className="text-secondary">Thank you {investorEmail.split('@')[0]}! Enter passcode to continue</p>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-6">
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-4 bg-background border-2 border-secondary/20 rounded-xl focus:border-accent-blue focus:outline-none transition-colors text-center text-2xl tracking-wider"
                  placeholder="••••"
                  maxLength={4}
                  disabled={isValidating}
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-secondary hover:text-primary transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {error && (
                <motion.div
                  className="text-red-400 text-center text-sm bg-red-400/10 p-3 rounded-xl border border-red-400/20"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {error}
                </motion.div>
              )}

              <motion.button
                type="submit"
                className="w-full bg-gradient-primary text-background py-4 rounded-xl font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                disabled={isValidating || password.length !== 4}
                whileHover={{ scale: password.length === 4 ? 1.02 : 1 }}
                whileTap={{ scale: 0.98 }}
              >
                {isValidating ? (
                  <>
                    <motion.div
                      className="w-5 h-5 border-2 border-background/30 border-t-background rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    Validating...
                  </>
                ) : (
                  <>
                    <Unlock className="w-5 h-5" />
                    Unlock Presentation
                  </>
                )}
              </motion.button>
            </form>

            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-secondary">
              <Shield className="w-4 h-4" />
              <span>Bank-grade security • Confidential access</span>
            </div>
          </HolographicCard>
        </motion.div>
      </div>
    );
  }

  // Main Presentation
  return (
    <div className="min-h-screen bg-background text-primary relative">
      <ParticleField />
      
      {/* Sidebar Navigation */}
      <motion.div
        className={`fixed left-0 top-0 h-full w-80 bg-background/95 backdrop-blur-xl border-r border-accent-blue/20 z-50 transform transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
        initial={{ x: -320 }}
        animate={{ x: 0 }}
        transition={{ duration: 0.6, delay: 0.5 }}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <button 
              className="flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer"
              onClick={() => navigate('/')}
            >
              <motion.img 
                src="/Profecta Logo Icon copy copy copy.png" 
                alt="Profecta" 
                className="h-8 w-8 object-contain"
                animate={{
                  rotate: [0, 360],
                }}
                transition={{
                  duration: 20,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
              <div>
                <div className="text-lg font-bold text-white">Profecta</div>
                <div className="text-xs text-accent-blue">Investor Deck</div>
              </div>
            </button>
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-background-light transition-colors"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-2">
            {sections.map((section, index) => (
              <motion.button
                key={section.id}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                  activeSection === section.id
                    ? 'bg-gradient-primary text-background shadow-glow'
                    : 'text-secondary hover:text-primary hover:bg-background-light'
                }`}
                onClick={() => scrollToSection(section.id)}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.6 + index * 0.1 }}
                whileHover={{ x: 5 }}
              >
                {section.icon}
                <span className="font-medium">{section.label}</span>
                {activeSection === section.id && (
                  <motion.div
                    className="ml-auto w-2 h-2 rounded-full bg-background"
                    layoutId="activeIndicator"
                  />
                )}
              </motion.button>
            ))}
          </nav>

          <div className="mt-8 p-4 bg-accent-blue/10 rounded-xl border border-accent-blue/20">
            <div className="text-sm font-medium text-accent-blue mb-2">Quick Actions</div>
            <div className="space-y-2">
              <button className="w-full text-left text-xs text-secondary hover:text-primary transition-colors flex items-center gap-2">
                <Download className="w-3 h-3" />
                Download PDF
              </button>
              <button className="w-full text-left text-xs text-secondary hover:text-primary transition-colors flex items-center gap-2">
                <Share2 className="w-3 h-3" />
                Share Deck
              </button>
              <button 
                className="w-full text-left text-xs text-secondary hover:text-primary transition-colors flex items-center gap-2"
                onClick={() => navigate('/investors')}
              >
                <ArrowRight className="w-3 h-3" />
                Back to Investors
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Mobile Menu Button */}
      <button
        className="lg:hidden fixed top-6 left-6 z-50 p-3 bg-background/80 backdrop-blur-xl rounded-xl border border-accent-blue/20"
        onClick={() => setSidebarOpen(true)}
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Main Content */}
      <div className="lg:ml-80">
        {/* Hero Section */}
        <section id="hero" className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-accent-blue/10 via-transparent to-background"
            animate={{
              backgroundPosition: ['0% 0%', '100% 100%', '0% 0%']
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear"
            }}
            style={{
              backgroundSize: '400% 400%'
            }}
          />

          <div className="max-w-6xl mx-auto text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-6xl md:text-8xl font-black mb-6 leading-tight">
                <span className="bg-gradient-primary text-transparent bg-clip-text">
                  Invest in Profecta:
                </span>
                <br />
                <span className="text-primary">
                  Enabling the Future of Product Leadership
                </span>
              </h1>
              
              <p className="text-2xl text-secondary mb-12 max-w-4xl mx-auto leading-relaxed">
                An AI-powered operating system for career advancement, built for the world's product leaders.
              </p>

              {/* Investment Terms Banner */}
              <HolographicCard className="mb-12 p-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                  <div>
                    <div className="text-3xl font-bold text-accent-blue mb-2">
                      <AnimatedCounter value={25} prefix="$" suffix="K" />
                    </div>
                    <div className="text-sm text-secondary">Minimum Investment</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-accent-blue mb-2">
                      <AnimatedCounter value={750} prefix="$" suffix="K" />
                    </div>
                    <div className="text-sm text-secondary">Raise Target</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-accent-blue mb-2">Convertible</div>
                    <div className="text-sm text-secondary">Note Structure</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-accent-blue mb-2">
                      <AnimatedCounter value={5} prefix="$" suffix="M" />
                    </div>
                    <div className="text-sm text-secondary">Valuation Cap</div>
                  </div>
                </div>
              </HolographicCard>

              {/* Quick Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {[
                  { icon: <Lightbulb className="w-6 h-6" />, value: '57%', label: 'of PMs lack formal training' },
                  { icon: <Globe className="w-6 h-6" />, value: '850K+', label: 'PMs globally - 98% mid-to-senior roles' },
                  { icon: <TrendingUp className="w-6 h-6" />, value: '25.7%', label: 'AI career development market CAGR' },
                  { icon: <DollarSign className="w-6 h-6" />, value: '$500M', label: 'Projected PM education market by 2027' }
                ].map((metric, index) => (
                  <HolographicCard key={index} className="p-6 text-center" delay={index * 0.1}>
                    <div className="text-accent-blue mb-3 flex justify-center">
                      {metric.icon}
                    </div>
                    <div className="text-2xl font-bold text-accent-blue mb-2">{metric.value}</div>
                    <div className="text-sm text-secondary">{metric.label}</div>
                  </HolographicCard>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Market Opportunity */}
        <section id="market" className="py-20 bg-background-light/50 relative">
          <div className="max-w-6xl mx-auto px-6">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <h2 className="text-5xl font-bold mb-6">A $30B+ Career Enablement Market Needs a PM-Specific Platform</h2>
              <p className="text-xl text-secondary max-w-4xl mx-auto">
                Product Management is booming, underserved, and fragmented.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
              <div className="space-y-8">
                {marketData.map((data, index) => (
                  <HolographicCard key={index} className="p-6" delay={index * 0.2}>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-3xl font-bold text-accent-blue mb-2">
                          {data.isFirms ? (
                            <AnimatedCounter value={data.value} suffix="+" />
                          ) : (
                            <AnimatedCounter value={data.value} prefix="$" suffix="B+" />
                          )}
                        </div>
                        <div className="font-semibold mb-1">{data.label}</div>
                        <div className="text-sm text-secondary">{data.description}</div>
                      </div>
                      <div className="w-16 h-16 rounded-full bg-gradient-primary opacity-20" />
                    </div>
                  </HolographicCard>
                ))}
              </div>

              <HolographicCard className="p-8 h-96">
                <div className="relative h-full flex items-center justify-center">
                  {/* Concentric circles for TAM/SAM/SOM */}
                  <motion.div 
                    className="absolute inset-0 flex items-center justify-center"
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1 }}
                  >
                    <div className="relative w-full h-full flex items-center justify-center">
                      {/* TAM - Largest circle */}
                      <motion.div
                        className="w-72 h-72 rounded-full border-4 border-accent-blue/30 absolute"
                        animate={{ rotate: [0, 360] }}
                        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                      />
                      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 text-center z-10">
                        <div className="text-xl font-bold text-accent-blue mb-1">TAM</div>
                        <div className="text-lg font-semibold text-white">$462B</div>
                      </div>

                      {/* SAM - Medium circle */}
                      <motion.div
                        className="w-52 h-52 rounded-full border-4 border-accent-blue/50 absolute bg-accent-blue/5"
                        animate={{ rotate: [360, 0] }}
                        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                      />
                      <div className="absolute top-1/2 left-8 transform -translate-y-1/2 text-center z-10">
                        <div className="text-lg font-bold text-accent-blue mb-1">SAM</div>
                        <div className="text-base font-semibold text-white">$300B</div>
                      </div>

                      {/* SOM - Smallest circle */}
                      <motion.div
                        className="w-32 h-32 rounded-full border-4 border-accent-blue/70 absolute bg-accent-blue/10"
                        animate={{ rotate: [0, 360] }}
                        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                      />
                      <div className="absolute bottom-1/2 right-8 transform translate-y-1/2 text-center z-10">
                        <div className="text-base font-bold text-accent-blue mb-1">SOM</div>
                        <div className="text-sm font-semibold text-white">2000+</div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </HolographicCard>
            </div>
          </div>
        </section>

        {/* Competitive Edge */}
        <section id="edge" className="py-20 relative">
          <div className="max-w-6xl mx-auto px-6">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <h2 className="text-5xl font-bold mb-6">Our Competitive Edge</h2>
              <p className="text-xl text-secondary max-w-4xl mx-auto">
                We're not just another learning platform. We're building the operating system for PM careers.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  icon: <Brain className="w-8 h-8" />,
                  title: 'AI-First Architecture',
                  description: 'Personalized learning paths powered by advanced AI that adapts to individual career goals and skill gaps.'
                },
                {
                  icon: <Target className="w-8 h-8" />,
                  title: 'PM-Specific Focus',
                  description: 'Built exclusively for product managers, not generic business professionals. Deep domain expertise.'
                },
                {
                  icon: <Zap className="w-8 h-8" />,
                  title: 'Real-Time Application',
                  description: 'Learn by doing with live projects, not theoretical case studies. Immediate workplace application.'
                },
                {
                  icon: <Users className="w-8 h-8" />,
                  title: 'Community Network',
                  description: 'Connect with 850K+ product managers globally. Peer learning and mentorship at scale.'
                },
                {
                  icon: <BarChart3 className="w-8 h-8" />,
                  title: 'Career Analytics',
                  description: 'Data-driven insights into career progression, skill development, and market positioning.'
                },
                {
                  icon: <Rocket className="w-8 h-8" />,
                  title: 'Enterprise Integration',
                  description: 'Seamless integration with existing corporate learning systems and performance management.'
                }
              ].map((feature, index) => (
                <HolographicCard key={index} className="p-6" delay={index * 0.1}>
                  <div className="text-accent-blue mb-4">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-secondary">{feature.description}</p>
                </HolographicCard>
              ))}
            </div>
          </div>
        </section>

        {/* Business Metrics */}
        <section id="business" className="py-20 bg-background-light/50 relative">
          <div className="max-w-6xl mx-auto px-6">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <h2 className="text-5xl font-bold mb-6">Traction & Growth</h2>
              <p className="text-xl text-secondary max-w-4xl mx-auto">
                Strong early indicators across all key metrics
              </p>
            </motion.div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
              {businessMetrics.map((metric, index) => (
                <HolographicCard key={index} className="p-6 text-center" delay={index * 0.1}>
                  <div className="text-accent-blue mb-4 flex justify-center">
                    {metric.icon}
                  </div>
                  <div className="text-3xl font-bold text-accent-blue mb-2">{metric.value}</div>
                  <div className="text-sm font-medium mb-2">{metric.label}</div>
                  <div className="text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded-full">
                    {metric.change}
                  </div>
                </HolographicCard>
              ))}
            </div>
          </div>
        </section>

        {/* Investment Terms */}
        <section id="terms" className="py-20 relative">
          <div className="max-w-4xl mx-auto px-6">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <h2 className="text-5xl font-bold mb-6">Investment Terms</h2>
              <p className="text-xl text-secondary">
                Convertible note offering with investor-friendly terms
              </p>
            </motion.div>

            <HolographicCard className="p-8">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
                {investmentTerms.map((term, index) => (
                  <div key={index} className="text-center">
                    <div className="text-2xl font-bold text-accent-blue mb-2">{term.value}</div>
                    <div className="text-sm text-secondary">{term.label}</div>
                  </div>
                ))}
              </div>

              <div className="mt-12 p-6 bg-accent-blue/10 rounded-xl border border-accent-blue/20">
                <h3 className="text-xl font-bold mb-4">FAQ</h3>
                <div className="space-y-4">
                  {faqData.map((faq, index) => (
                    <div key={index} className="border-b border-secondary/20 pb-4">
                      <button
                        className="w-full text-left flex items-center justify-between py-2"
                        onClick={() => setOpenFaq(openFaq === index ? null : index)}
                      >
                        <span className="font-medium">{faq.question}</span>
                        {openFaq === index ? (
                          <Minus className="w-4 h-4 text-accent-blue" />
                        ) : (
                          <Plus className="w-4 h-4 text-accent-blue" />
                        )}
                      </button>
                      <AnimatePresence>
                        {openFaq === index && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                          >
                            <p className="text-secondary mt-2">{faq.answer}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </div>
            </HolographicCard>
          </div>
        </section>

        {/* Financial Projections */}
        <section id="projections" className="py-20 bg-background-light/50 relative">
          <div className="max-w-6xl mx-auto px-6">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <h2 className="text-5xl font-bold mb-6">Financial Projections</h2>
              <p className="text-xl text-secondary max-w-4xl mx-auto">
                Conservative growth model with clear path to profitability
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {financialProjections.map((projection, index) => (
                <HolographicCard key={index} className="p-6" delay={index * 0.2}>
                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold text-accent-blue mb-2">{projection.year}</h3>
                    <p className="text-sm text-secondary">{projection.focus}</p>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-secondary">Revenue</span>
                      <span className="font-bold">
                        <AnimatedCounter 
                          value={projection.revenue} 
                          prefix="$" 
                          decimals={0}
                          duration={2}
                        />
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-secondary">Users</span>
                      <span className="font-bold">
                        <AnimatedCounter value={projection.users} />
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-secondary">CAC</span>
                      <span className="font-bold">
                        <AnimatedCounter value={projection.cac} prefix="$" />
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-secondary">LTV</span>
                      <span className="font-bold">
                        <AnimatedCounter value={projection.ltv} prefix="$" />
                      </span>
                    </div>
                    <div className="flex justify-between items-center border-t border-secondary/20 pt-4">
                      <span className="text-secondary">ARR</span>
                      <span className="font-bold text-accent-blue">
                        <AnimatedCounter value={projection.arr} prefix="$" />
                      </span>
                    </div>
                  </div>
                </HolographicCard>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section id="team" className="py-20 relative">
          <div className="max-w-6xl mx-auto px-6">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <h2 className="text-5xl font-bold mb-6">Leadership Team</h2>
              <p className="text-xl text-secondary max-w-4xl mx-auto">
                Experienced operators with deep domain expertise
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {teamMembers.map((member, index) => (
                <HolographicCard key={index} className="p-6 text-center" delay={index * 0.2}>
                  <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-primary opacity-20" />
                  <h3 className="text-xl font-bold mb-2">{member.name}</h3>
                  <div className="text-accent-blue font-medium mb-3">{member.role}</div>
                  <p className="text-sm text-secondary mb-4">{member.background}</p>
                  <button className="text-accent-blue hover:text-primary transition-colors">
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </HolographicCard>
              ))}
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section id="cta" className="py-20 bg-background-light/50 relative">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <h2 className="text-5xl font-bold mb-6">Ready to Invest?</h2>
              <p className="text-xl text-secondary mb-12 max-w-3xl mx-auto">
                Join us in building the future of product management education and career development.
              </p>

              <HolographicCard className="p-8 mb-12">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
                  <div>
                    <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                      <Mail className="w-5 h-5 text-accent-blue" />
                      Contact Information
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <Mail className="w-4 h-4 text-secondary" />
                        <span>investors@profecta.io</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone className="w-4 h-4 text-secondary" />
                        <span>+1 (555) 123-4567</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Calendar className="w-4 h-4 text-secondary" />
                        <span>Schedule a call</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                      <Briefcase className="w-5 h-5 text-accent-blue" />
                      Next Steps
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span>Review investment terms</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span>Schedule due diligence call</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span>Execute investment documents</span>
                      </div>
                    </div>
                  </div>
                </div>
              </HolographicCard>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <motion.button
                  className="bg-gradient-primary text-background px-8 py-4 rounded-xl font-medium flex items-center justify-center gap-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Mail className="w-5 h-5" />
                  Contact Investor Relations
                </motion.button>
                <motion.button
                  className="border border-accent-blue text-accent-blue px-8 py-4 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-accent-blue hover:text-background transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Download className="w-5 h-5" />
                  Download Pitch Deck
                </motion.button>
              </div>
            </motion.div>
          </div>
        </section>
      </div>

      {/* Back to Top Button */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            onClick={scrollToTop}
            className="fixed bottom-8 right-8 z-40 p-4 bg-gradient-primary text-background rounded-full shadow-2xl hover:shadow-glow transition-all duration-300"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            style={{ zIndex: 40 }}
          >
            <motion.div
              animate={{ y: [0, -2, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <ArrowUpRight className="w-6 h-6 rotate-[-45deg]" />
            </motion.div>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}