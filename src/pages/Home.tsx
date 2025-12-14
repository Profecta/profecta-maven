import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  ArrowRight, 
  Brain, 
  Target, 
  Zap, 
  Users, 
  Star, 
  CheckCircle, 
  Play, 
  ArrowUpRight, 
  TrendingUp,
  Award,
  MessageSquare,
  Calendar,
  BarChart3,
  Lightbulb,
  Rocket,
  Shield,
  Clock,
  Globe,
  Briefcase,
  BookOpen,
  PieChart,
  LineChart,
  DollarSign,
  Compass,
  Share2,
  Sparkles,
  Eye,
  Heart,
  Layers,
  Code,
  Database,
  Smartphone,
  Monitor,
  Flame,
  Trophy,
  Hexagon,
  Cpu,
  Activity
} from 'lucide-react';
import Navigation from '../components/Navigation';

function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(true);

  // Loading animation effect
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1250); // 1.25 seconds

    return () => clearTimeout(timer);
  }, []);

  // Loading Screen Component
  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-background flex items-center justify-center z-50">
        {/* Animated background particles */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-accent-blue rounded-full opacity-30"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                scale: [0, 1, 0],
                opacity: [0, 0.6, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: Math.random() * 2,
                ease: "easeInOut"
              }}
            />
          ))}
        </div>

        {/* Logo Animation */}
        <motion.div
          className="relative z-10"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ 
            duration: 0.6,
            ease: "easeOut"
          }}
        >
          <motion.div
            className="relative"
            animate={{
              rotate: [0, 360],
            }}
            transition={{
              duration: 1.25,
              ease: "linear"
            }}
          >
            <motion.img 
              src="/Profecta Logo Icon copy copy copy.png" 
              alt="Profecta" 
              className="w-24 h-24 object-contain"
              animate={{
                filter: [
                  'drop-shadow(0 0 20px rgba(0, 163, 255, 0.3))',
                  'drop-shadow(0 0 40px rgba(0, 163, 255, 0.8))',
                  'drop-shadow(0 0 20px rgba(0, 163, 255, 0.3))'
                ]
              }}
              transition={{
                duration: 1.25,
                ease: "easeInOut"
              }}
            />
          </motion.div>
        </motion.div>

        {/* Loading text */}
        <motion.div
          className="absolute bottom-1/3 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <motion.div
            className="text-accent-blue font-medium"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            Smarter Thinking. Better Product.
          </motion.div>
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div 
      className="min-h-screen bg-background text-primary"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Enhanced Background Effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <motion.div 
          className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-gradient-primary opacity-8 rounded-full blur-[150px]"
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.08, 0.15, 0.08],
            x: [0, 100, 0],
            y: [0, -50, 0]
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div 
          className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-gradient-primary opacity-6 rounded-full blur-[120px]"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.06, 0.12, 0.06],
            x: [0, -80, 0],
            y: [0, 60, 0]
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 3
          }}
        />
        
        {/* Additional floating elements */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-accent-blue/20 rounded-full"
            style={{
              left: `${10 + i * 12}%`,
              top: `${20 + i * 8}%`,
            }}
            animate={{
              y: [0, -30, 0],
              x: [0, Math.sin(i) * 20, 0],
              opacity: [0.2, 0.6, 0.2],
              scale: [0.5, 1.2, 0.5]
            }}
            transition={{
              duration: 6 + i * 0.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.8
            }}
          />
        ))}
      </div>

      <Navigation currentPath={location.pathname} />

      {/* Enhanced Hero Section */}
      <header className="container mx-auto px-4 pt-32 pb-20 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            {/* Left Content - Enhanced */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <motion.div
                className="mb-8 inline-flex items-center gap-3 bg-gradient-to-r from-accent-blue/20 to-green-400/20 text-accent-blue px-6 py-3 rounded-full border border-accent-blue/30 shadow-lg backdrop-blur-sm"
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(0, 163, 255, 0.3)' }}
              >
                <span className="text-sm font-bold tracking-wide">AI-POWERED PRODUCT MASTERY</span>
              </motion.div>

              <motion.h1 
                className="text-6xl md:text-8xl font-black mb-8 leading-tight"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
              >
                <motion.span 
                  className="bg-gradient-primary text-transparent bg-clip-text block"
                  animate={{
                    backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                  }}
                  transition={{
                    duration: 8,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                  style={{
                    backgroundSize: '200% 100%'
                  }}
                >
                  Smarter Thinking.
                </motion.span>
                <motion.span 
                  className="text-primary block"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.8 }}
                >
                  Better Product.
                </motion.span>
              </motion.h1>
              
              <motion.p 
                className="text-2xl md:text-3xl text-secondary mb-10 max-w-2xl leading-relaxed font-medium"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.7 }}
              >
                Master product management through{' '}
                <span className="text-accent-blue font-bold">daily challenges</span>,{' '}
                <span className="text-accent-blue font-bold">skill sprints</span>, and{' '}
                <span className="text-accent-blue font-bold">AI-powered guidance</span>. 
                Build better thinking habits that drive real results.
              </motion.p>
              
              <motion.div 
                className="flex flex-col sm:flex-row gap-6 mb-12"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.9 }}
              >
                <motion.button
                  className="bg-gradient-primary text-background px-10 py-5 rounded-2xl font-bold text-lg hover:opacity-90 transition-all duration-300 hover:shadow-glow flex items-center justify-center gap-3 group relative overflow-hidden shadow-2xl"
                  whileHover={{ 
                    scale: 1.05, 
                    boxShadow: '0 0 40px rgba(0, 163, 255, 0.5)',
                    y: -2
                  }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/signup')}
                >
                  <motion.span
                    className="absolute inset-0 bg-white opacity-0"
                    initial={{ scale: 0 }}
                    whileHover={{
                      scale: 2,
                      opacity: 0.1,
                      transition: { duration: 0.5 }
                    }}
                  />
                  <Rocket className="w-6 h-6" />
                  Start Free Trial
                  <motion.div
                    className="group-hover:translate-x-1 transition-transform"
                    whileHover={{ x: 5 }}
                  >
                    <ArrowRight className="w-6 h-6" />
                  </motion.div>
                </motion.button>
                
                <motion.button
                  className="border-3 border-accent-blue/50 hover:border-accent-blue text-primary px-10 py-5 rounded-2xl font-bold text-lg hover:bg-accent-blue/10 transition-all duration-300 flex items-center justify-center gap-3 group relative overflow-hidden backdrop-blur-sm"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/maven')}
                >
                  <motion.span
                    className="absolute inset-0 bg-accent-blue opacity-0"
                    initial={{ x: "-100%" }}
                    whileHover={{
                      x: "100%",
                      opacity: 0.1,
                      transition: { duration: 1 }
                    }}
                  />
                  <Brain className="w-6 h-6" />
                  Meet Maven
                  <motion.div
                    className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
                  >
                    <ArrowUpRight className="w-6 h-6" />
                  </motion.div>
                </motion.button>
              </motion.div>

              {/* Enhanced Social Proof */}
              <motion.div
                className="flex items-center gap-12 text-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 1.1 }}
              >
                {[
                  { icon: Users, value: "10+", label: "Product Managers" },
                  { icon: Star, value: "4.9/5", label: "Rating" },
                  { icon: Award, value: "1,000+", label: "Challenges" }
                ].map((stat, index) => (
                  <motion.div 
                    key={index}
                    className="flex items-center gap-3 text-secondary group"
                    whileHover={{ scale: 1.05 }}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.2 + index * 0.1 }}
                  >
                    <div className="w-10 h-10 rounded-full bg-accent-blue/10 flex items-center justify-center group-hover:bg-accent-blue/20 transition-colors">
                      <stat.icon className="w-5 h-5 text-accent-blue" />
                    </div>
                    <div>
                      <div className="font-bold text-primary text-lg">{stat.value}</div>
                      <div className="text-xs">{stat.label}</div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
            
            {/* Enhanced Right Visual */}
            <motion.div
              className="relative"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <div className="flex flex-col gap-6">
                {/* Maven Strategy Board View */}
                <div className="relative rounded-3xl border-3 border-accent-blue/30 shadow-2xl overflow-hidden bg-gradient-to-br from-background to-background-light backdrop-blur-sm">
                  <img 
                    src="/Maven Strategy Board View.png" 
                    alt="Maven Strategy Board View" 
                    className="w-full h-auto object-cover"
                  />
                  
                  <div className="absolute -inset-10 bg-gradient-primary opacity-10 blur-3xl"></div>
                </div>
                
                {/* Maven Chat View */}
                <div className="relative rounded-3xl border-3 border-accent-blue/30 shadow-2xl overflow-hidden bg-gradient-to-br from-background to-background-light backdrop-blur-sm">
                  <div
                    className="w-full flex items-center justify-center"
                  >
                    <img 
                      src="/Profecta Mavens Strategy Page (Chat) copy.png" 
                      alt="Profecta Maven Strategy Page" 
                      className="w-full h-auto object-contain"
                    />
                  </div>
                  
                  <div className="absolute -inset-10 bg-gradient-primary opacity-10 blur-3xl"></div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </header>

      {/* Enhanced Features Section */}
      <section className="py-32 bg-background-light relative z-10">
        {/* Animated background with floating elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-accent-blue/5 via-transparent to-green-400/5" />
        <motion.div 
          className="absolute top-20 left-20 w-72 h-72 bg-gradient-primary opacity-10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.3, 1],
            x: [0, 50, 0],
            y: [0, -30, 0]
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div 
          className="absolute bottom-20 right-20 w-96 h-96 bg-gradient-to-br from-green-400/10 to-accent-blue/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            x: [0, -40, 0],
            y: [0, 40, 0]
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
        />
        
        {/* Floating geometric shapes */}
        {[Target, Brain, Zap].map((Icon, index) => (
          <motion.div
            key={index}
            className="absolute opacity-5"
            style={{
              left: `${20 + index * 25}%`,
              top: `${30 + index * 15}%`,
            }}
            animate={{
              y: [0, -30, 0],
              rotate: [0, 15, 0],
              opacity: [0.05, 0.15, 0.05]
            }}
            transition={{
              duration: 6 + index * 2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: index * 1.5
            }}
          >
            <Icon className="w-16 h-16 text-accent-blue" />
          </motion.div>
        ))}
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            className="max-w-6xl mx-auto"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className="text-center mb-24">
              <motion.div
                className="inline-flex items-center gap-3 bg-gradient-to-r from-accent-blue/20 to-green-400/20 text-accent-blue px-6 py-3 rounded-full border border-accent-blue/30 shadow-lg backdrop-blur-sm mb-8"
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(0, 163, 255, 0.3)' }}
              >
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                >
                  <Sparkles className="w-5 h-5" />
                </motion.div>
                <span className="text-sm font-bold tracking-wide">PROVEN SYSTEM FOR PRODUCT MASTERY</span>
              </motion.div>
              
              <motion.h2 
                className="text-6xl md:text-7xl font-black mb-10 bg-gradient-primary text-transparent bg-clip-text leading-tight"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                How Profecta Works
              </motion.h2>
              <motion.p 
                className="text-2xl md:text-3xl text-secondary max-w-5xl mx-auto leading-relaxed font-medium"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                A complete system for building product mastery through{' '}
                <span className="text-accent-blue font-bold">daily practice</span>,{' '}
                <span className="text-accent-blue font-bold">AI guidance</span>, and{' '}
                <span className="text-accent-blue font-bold">strategic reflection</span>.
              </motion.p>
            </div>

            {/* Process Flow with Connected Cards */}
            <div className="relative">
              {/* Connection lines */}
              <div className="hidden lg:block absolute top-1/2 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-accent-blue/30 via-green-400/30 to-accent-blue/30 transform -translate-y-1/2" />
              <motion.div 
                className="hidden lg:block absolute top-1/2 left-1/4 w-3 h-3 bg-accent-blue rounded-full transform -translate-y-1/2"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <motion.div 
                className="hidden lg:block absolute top-1/2 right-1/4 w-3 h-3 bg-accent-blue rounded-full transform -translate-y-1/2"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 2, repeat: Infinity, delay: 1 }}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative z-10">
              {[
                {
                  icon: <Target className="w-10 h-10" />,
                  title: "Daily Challenges",
                  description: "15-minute scenarios that build product thinking habits through consistent practice.",
                  color: "from-accent-blue to-blue-600",
                  gradient: "from-accent-blue/20 to-blue-600/20",
                  number: "01",
                  features: ["Real-world scenarios", "15-min sessions", "Immediate feedback", "Streak tracking"]
                },
                {
                  icon: <Brain className="w-10 h-10" />,
                  title: "Maven PM Copilot",
                  description: "Your personal AI mentor providing strategic guidance and framework recommendations.",
                  color: "from-accent-blue to-green-400",
                  gradient: "from-accent-blue/20 to-green-400/20",
                  number: "02",
                  features: ["24/7 AI mentor", "Framework suggestions", "Personalized paths", "Decision support"]
                },
                {
                  icon: <Zap className="w-10 h-10" />,
                  title: "Skill Sprints",
                  description: "Weekly deep-dives into specific PM skills with hands-on simulations and expert feedback.",
                  color: "from-green-400 to-green-600",
                  gradient: "from-green-400/20 to-green-600/20",
                  number: "03",
                  features: ["Weekly deep-dives", "Expert feedback", "Hands-on practice", "Skill mastery"]
                }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  className="bg-background/80 backdrop-blur-xl rounded-3xl p-8 border-2 border-secondary/10 hover:border-accent-blue transition-all duration-500 group relative overflow-hidden shadow-xl"
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.2 }}
                  whileHover={{ 
                    y: -20, 
                    boxShadow: '0 30px 60px rgba(0, 163, 255, 0.25)',
                    scale: 1.03
                  }}
                >
                  {/* Enhanced background effect */}
                  <div className={`absolute -top-32 -right-32 w-96 h-96 bg-gradient-to-br ${feature.gradient} rounded-full blur-3xl transition-all duration-500 group-hover:opacity-100 opacity-40 group-hover:scale-110`} />
                  
                  {/* Step number */}
                  <motion.div 
                    className="absolute top-4 right-4 w-12 h-12 rounded-full bg-gradient-primary/20 border-2 border-accent-blue/30 flex items-center justify-center text-accent-blue font-bold text-lg backdrop-blur-sm"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                  >
                    {feature.number}
                  </motion.div>
                  
                  {/* Animated border accent */}
                  <motion.div 
                    className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-accent-blue to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                  />
                  
                  <div className="relative z-10">
                    {/* Icon container with enhanced animation */}
                    <motion.div 
                      className={`w-24 h-24 rounded-3xl p-6 mb-8 bg-gradient-to-br ${feature.color} shadow-2xl relative overflow-hidden`}
                      whileHover={{ 
                        scale: 1.15, 
                        rotate: 10,
                        boxShadow: '0 25px 50px rgba(0, 163, 255, 0.4)'
                      }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      {/* Shimmer effect */}
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                        animate={{ x: ['-100%', '100%'] }}
                        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                      />
                      {feature.icon}
                    </motion.div>
                    
                    <h3 className="text-3xl font-bold mb-4 group-hover:text-accent-blue transition-colors duration-300">
                      {feature.title}
                    </h3>
                    <p className="text-secondary text-lg leading-relaxed mb-6">
                      {feature.description}
                    </p>
                    
                    {/* Feature highlights */}
                    <div className="space-y-3">
                      {feature.features.map((item, itemIndex) => (
                        <motion.div
                          key={itemIndex}
                          className="flex items-center gap-3 text-sm"
                          initial={{ opacity: 0, x: -20 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: 0.8 + index * 0.2 + itemIndex * 0.1 }}
                        >
                          <div className="w-2 h-2 rounded-full bg-gradient-primary" />
                          <span className="text-secondary group-hover:text-primary transition-colors">
                            {item}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                    
                    {/* Hover interaction hint */}
                    <motion.div
                      className="absolute bottom-4 left-8 right-8 h-1 bg-gradient-primary rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      transition={{ delay: 1 + index * 0.1, duration: 0.6 }}
                    />
                  </div>
                </motion.div>
              ))}
              </div>
              
              {/* Process flow indicators */}
              <div className="flex justify-center mt-16 space-x-8">
                {['Start', 'Learn', 'Master'].map((label, index) => (
                  <motion.div
                    key={index}
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 1.2 + index * 0.1 }}
                  >
                    <motion.div 
                      className="w-3 h-3 rounded-full bg-gradient-primary"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity, delay: index * 0.5 }}
                    />
                    <span className="text-secondary font-medium">{label}</span>
                    {index < 2 && (
                      <motion.div 
                        className="w-12 h-0.5 bg-gradient-to-r from-accent-blue to-green-400 ml-3"
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 1.5 + index * 0.2, duration: 0.8 }}
                      />
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Enhanced Product Demo Section */}
      <section className="py-32 relative z-10">
        <div className="container mx-auto px-4">
          <motion.div
            className="max-w-6xl mx-auto"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className="text-center mb-20">
              <motion.h2 
                className="text-5xl font-black mb-8"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                See Profecta in Action
              </motion.h2>
              <motion.p 
                className="text-2xl text-secondary max-w-4xl mx-auto leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                Experience the platform that's transforming how product managers learn and grow.
              </motion.p>
            </div>

            {/* Daily PM Challenge Showcase - Updated without orange */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-32">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <motion.div
                  className="mb-8 inline-flex items-center gap-3 bg-accent-blue/20 text-accent-blue px-6 py-3 rounded-full border border-accent-blue/30"
                  whileHover={{ scale: 1.05 }}
                >
                  <Target className="w-5 h-5" />
                  <span className="text-sm font-bold tracking-wide">DAILY PM CHALLENGE</span>
                </motion.div>
                <h3 className="text-4xl font-black mb-8">15-Minute Daily Practice Sessions</h3>
                <p className="text-xl text-secondary mb-10 leading-relaxed">
                  Build consistent product thinking habits with real-world scenarios designed by top PMs. 
                  Each challenge takes just 15 minutes but delivers lasting impact on your decision-making skills.
                </p>
                <div className="space-y-8">
                  {[
                    {
                      icon: <Clock className="w-8 h-8" />,
                      title: "Quick & Focused",
                      description: "15-minute scenarios that fit into your busy schedule while building real skills.",
                      color: "from-accent-blue to-blue-600"
                    },
                    {
                      icon: <Brain className="w-8 h-8" />,
                      title: "Real-World Scenarios",
                      description: "Practice with actual product challenges from leading tech companies.",
                      color: "from-accent-blue to-green-400"
                    },
                    {
                      icon: <TrendingUp className="w-8 h-8" />,
                      title: "Streak Tracking",
                      description: "Build momentum with streak tracking and progress analytics.",
                      color: "from-green-400 to-green-600"
                    }
                  ].map((item, index) => (
                    <motion.div
                      key={index}
                      className="flex items-start gap-6 group"
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: index * 0.1 }}
                      whileHover={{ x: 10 }}
                    >
                      <motion.div 
                        className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white shadow-lg group-hover:shadow-xl transition-shadow`}
                        whileHover={{ scale: 1.1, rotate: 5 }}
                      >
                        {item.icon}
                      </motion.div>
                      <div>
                        <h4 className="font-bold text-xl mb-3">{item.title}</h4>
                        <p className="text-secondary text-lg">{item.description}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
                
                <motion.button
                  className="mt-12 bg-gradient-to-r from-accent-blue to-blue-600 text-white px-10 py-5 rounded-2xl font-bold text-lg hover:opacity-90 transition-all duration-300 flex items-center gap-3 group shadow-2xl"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/challenges')}
                >
                  Try Daily Challenge
                  <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </motion.button>
              </motion.div>

              <motion.div
                className="relative"
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <motion.div
                  className="relative rounded-3xl overflow-hidden shadow-2xl border-3 border-accent-blue/30 group"
                  whileHover={{ scale: 1.02, y: -5 }}
                  transition={{ duration: 0.3 }}
                >
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-accent-blue/20 to-blue-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  />
                  <img 
                    src="/Daily PM CH Screenshot.png" 
                    alt="Daily PM Challenge Interface" 
                    className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  
                  {/* Enhanced floating badges */}
                  <motion.div
                    className="absolute top-6 right-6 bg-accent-blue text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg"
                    animate={{
                      y: [0, -8, 0],
                      boxShadow: [
                        '0 4px 20px rgba(0, 163, 255, 0.3)',
                        '0 8px 30px rgba(0, 163, 255, 0.5)',
                        '0 4px 20px rgba(0, 163, 255, 0.3)'
                      ]
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    Sharpen Your Skills
                  </motion.div>
                  
                  <motion.div
                    className="absolute bottom-6 left-6 bg-background/95 backdrop-blur-sm text-primary px-6 py-3 rounded-xl border border-secondary/20 shadow-lg"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <div className="flex items-center gap-3 text-sm">
                      <motion.div 
                        className="w-3 h-3 bg-green-400 rounded-full"
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      />
                      <span className="font-medium">10-min challenge</span>
                    </div>
                  </motion.div>
                </motion.div>
              </motion.div>
            </div>

            {/* Video Demo Section - Updated with new video */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <motion.div
                className="relative order-2 lg:order-1"
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <motion.div
                  className="relative rounded-3xl overflow-hidden shadow-2xl border-3 border-accent-blue/30 group"
                  whileHover={{ scale: 1.02, y: -5 }}
                  transition={{ duration: 0.3 }}
                >
                  <motion.div
                    className="absolute inset-0 bg-gradient-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  />
                  
                  <video 
                    className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-105"
                    autoPlay 
                    muted 
                    loop 
                    playsInline
                  >
                    <source src="/Skill Sprint Demo Video.mp4" type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                  
                  {/* Enhanced video info badges */}
                  <motion.div
                    className="absolute top-6 left-6 bg-accent-blue text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg"
                    animate={{
                      scale: [1, 1.05, 1],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    Skill Sprint Demo
                  </motion.div>
                  
                  <motion.div
                    className="absolute bottom-6 right-6 bg-background/95 backdrop-blur-sm text-primary px-6 py-3 rounded-xl border border-secondary/20 shadow-lg"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <div className="flex items-center gap-3 text-sm">
                      <Eye className="w-5 h-5 text-accent-blue" />
                      <span className="font-medium">Watch full walkthrough</span>
                    </div>
                  </motion.div>
                </motion.div>
              </motion.div>

              <motion.div
                className="order-1 lg:order-2"
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <motion.div
                  className="mb-8 inline-flex items-center gap-3 bg-accent-blue/20 text-accent-blue px-6 py-3 rounded-full border border-accent-blue/30"
                  whileHover={{ scale: 1.05 }}
                >
                  <Monitor className="w-5 h-5" />
                  <span className="text-sm font-bold tracking-wide">SKILL SPRINT EXPERIENCE</span>
                </motion.div>
                <h3 className="text-4xl font-black mb-8">Master New Product Skills</h3>
                <p className="text-xl text-secondary mb-10 leading-relaxed">
                  Weekly deep-dive Skill Sprints help you build expertise in specific product management areas through interactive scenarios and expert guidance.
                </p>
                <div className="space-y-8">
                  {[
                    {
                      icon: <Brain className="w-8 h-8" />,
                      title: "Guided Learning",
                      description: "Step-by-step scenarios with real-world product challenges and decision points.",
                      color: "from-accent-blue to-green-400"
                    },
                    {
                      icon: <BarChart3 className="w-8 h-8" />,
                      title: "Performance Analytics",
                      description: "Get detailed feedback on your decisions and personalized improvement suggestions.",
                      color: "from-green-400 to-green-600"
                    },
                    {
                      icon: <Users className="w-8 h-8" />,
                      title: "Skill Application",
                      description: "Apply what you've learned directly to your current product challenges.",
                      color: "from-accent-blue to-blue-600"
                    }
                  ].map((item, index) => (
                    <motion.div
                      key={index}
                      className="flex items-start gap-6 group"
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: index * 0.1 }}
                      whileHover={{ x: 10 }}
                    >
                      <motion.div 
                        className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white shadow-lg group-hover:shadow-xl transition-shadow`}
                        whileHover={{ scale: 1.1, rotate: 5 }}
                      >
                        {item.icon}
                      </motion.div>
                      <div>
                        <h4 className="font-bold text-xl mb-3">{item.title}</h4>
                        <p className="text-secondary text-lg">{item.description}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
                
                <motion.button
                  className="mt-12 bg-gradient-primary text-background px-10 py-5 rounded-2xl font-bold text-lg hover:opacity-90 transition-all duration-300 flex items-center gap-3 group shadow-2xl"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/sprints')}
                >
                  Try Skill Sprints
                  <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </motion.button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Enhanced Social Proof Section */}
      <section className="py-32 bg-background-light relative z-10">
        <div className="container mx-auto px-4">
          <motion.div
            className="max-w-6xl mx-auto"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className="text-center mb-20">
              <motion.h2 
                className="text-5xl font-black mb-8"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                Trusted by Product Leaders
              </motion.h2>
              <motion.p 
                className="text-2xl text-secondary max-w-4xl mx-auto leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                Join thousands of product managers who are building better thinking habits with Profecta.
              </motion.p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {[
                {
                  quote: "Profecta transformed how I approach product decisions. The daily challenges keep me sharp, and Maven's guidance is like having a senior PM mentor available 24/7.",
                  author: "Sarah Chen",
                  role: "Senior PM, Fintech Startup",
                  rating: 5
                },
                {
                  quote: "The skill sprints are incredible. I've learned more practical frameworks in 3 months than I did in my first year as a PM. The AI feedback is surprisingly insightful.",
                  author: "Marcus Rodriguez",
                  role: "Product Lead, SaaS Platform",
                  rating: 5
                },
                {
                  quote: "As a new PM, Profecta gave me the confidence to make better decisions. The structured learning approach and real-world scenarios are exactly what I needed.",
                  author: "Alex Kim",
                  role: "Associate PM, E-commerce",
                  rating: 5
                }
              ].map((testimonial, index) => (
                <motion.div
                  key={index}
                  className="bg-background rounded-3xl p-10 border-2 border-secondary/10 hover:border-accent-blue transition-all duration-500 relative overflow-hidden group"
                  initial={{ opacity: 0, y: 30, scale: 0.95 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.2 }}
                  whileHover={{ 
                    y: -15,
                    boxShadow: '0 25px 50px rgba(0, 163, 255, 0.2)',
                    scale: 1.02
                  }}
                >
                  <div className="absolute -top-20 -right-20 w-60 h-60 bg-gradient-primary opacity-5 rounded-full blur-3xl group-hover:opacity-15 transition-opacity" />
                  
                  {/* Enhanced Star Rating */}
                  <div className="flex items-center gap-2 mb-8">
                    {Array(testimonial.rating).fill(null).map((_, i) => (
                      <motion.div
                        key={i}
                        initial={{ scale: 0, rotate: -180 }}
                        whileInView={{ scale: 1, rotate: 0 }}
                        transition={{ delay: 0.1 * i, type: "spring" }}
                      >
                        <Star className="w-6 h-6 text-accent-blue" fill="#00A3FF" />
                      </motion.div>
                    ))}
                  </div>
                  
                  <p className="text-xl mb-8 relative z-10 font-medium leading-relaxed">"{testimonial.quote}"</p>
                  <div className="flex items-center gap-6">
                    <motion.div 
                      className="w-16 h-16 rounded-full bg-gradient-primary shadow-lg"
                      whileHover={{ scale: 1.1 }}
                    />
                    <div>
                      <p className="font-bold text-lg">{testimonial.author}</p>
                      <p className="text-sm text-secondary">{testimonial.role}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Enhanced CTA Section */}
      <section className="py-32 relative z-10">
        <div className="container mx-auto px-4">
          <motion.div
            className="max-w-5xl mx-auto bg-background/80 backdrop-blur-xl rounded-3xl p-16 border-3 border-accent-blue/30 shadow-2xl relative overflow-hidden"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="absolute -top-32 -right-32 w-96 h-96 bg-gradient-primary opacity-15 rounded-full blur-3xl" />
            <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-gradient-primary opacity-15 rounded-full blur-3xl" />
            
            <div className="relative z-10 text-center">
              <motion.h2 
                className="text-5xl md:text-6xl font-black mb-8 bg-gradient-primary text-transparent bg-clip-text"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
              >
                Ready to Master Product Thinking?
              </motion.h2>
              
              <motion.p 
                className="text-2xl text-secondary mb-16 max-w-3xl mx-auto leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                viewport={{ once: true }}
              >
                Join thousands of product managers building better thinking habits. Start your free trial today.
              </motion.p>
              
              <div className="flex flex-col md:flex-row gap-8 justify-center mb-12">
                <motion.button 
                  className="bg-gradient-primary text-background px-12 py-6 rounded-2xl font-bold text-xl hover:opacity-90 transition-all duration-300 hover:shadow-glow flex items-center justify-center gap-3 group shadow-2xl"
                  whileHover={{ scale: 1.05, boxShadow: '0 0 40px rgba(0, 163, 255, 0.4)', y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/signup')}
                >
                  Start Free Trial 
                  <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </motion.button>
                
                <motion.button 
                  className="border-3 border-accent-blue/50 hover:border-accent-blue text-primary px-12 py-6 rounded-2xl font-bold text-xl hover:bg-accent-blue/10 transition-all duration-300 flex items-center justify-center gap-3 group backdrop-blur-sm"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/maven')}
                >
                  Talk to Maven 
                  <ArrowUpRight className="w-6 h-6 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </motion.button>
              </div>

              <motion.div
                className="flex justify-center items-center gap-3 text-accent-blue"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                viewport={{ once: true }}
              >
                <Shield className="w-5 h-5" />
                <p className="text-lg font-medium">No credit card required • Start learning immediately</p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.div>
  );
}

export default Home;