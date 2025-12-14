import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  ArrowRight, 
  Users, 
  TrendingUp, 
  DollarSign, 
  Award, 
  Calendar, 
  Mail, 
  Phone, 
  ExternalLink, 
  Star, 
  Zap, 
  Globe, 
  Target, 
  Lightbulb, 
  BarChart3, 
  PieChart, 
  CheckCircle, 
  Brain, 
  Rocket, 
  Shield, 
  Crown, 
  LineChart, 
  Building, 
  Briefcase, 
  Eye,
  Lock
} from 'lucide-react';
import Navigation from '../components/Navigation';

function Investors() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('overview');

  const fundUse = [
    {
      category: "Team & Talent",
      percentage: 40,
      amount: "$300K",
      description: "Key hires: AI engineer, full-stack developer, UX/UI designer, product marketing lead, fractional CTO"
    },
    {
      category: "Product Development",
      percentage: 30,
      amount: "$225K",
      description: "MVP build-out, AI enhancement, mobile optimization, enterprise feature development"
    },
    {
      category: "Marketing & Growth",
      percentage: 15,
      amount: "$112.5K",
      description: "Brand awareness, content marketing, partnerships, paid acquisition"
    },
    {
      category: "General & Administrative",
      percentage: 10,
      amount: "$75K",
      description: "Legal, operations, user research, market validation, data licensing"
    },
    {
      category: "Advisors & Strategic Support",
      percentage: 5,
      amount: "$37.5K",
      description: "Advisory board, fractional leadership support, strategic guidance"
    }
  ];

  const metrics = [
    {
      icon: <TrendingUp className="w-8 h-8" />,
      value: "25.7%",
      label: "AI career development market CAGR",
      description: "Fastest growing segment in professional development"
    },
    {
      icon: <Users className="w-8 h-8" />,
      value: "850K+",
      label: "Product Managers globally",
      description: "98% are in mid-to-senior roles seeking advancement"
    },
    {
      icon: <DollarSign className="w-8 h-8" />,
      value: "$500M",
      label: "Projected PM education market by 2027",
      description: "Currently underserved and fragmented"
    },
    {
      icon: <Lightbulb className="w-8 h-8" />,
      value: "57%",
      label: "Of PMs have no formal training",
      description: "Massive opportunity for structured learning"
    }
  ];

  const timeline = [
    {
      quarter: "Q4 2025",
      milestone: "Seed Round Close",
      description: "Complete $750K convertible note, expand core team",
      status: "current"
    },
    {
      quarter: "Q4 2025",
      milestone: "Enterprise Beta Launch",
      description: "Launch B2B pilots with 5 enterprise customers",
      status: "upcoming"
    },
    {
      quarter: "Q3 2026",
      milestone: "Series A Preparation",
      description: "Scale to 50K users, proven enterprise traction",
      status: "upcoming"
    },
    {
      quarter: "Q1 2027",
      milestone: "Market Leadership",
      description: "Series A raise, expand internationally",
      status: "upcoming"
    }
  ];

  const teamMembers = [
    {
      name: "Jamelle Eugene",
      role: "Founder & Product Architect",
      background: "Former athlete turned operator. Led patented product launches and AI-first teams.",
      linkedin: "#"
    },
    {
      name: "Sarah Chen",
      role: "CTO",
      background: "Ex-edtech leader who scaled platforms to 500K+ users. Previously at Coursera.",
      linkedin: "#"
    },
    {
      name: "Marcus Rodriguez",
      role: "Head of Content",
      background: "Veteran PM coach & curriculum designer. Former product leader at Notion.",
      linkedin: "#"
    }
  ];

  const competitors = [
    {
      name: "Reforge",
      focus: "High-end cohort courses",
      weakness: "Limited AI integration, not hands-on"
    },
    {
      name: "Product School",
      focus: "Traditional bootcamps",
      weakness: "Static content, no personalization"
    },
    {
      name: "MindTheProduct",
      focus: "Community & events",
      weakness: "No structured learning path"
    }
  ];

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

      {/* Hero Section */}
      <header className="container mx-auto px-4 pt-32 pb-20 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <motion.div
                className="mb-6 inline-flex items-center gap-2 bg-accent-blue/10 text-accent-blue px-4 py-2 rounded-full"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <Crown className="w-4 h-4" />
                <span className="text-sm font-medium">Investor Relations</span>
              </motion.div>

              <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                <span className="bg-gradient-primary text-transparent bg-clip-text">
                  Partner with Profecta
                </span>
                <br />
                <span className="text-primary">
                  to Transform Product Leadership
                </span>
              </h1>
              
              <p className="text-xl text-secondary mb-8 leading-relaxed">
                Join us in building the world's first AI-powered operating system for product management excellence. 
                We're reshaping how product leaders think, learn, and advance their careers.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <motion.button
                  className="bg-gradient-primary text-background px-8 py-4 rounded-full font-medium hover:opacity-90 transition-all duration-300 hover:shadow-glow flex items-center justify-center gap-2 group"
                  whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(0, 163, 255, 0.4)' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/investor/deck')}
                >
                  <Eye className="w-5 h-5" />
                  View Presentation
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </motion.button>
                
                <motion.button
                  className="border-2 border-secondary/30 hover:border-accent-blue text-primary px-8 py-4 rounded-full font-medium hover:bg-background-light transition-all duration-300 flex items-center justify-center gap-2 group"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => window.open('mailto:invest@profecta.app', '_blank')}
                >
                  Schedule Call
                  <Calendar className="w-5 h-5 group-hover:scale-110 transition-transform" />
                </motion.button>
              </div>

              {/* Investment Highlights */}
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-background-light/60 rounded-xl p-4 border border-secondary/10">
                  <div className="text-2xl font-bold text-accent-blue mb-1">$25K</div>
                  <div className="text-sm text-secondary">Minimum Investment</div>
                </div>
                <div className="bg-background-light/60 rounded-xl p-4 border border-secondary/10">
                  <div className="text-2xl font-bold text-accent-blue mb-1">$5M</div>
                  <div className="text-sm text-secondary">Valuation Cap</div>
                </div>
              </div>
            </motion.div>
            
            <motion.div
              className="relative"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <div className="relative aspect-square rounded-2xl border-2 border-accent-blue/20 shadow-2xl overflow-hidden bg-gradient-to-br from-background to-background-light">
                {/* Investment Opportunity Visualization */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div 
                    className="relative w-full h-full flex items-center justify-center"
                    animate={{
                      rotate: [0, 360],
                    }}
                    transition={{
                      duration: 30,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                  >
                    {/* Investment opportunity nodes */}
                    {[
                      { icon: <DollarSign className="w-6 h-6" />, angle: 0, label: "ROI" },
                      { icon: <TrendingUp className="w-6 h-6" />, angle: 90, label: "Growth" },
                      { icon: <Target className="w-6 h-6" />, angle: 180, label: "Market" },
                      { icon: <Users className="w-6 h-6" />, angle: 270, label: "Team" }
                    ].map((item, i) => (
                      <motion.div
                        key={i}
                        className="absolute w-16 h-16 rounded-full bg-gradient-primary opacity-20 flex items-center justify-center"
                        style={{
                          left: '50%',
                          top: '50%',
                          transform: `translate(-50%, -50%) rotate(${item.angle}deg) translateY(-120px)`,
                        }}
                        animate={{
                          scale: [1, 1.2, 1],
                          opacity: [0.2, 0.4, 0.2]
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          delay: i * 0.25,
                          ease: "easeInOut"
                        }}
                      >
                        <div className="w-8 h-8 rounded-full bg-accent-blue flex items-center justify-center text-background">
                          {item.icon}
                        </div>
                      </motion.div>
                    ))}
                    
                    {/* Central Profecta logo */}
                    <motion.div 
                      className="absolute inset-0 flex items-center justify-center"
                      animate={{
                        rotate: [0, -360],
                      }}
                      transition={{
                        duration: 20,
                        repeat: Infinity,
                        ease: "linear"
                      }}
                    >
                      <div className="w-24 h-24 rounded-full bg-gradient-primary flex items-center justify-center">
                        <img 
                          src="/Profecta_2_Logo Icon Black.png" 
                          alt="Profecta" 
                          className="w-12 h-12 object-contain"
                        />
                      </div>
                    </motion.div>
                  </motion.div>
                </div>
                
                {/* Glow effect */}
                <motion.div 
                  className="absolute inset-0 bg-gradient-primary opacity-5 blur-2xl"
                  animate={{
                    opacity: [0.05, 0.15, 0.05]
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </header>

      {/* Investment Opportunity Metrics */}
      <section className="py-20 bg-background-light relative z-10">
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
              <h2 className="text-4xl font-bold mb-6">Market Opportunity</h2>
              <p className="text-xl text-secondary max-w-3xl mx-auto">
                We're positioned at the intersection of explosive growth in AI, product management roles, and professional development demand.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {metrics.map((metric, index) => (
                <motion.div
                  key={index}
                  className="bg-background rounded-2xl p-8 border border-secondary/10 hover:border-accent-blue transition-all duration-300 text-center group"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  whileHover={{ y: -10, boxShadow: '0 20px 40px rgba(0, 163, 255, 0.15)' }}
                >
                  <div className="text-accent-blue mb-4 flex justify-center group-hover:scale-110 transition-transform">
                    {metric.icon}
                  </div>
                  <div className="text-4xl font-bold text-accent-blue mb-2">{metric.value}</div>
                  <div className="font-semibold mb-3">{metric.label}</div>
                  <div className="text-sm text-secondary">{metric.description}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Investment Terms */}
      <section className="py-20 relative z-10">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-4xl font-bold mb-6">Investment Terms</h2>
              <p className="text-xl text-secondary">
                Convertible note with investor-friendly terms and clear path to equity
              </p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <div className="bg-background-light rounded-2xl p-8 border border-secondary/10">
                  <h3 className="text-2xl font-bold mb-8">Convertible Note Details</h3>
                  
                  <div className="space-y-6">
                    {[
                      { label: "Raise Amount", value: "$750,000" },
                      { label: "Minimum Investment", value: "$25,000" },
                      { label: "Valuation Cap", value: "$5,000,000" },
                      { label: "Interest Rate", value: "6% annual" },
                      { label: "Term Length", value: "24 months" },
                      { label: "Conversion Trigger", value: "Qualified financing or maturity" }
                    ].map((term, index) => (
                      <motion.div
                        key={index}
                        className="flex justify-between items-center py-4 border-b border-secondary/10"
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: index * 0.1 }}
                      >
                        <span className="text-secondary">{term.label}</span>
                        <span className="font-bold text-accent-blue">{term.value}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <div className="space-y-8">
                  <div className="bg-accent-blue/10 rounded-2xl p-8 border border-accent-blue/20">
                    <h3 className="text-2xl font-bold text-accent-blue mb-4">Why This Round?</h3>
                    <ul className="space-y-3">
                      {[
                        "Scale proven product-market fit with enterprise customers",
                        "Expand AI capabilities and platform integrations", 
                        "Build world-class product and engineering team",
                        "Capture first-mover advantage in AI-powered career development"
                      ].map((reason, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle className="w-5 h-5 text-accent-blue mt-0.5 flex-shrink-0" />
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-background-light rounded-2xl p-8 border border-secondary/10">
                    <h3 className="text-xl font-bold mb-4">Investor Benefits</h3>
                    <ul className="space-y-2 text-sm text-secondary">
                      <li>• Early equity position with 5M valuation cap protection</li>
                      <li>• Quarterly investor updates and metrics access</li>
                      <li>• Product beta access and strategic input opportunities</li>
                      <li>• Network introductions to enterprise customers</li>
                    </ul>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* How We Grow - Fund Usage */}
      <section className="py-20 bg-background-light relative z-10">
        <div className="absolute inset-0 bg-gradient-primary opacity-5" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-6xl mx-auto">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-4xl font-bold mb-6">How We Grow</h2>
              <p className="text-xl text-secondary">
                Strategic allocation of $750K to accelerate product development and market penetration
              </p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <div className="space-y-6">
                  {fundUse.map((item, index) => (
                    <motion.div
                      key={index}
                      className="bg-background rounded-2xl p-6 border border-secondary/10 hover:border-accent-blue transition-all duration-300"
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.2 }}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-bold">{item.category}</h3>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-accent-blue">{item.percentage}%</div>
                          <div className="text-sm text-secondary">{item.amount}</div>
                        </div>
                      </div>
                      
                      <div className="h-2 bg-background-light rounded-full overflow-hidden mb-4">
                        <motion.div
                          className="h-full bg-gradient-primary"
                          initial={{ width: 0 }}
                          whileInView={{ width: `${item.percentage}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                        />
                      </div>
                      
                      <p className="text-secondary text-sm">{item.description}</p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                className="relative"
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <div className="relative aspect-square rounded-2xl border-2 border-accent-blue/20 shadow-2xl overflow-hidden bg-gradient-to-br from-background to-background-light">
                  {/* Fund allocation visualization */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div 
                      className="relative w-full h-full flex items-center justify-center"
                      animate={{
                        rotate: [0, 360],
                      }}
                      transition={{
                        duration: 60,
                        repeat: Infinity,
                        ease: "linear"
                      }}
                    >
                      {/* Fund allocation segments */}
                      {fundUse.map((item, i) => (
                        <motion.div
                          key={i}
                          className="absolute w-20 h-20 rounded-full bg-gradient-primary opacity-30 flex items-center justify-center"
                          style={{
                            left: '50%',
                            top: '50%',
                            transform: `translate(-50%, -50%) rotate(${i * 72}deg) translateY(-100px)`,
                          }}
                          animate={{
                            scale: [1, 1.1, 1],
                            opacity: [0.3, 0.5, 0.3]
                          }}
                          transition={{
                            duration: 3,
                            repeat: Infinity,
                            delay: i * 0.3,
                            ease: "easeInOut"
                          }}
                        >
                          <div className="text-lg font-bold text-background">{item.percentage}%</div>
                        </motion.div>
                      ))}
                      
                      {/* Central logo */}
                      <motion.div 
                        className="absolute inset-0 flex items-center justify-center"
                        animate={{
                          rotate: [0, -360],
                        }}
                        transition={{
                          duration: 40,
                          repeat: Infinity,
                          ease: "linear"
                        }}
                      >
                        <div className="w-24 h-24 rounded-full bg-gradient-primary flex items-center justify-center">
                          <img 
                            src="/Profecta_2_Logo Icon Black.png" 
                            alt="Profecta" 
                            className="w-12 h-12 object-contain"
                          />
                        </div>
                      </motion.div>
                    </motion.div>
                  </div>
                  
                  {/* Glow effect */}
                  <motion.div 
                    className="absolute inset-0 bg-gradient-primary opacity-5 blur-2xl"
                    animate={{
                      opacity: [0.05, 0.15, 0.05]
                    }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-20 relative z-10">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-4xl font-bold mb-6">Growth Timeline</h2>
              <p className="text-xl text-secondary">
                18-month roadmap to Series A and market leadership
              </p>
            </motion.div>

            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-1/2 transform -translate-x-0.5 w-1 h-full bg-gradient-primary opacity-30" />

              <div className="space-y-16">
                {timeline.map((item, index) => (
                  <motion.div
                    key={index}
                    className={`flex items-center gap-8 ${index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'}`}
                    initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: index * 0.2 }}
                  >
                    {/* Content */}
                    <div className={`flex-1 ${index % 2 === 0 ? 'lg:text-right lg:pr-8' : 'lg:text-left lg:pl-8'}`}>
                      <div className={`bg-background-light rounded-2xl p-8 border ${item.status === 'current' ? 'border-accent-blue' : 'border-secondary/10'} hover:border-accent-blue transition-all duration-300`}>
                        <div className="flex items-center gap-3 mb-4">
                          {item.status === 'current' && <div className="w-3 h-3 rounded-full bg-accent-blue animate-pulse" />}
                          <span className="text-accent-blue font-bold">{item.quarter}</span>
                        </div>
                        <h3 className="text-2xl font-bold mb-4">{item.milestone}</h3>
                        <p className="text-secondary">{item.description}</p>
                      </div>
                    </div>

                    {/* Timeline node */}
                    <div className="relative z-10 flex-shrink-0">
                      <div className={`w-16 h-16 rounded-full border-4 ${item.status === 'current' ? 'border-accent-blue bg-accent-blue' : 'border-accent-blue bg-background'} flex items-center justify-center`}>
                        {item.status === 'current' ? (
                          <Zap className="w-6 h-6 text-background" />
                        ) : (
                          <span className="text-accent-blue font-bold">{index + 1}</span>
                        )}
                      </div>
                    </div>

                    {/* Spacer for odd items */}
                    {index % 2 !== 0 && <div className="flex-1"></div>}
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-background-light relative z-10">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-4xl font-bold mb-6">Leadership Team</h2>
              <p className="text-xl text-secondary">
                Experienced operators with deep expertise in AI, product, and education technology
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {teamMembers.map((member, index) => (
                <motion.div
                  key={index}
                  className="bg-background rounded-2xl p-8 border border-secondary/10 hover:border-accent-blue transition-all duration-300 text-center group"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  whileHover={{ y: -10, boxShadow: '0 20px 40px rgba(0, 163, 255, 0.15)' }}
                >
                  <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Users className="w-12 h-12 text-background" />
                  </div>
                  
                  <h3 className="text-xl font-bold mb-2">{member.name}</h3>
                  <p className="text-accent-blue font-medium mb-4">{member.role}</p>
                  <p className="text-secondary text-sm mb-6">{member.background}</p>
                  
                  <motion.button
                    className="text-accent-blue hover:text-accent-blue/80 transition-colors text-sm font-medium"
                    whileHover={{ scale: 1.05 }}
                    onClick={() => window.open(member.linkedin, '_blank')}
                  >
                    View LinkedIn →
                  </motion.button>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Competitive Advantage */}
      <section className="py-20 relative z-10">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-4xl font-bold mb-6">Competitive Moats</h2>
              <p className="text-xl text-secondary">
                Why Profecta will dominate the product management education space
              </p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {competitors.map((competitor, index) => (
                <motion.div
                  key={index}
                  className="bg-background-light rounded-2xl p-8 border border-secondary/10"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <h3 className="text-xl font-bold mb-4">{competitor.name}</h3>
                  <p className="text-secondary mb-4">{competitor.focus}</p>
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                    <p className="text-red-400 text-sm">
                      <strong>Gap:</strong> {competitor.weakness}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div
              className="mt-12 bg-accent-blue/10 rounded-2xl p-8 border border-accent-blue/20 text-center"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h3 className="text-2xl font-bold text-accent-blue mb-4">Profecta's Advantage</h3>
              <p className="text-lg">
                The only platform combining AI mentorship, hands-on practice, and continuous assessment 
                specifically designed for product management careers.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-background-light relative z-10">
        <div className="container mx-auto px-4">
          <motion.div
            className="max-w-4xl mx-auto bg-background rounded-3xl p-12 border-2 border-accent-blue/20 shadow-2xl relative overflow-hidden text-center"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-gradient-primary opacity-10 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-gradient-primary opacity-10 rounded-full blur-3xl" />
            
            <div className="relative z-10">
              <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-primary text-transparent bg-clip-text">
                Ready to Transform Product Education?
              </h2>
              
              <p className="text-xl text-secondary mb-12 max-w-2xl mx-auto">
                Join us in building the future of product leadership development. Let's discuss how you can be part of this journey.
              </p>
              
              <div className="flex flex-col md:flex-row gap-6 justify-center mb-8">
                <motion.button 
                  className="bg-gradient-primary text-background px-8 py-4 rounded-xl font-medium hover:opacity-90 transition-all duration-300 hover:shadow-glow flex items-center justify-center gap-2 group"
                  whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(0, 163, 255, 0.3)' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/investor/deck')}
                >
                  <Lock className="w-5 h-5" />
                  Access Full Presentation
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </motion.button>
                
                <motion.button 
                  className="border-2 border-secondary/30 hover:border-accent-blue text-primary px-8 py-4 rounded-xl font-medium hover:bg-background/50 transition-all duration-300 flex items-center justify-center gap-2 group"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => window.open('mailto:invest@profecta.app', '_blank')}
                >
                  Schedule Meeting
                  <ExternalLink className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </motion.button>
              </div>

              <div className="flex items-center justify-center gap-8 text-sm text-secondary">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span>invest@profecta.app</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  <span>Confidential & Secure</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

export default Investors;