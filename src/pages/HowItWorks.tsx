import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  ArrowRight, 
  CheckCircle, 
  Target, 
  Brain, 
  MessageSquare, 
  BarChart3, 
  Users, 
  Zap,
  Sparkles,
  Play,
  Clock,
  TrendingUp,
  Award,
  Lightbulb,
  Rocket,
  Star,
  ArrowUpRight,
  Shield,
  Eye,
  Activity,
  Layers,
  Compass,
  RefreshCw,
  Hexagon,
  Cpu,
  Database,
  Monitor,
  Smartphone,
  Globe,
  Trophy
} from 'lucide-react';
import Navigation from '../components/Navigation';

function HowItWorks() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      number: "01",
      title: "Daily Practice",
      description: "Start each day with a 15-minute product challenge to build consistent thinking habits.",
      icon: <Target className="w-10 h-10" />,
      color: "from-accent-blue to-blue-600",
      features: [
        "Real-world scenarios from top companies",
        "15-minute focused sessions",
        "Immediate feedback and insights",
        "Streak tracking and rewards"
      ],
      visual: (
        <div className="relative w-full h-64 bg-gradient-to-br from-accent-blue/20 to-blue-600/20 rounded-2xl flex items-center justify-center overflow-hidden">
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-accent-blue/30 to-transparent"
            animate={{ x: ['-100%', '100%'] }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          />
          <div className="relative z-10 text-center">
            <Target className="w-16 h-16 text-accent-blue mx-auto mb-4" />
            <div className="text-2xl font-bold">Daily Challenge</div>
            <div className="text-sm text-secondary">15 min • Active</div>
          </div>
        </div>
      )
    },
    {
      number: "02",
      title: "Weekly Deep Dives",
      description: "Tackle complex scenarios through structured Skill Sprints that build expertise.",
      icon: <Brain className="w-10 h-10" />,
      color: "from-purple-400 to-purple-600",
      features: [
        "Multi-step complex scenarios",
        "Expert-designed frameworks",
        "Hands-on simulations",
        "Peer collaboration opportunities"
      ],
      visual: (
        <div className="relative w-full h-64 bg-gradient-to-br from-purple-400/20 to-purple-600/20 rounded-2xl flex items-center justify-center overflow-hidden">
          <motion.div
            className="absolute inset-0"
            animate={{ 
              background: [
                'radial-gradient(circle at 20% 50%, rgba(147, 51, 234, 0.3) 0%, transparent 50%)',
                'radial-gradient(circle at 80% 50%, rgba(147, 51, 234, 0.3) 0%, transparent 50%)',
                'radial-gradient(circle at 20% 50%, rgba(147, 51, 234, 0.3) 0%, transparent 50%)'
              ]
            }}
            transition={{ duration: 4, repeat: Infinity }}
          />
          <div className="relative z-10 text-center">
            <Brain className="w-16 h-16 text-purple-400 mx-auto mb-4" />
            <div className="text-2xl font-bold">Skill Sprint</div>
            <div className="text-sm text-secondary">Week 3 • In Progress</div>
          </div>
        </div>
      )
    },
    {
      number: "03",
      title: "AI Guidance",
      description: "Get personalized feedback and learn frameworks tailored to your specific challenges.",
      icon: <MessageSquare className="w-10 h-10" />,
      color: "from-green-400 to-green-600",
      features: [
        "24/7 AI mentor availability",
        "Contextual framework suggestions",
        "Personalized learning paths",
        "Real-time decision support"
      ],
      visual: (
        <div className="relative w-full h-64 bg-gradient-to-br from-green-400/20 to-green-600/20 rounded-2xl flex items-center justify-center overflow-hidden">
          <motion.div
            className="absolute top-4 left-4 w-3 h-3 bg-green-400 rounded-full"
            animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <div className="relative z-10 text-center">
            <MessageSquare className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <div className="text-2xl font-bold">Maven AI</div>
            <div className="text-sm text-secondary">Online • Ready to help</div>
          </div>
        </div>
      )
    },
    {
      number: "04",
      title: "Reflection & Growth",
      description: "Track progress and identify patterns through automated retrospectives and insights.",
      icon: <Zap className="w-10 h-10" />,
      color: "from-yellow-400 to-orange-500",
      features: [
        "Automated progress tracking",
        "Pattern recognition insights",
        "Growth recommendations",
        "Achievement milestones"
      ],
      visual: (
        <div className="relative w-full h-64 bg-gradient-to-br from-yellow-400/20 to-orange-500/20 rounded-2xl flex items-center justify-center overflow-hidden">
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          >
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-yellow-400 rounded-full"
                style={{
                  transform: `rotate(${i * 60}deg) translateY(-40px)`
                }}
                animate={{ scale: [1, 1.5, 1] }}
                transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
              />
            ))}
          </motion.div>
          <div className="relative z-10 text-center">
            <Zap className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
            <div className="text-2xl font-bold">Analytics</div>
            <div className="text-sm text-secondary">85% Growth • Trending up</div>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-background text-primary">
      {/* Enhanced Gradient Background Effect */}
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
        
        {/* Floating elements */}
        {[Brain, Target, MessageSquare, Zap, BarChart3].map((Icon, index) => (
          <motion.div
            key={index}
            className="absolute opacity-10"
            style={{
              left: `${20 + index * 15}%`,
              top: `${30 + index * 10}%`,
            }}
            animate={{
              y: [0, -20, 0],
              rotate: [0, 10, 0],
              opacity: [0.05, 0.15, 0.05]
            }}
            transition={{
              duration: 4 + index,
              repeat: Infinity,
              ease: "easeInOut",
              delay: index * 0.5
            }}
          >
            <Icon className="w-12 h-12 text-accent-blue" />
          </motion.div>
        ))}
      </div>

      <Navigation currentPath={location.pathname} />

      {/* Enhanced Hero Section */}
      <header className="container mx-auto px-4 pt-32 pb-16 relative z-10">
        <div className="max-w-6xl mx-auto text-center relative">
          <motion.div
            className="mb-8 inline-flex items-center gap-3 bg-gradient-to-r from-accent-blue/20 to-green-400/20 text-accent-blue px-6 py-3 rounded-full border border-accent-blue/30 shadow-lg backdrop-blur-sm"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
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

          <motion.h1 
            className="text-6xl md:text-7xl font-black mb-8 bg-gradient-primary text-transparent bg-clip-text leading-tight"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            How Profecta Works
          </motion.h1>
          
          <motion.p 
            className="text-2xl md:text-3xl text-secondary mb-16 max-w-4xl mx-auto leading-relaxed font-medium"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Our proven system for product mastery combines{' '}
            <span className="text-accent-blue font-bold">practice</span>,{' '}
            <span className="text-accent-blue font-bold">guidance</span>, and{' '}
            <span className="text-accent-blue font-bold">reflection</span>.
          </motion.p>

          {/* Quick Stats */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            {[
              { icon: Users, value: "2,000+", label: "Active Learners" },
              { icon: Trophy, value: "50K+", label: "Challenges Completed" },
              { icon: TrendingUp, value: "85%", label: "Skill Improvement" }
            ].map((stat, index) => (
              <motion.div
                key={index}
                className="bg-background-light/60 backdrop-blur-xl rounded-2xl p-6 border border-secondary/10 hover:border-accent-blue transition-all duration-300"
                whileHover={{ scale: 1.05, y: -5 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + index * 0.1 }}
              >
                <div className="flex items-center justify-center mb-4">
                  <div className="w-12 h-12 rounded-full bg-accent-blue/10 flex items-center justify-center">
                    <stat.icon className="w-6 h-6 text-accent-blue" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-accent-blue mb-2">{stat.value}</div>
                <div className="text-secondary font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </header>

      {/* Interactive Process Section */}
      <section className="py-20 relative z-10">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-4xl font-black mb-6">The Complete Learning System</h2>
              <p className="text-xl text-secondary max-w-3xl mx-auto">
                Four integrated components that work together to accelerate your product thinking
              </p>
            </motion.div>

            {/* Interactive Step Navigation */}
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              {steps.map((step, index) => (
                <motion.button
                  key={index}
                  className={`px-6 py-3 rounded-full font-medium transition-all duration-300 ${
                    activeStep === index
                      ? 'bg-gradient-primary text-background shadow-lg'
                      : 'bg-background-light/60 text-secondary hover:text-primary hover:bg-background-light border border-secondary/20'
                  }`}
                  onClick={() => setActiveStep(index)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  {step.number} {step.title}
                </motion.button>
              ))}
            </div>

            {/* Active Step Display */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep}
                className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.5 }}
              >
                <div>
                  <div className="flex items-center gap-4 mb-6">
                    <motion.div 
                      className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${steps[activeStep].color} flex items-center justify-center shadow-lg`}
                      whileHover={{ scale: 1.1, rotate: 5 }}
                    >
                      {steps[activeStep].icon}
                    </motion.div>
                    <div>
                      <div className="text-sm font-bold text-accent-blue tracking-wide">STEP {steps[activeStep].number}</div>
                      <h3 className="text-3xl font-bold">{steps[activeStep].title}</h3>
                    </div>
                  </div>
                  
                  <p className="text-xl text-secondary mb-8 leading-relaxed">
                    {steps[activeStep].description}
                  </p>
                  
                  <div className="space-y-4 mb-8">
                    {steps[activeStep].features.map((feature, index) => (
                      <motion.div
                        key={index}
                        className="flex items-center gap-3"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <div className="w-6 h-6 rounded-full bg-gradient-primary flex items-center justify-center shrink-0">
                          <CheckCircle className="w-4 h-4 text-background" />
                        </div>
                        <span className="text-lg font-medium">{feature}</span>
                      </motion.div>
                    ))}
                  </div>

                  <motion.button
                    className="bg-gradient-primary text-background px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-all duration-300 flex items-center gap-2 group shadow-lg"
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => navigate('/signup')}
                  >
                    Try This Step
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </motion.button>
                </div>

                <div className="relative">
                  <motion.div
                    className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-accent-blue/20"
                    whileHover={{ scale: 1.02, y: -5 }}
                    transition={{ duration: 0.3 }}
                  >
                    {steps[activeStep].visual}
                  </motion.div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Enhanced Features Showcase */}
      <section className="py-24 bg-background-light relative z-10">
        <div className="absolute inset-0 bg-gradient-primary opacity-5" />
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            className="max-w-6xl mx-auto"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className="text-center mb-16">
              <h2 className="text-4xl font-black mb-6">Why Profecta Works</h2>
              <p className="text-xl text-secondary max-w-3xl mx-auto">
                Built on proven learning science and designed for busy product professionals
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  icon: <Clock className="w-8 h-8" />,
                  title: "Micro-Learning",
                  description: "15-minute sessions that fit into your busy schedule while building real skills.",
                  color: "from-accent-blue to-blue-600"
                },
                {
                  icon: <Brain className="w-8 h-8" />,
                  title: "Spaced Repetition",
                  description: "Concepts are reinforced over time to ensure long-term retention and mastery.",
                  color: "from-purple-400 to-purple-600"
                },
                {
                  icon: <Target className="w-8 h-8" />,
                  title: "Deliberate Practice",
                  description: "Focused exercises designed to push you just outside your comfort zone.",
                  color: "from-green-400 to-green-600"
                },
                {
                  icon: <Users className="w-8 h-8" />,
                  title: "Peer Learning",
                  description: "Learn from and with other product managers facing similar challenges.",
                  color: "from-yellow-400 to-orange-500"
                },
                {
                  icon: <BarChart3 className="w-8 h-8" />,
                  title: "Progress Tracking",
                  description: "Visual feedback on your growth keeps you motivated and on track.",
                  color: "from-pink-400 to-red-500"
                },
                {
                  icon: <Lightbulb className="w-8 h-8" />,
                  title: "Real-World Application",
                  description: "Every lesson connects directly to challenges you face in your PM role.",
                  color: "from-indigo-400 to-indigo-600"
                }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  className="bg-background rounded-2xl p-8 border border-secondary/10 hover:border-accent-blue transition-all duration-300 group relative overflow-hidden"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  whileHover={{ y: -10, boxShadow: '0 20px 40px rgba(0, 163, 255, 0.15)' }}
                >
                  <div className={`absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br ${feature.color} opacity-10 rounded-full blur-3xl group-hover:opacity-20 transition-opacity`} />
                  
                  <div className="relative z-10">
                    <motion.div 
                      className={`w-16 h-16 rounded-2xl p-4 mb-6 bg-gradient-to-br ${feature.color} shadow-lg`}
                      whileHover={{ scale: 1.1, rotate: 5 }}
                    >
                      {feature.icon}
                    </motion.div>
                    <h3 className="text-xl font-bold mb-4">{feature.title}</h3>
                    <p className="text-secondary leading-relaxed">{feature.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Success Stories Section */}
      <section className="py-24 relative z-10">
        <div className="container mx-auto px-4">
          <motion.div
            className="max-w-6xl mx-auto"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className="text-center mb-16">
              <h2 className="text-4xl font-black mb-6">Success Stories</h2>
              <p className="text-xl text-secondary max-w-3xl mx-auto">
                See how product managers are transforming their careers with Profecta
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {[
                {
                  quote: "After 3 months with Profecta, I got promoted to Senior PM. The daily challenges taught me to think more strategically about product decisions.",
                  author: "Sarah Chen",
                  role: "Senior PM at TechCorp",
                  metric: "Promoted in 3 months",
                  avatar: "SC"
                },
                {
                  quote: "Maven helped me navigate a complex product pivot. The AI guidance was like having a seasoned mentor available 24/7.",
                  author: "Marcus Rodriguez",
                  role: "Product Lead at StartupXYZ",
                  metric: "Successful pivot",
                  avatar: "MR"
                }
              ].map((story, index) => (
                <motion.div
                  key={index}
                  className="bg-background-light/60 backdrop-blur-xl rounded-3xl p-8 border border-secondary/10 hover:border-accent-blue transition-all duration-300 relative overflow-hidden group"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.2 }}
                  whileHover={{ y: -10, boxShadow: '0 20px 40px rgba(0, 163, 255, 0.15)' }}
                >
                  <div className="absolute -top-20 -right-20 w-60 h-60 bg-gradient-primary opacity-5 rounded-full blur-3xl group-hover:opacity-15 transition-opacity" />
                  
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-6">
                      {Array(5).fill(null).map((_, i) => (
                        <Star key={i} className="w-5 h-5 text-accent-blue" fill="#00A3FF" />
                      ))}
                    </div>
                    
                    <p className="text-lg mb-6 font-medium leading-relaxed">"{story.quote}"</p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center font-bold text-background">
                          {story.avatar}
                        </div>
                        <div>
                          <p className="font-bold">{story.author}</p>
                          <p className="text-sm text-secondary">{story.role}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-accent-blue">{story.metric}</div>
                        <div className="text-xs text-secondary">Result</div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Enhanced CTA Section */}
      <section className="py-24 bg-background-light relative z-10">
        <div className="container mx-auto px-4">
          <motion.div
            className="max-w-5xl mx-auto bg-background/80 backdrop-blur-xl rounded-3xl p-16 border-2 border-accent-blue/30 shadow-2xl relative overflow-hidden"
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
                Start Your Journey
              </motion.h2>
              
              <motion.p 
                className="text-2xl text-secondary mb-12 max-w-3xl mx-auto leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                viewport={{ once: true }}
              >
                Join thousands of product managers building better thinking habits with Profecta.
              </motion.p>
              
              <div className="flex flex-col md:flex-row gap-6 justify-center mb-8">
                <motion.button 
                  className="bg-gradient-primary text-background px-10 py-5 rounded-2xl font-bold text-xl hover:opacity-90 transition-all duration-300 hover:shadow-glow flex items-center justify-center gap-3 group shadow-2xl"
                  whileHover={{ scale: 1.05, boxShadow: '0 0 40px rgba(0, 163, 255, 0.4)', y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/signup')}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  viewport={{ once: true }}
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
                  Start Your Journey 
                  <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </motion.button>
                
                <motion.button 
                  className="border-2 border-accent-blue/50 hover:border-accent-blue text-primary px-10 py-5 rounded-2xl font-bold text-xl hover:bg-accent-blue/10 transition-all duration-300 flex items-center justify-center gap-3 group backdrop-blur-sm"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/maven')}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                  viewport={{ once: true }}
                >
                  <Brain className="w-6 h-6" />
                  Try Maven AI
                  <ArrowUpRight className="w-6 h-6 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </motion.button>
              </div>

              <motion.div
                className="flex justify-center items-center gap-3 text-accent-blue"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                viewport={{ once: true }}
              >
                <Shield className="w-5 h-5" />
                <p className="text-lg font-medium">No credit card required • Start learning immediately</p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

export default HowItWorks;