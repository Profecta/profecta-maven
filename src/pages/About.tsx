import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Brain, Target, Zap, LineChart, Lightbulb, Users, Rocket, ArrowUpRight, Star, Sparkles, Trophy, Globe, CheckCircle } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Navigation from '../components/Navigation';

function About() {
  const navigate = useNavigate();
  const location = useLocation();

  const timelineItems = [
    {
      year: "2024",
      title: "The Spark of Profecta",
      description: "Conceived as a dedicated platform for product management excellence, offering structured learning, strategic frameworks, and intelligent support to PMs worldwide.",
      icon: <Rocket className="w-6 h-6" />,
      color: "from-accent-blue to-[#00FFB2]"
    },
    {
      year: "2024",
      title: "The Shift to Mastery",
      description: "Evolved into a complete product mastery system with introduction of Maven (AI copilot) and Skill Sprints, bridging the gap between learning and doing in real time.",
      icon: <Brain className="w-6 h-6" />,
      color: "from-[#FF6B6B] to-[#FF9F69]"
    },
    {
      year: "2025",
      title: "Daily Impact",
      description: "Introduced Daily PM Challenges and automated workflows to help product managers build consistent habits and accelerate their thinking; one decision at a time.",
      icon: <Zap className="w-6 h-6" />,
      color: "from-[#7B61FF] to-[#AA9CFF]"
    }
  ];

  const teamMembers = [
    { 
      role: "Product Architect", 
      name: "Jamelle Eugene",
      bio: "10+ years in product strategy",
      quote: "Building the future of product thinking"
    },
    { 
      role: "AI Engineer", 
      name: "Sarah Kim",
      bio: "ML/AI systems architect",
      quote: "Making AI truly helpful for PMs"
    },
    { 
      role: "Product Coach", 
      name: "Marcus Rodriguez",
      bio: "Former VP at tech unicorns",
      quote: "Turning theory into practice"
    }
  ];

  return (
    <div className="min-h-screen bg-background text-primary">
      <Navigation currentPath={location.pathname} />

      {/* Enhanced Hero Section - Split Layout */}
      <header className="container mx-auto px-4 pt-32 pb-20 relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 pointer-events-none">
          <motion.div 
            className="absolute top-20 right-20 w-96 h-96 bg-gradient-primary opacity-10 rounded-full blur-3xl"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.15, 0.1]
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div 
            className="absolute bottom-20 left-20 w-64 h-64 bg-gradient-primary opacity-5 rounded-full blur-2xl"
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.05, 0.1, 0.05]
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 2
            }}
          />
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          {/* Left: Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              className="mb-6 inline-flex items-center gap-2 bg-accent-blue/10 text-accent-blue px-4 py-2 rounded-full border border-accent-blue/20"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">Meet the Team Behind Product Mastery</span>
            </motion.div>

            <motion.h1 
              className="text-5xl md:text-6xl font-bold mb-6 leading-tight"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <span className="bg-gradient-primary text-transparent bg-clip-text">
                Empowering Product Managers
              </span>
              <br />
              to Build Better - Every Day
            </motion.h1>
            
            <motion.p 
              className="text-xl text-secondary mb-8 max-w-lg leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              Profecta is your <span className="text-accent-blue font-semibold">product mastery system</span>. From daily practice to strategic insights, we help teams and individuals grow with confidence.
            </motion.p>
            
            <motion.div 
              className="flex flex-col sm:flex-row gap-4 mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
            >
              <motion.button
                className="bg-gradient-primary text-background px-8 py-4 rounded-full font-medium hover:opacity-90 transition-all duration-300 hover:shadow-glow flex items-center justify-center gap-2 group relative overflow-hidden"
                whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(0, 163, 255, 0.4)' }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/how-it-works')}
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
                Explore the Platform <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </motion.button>
              
              <motion.button
                className="border-2 border-secondary/30 hover:border-accent-blue text-primary px-8 py-4 rounded-full font-medium hover:bg-background-light transition-all duration-300 flex items-center justify-center gap-2 group relative overflow-hidden"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/maven')}
              >
                <motion.span
                  className="absolute inset-0 bg-accent-blue opacity-0"
                  initial={{ x: "-100%" }}
                  whileHover={{
                    x: "100%",
                    opacity: 0.05,
                    transition: { duration: 1 }
                  }}
                />
                Try Maven AI <ArrowUpRight className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </motion.button>
            </motion.div>

            {/* Stats */}
            <motion.div
              className="flex items-center gap-8 text-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.9 }}
            >
              <div className="flex items-center gap-2 text-secondary">
                <Users className="w-4 h-4 text-accent-blue" />
                <span>2,000+ Product Managers</span>
              </div>
              <div className="flex items-center gap-2 text-secondary">
                <Star className="w-4 h-4 text-accent-blue" />
                <span>4.9/5 Rating</span>
              </div>
            </motion.div>
          </motion.div>
          
          {/* Right: Animated Logo/Visual */}
          <motion.div
            className="relative flex items-center justify-center"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <motion.div 
              className="relative w-80 h-80 rounded-full border-2 border-accent-blue/20 bg-background-light/50 backdrop-blur-sm flex items-center justify-center"
              animate={{
                rotate: [0, 360],
              }}
              transition={{
                duration: 60,
                repeat: Infinity,
                ease: "linear"
              }}
            >
              <motion.div 
                className="absolute inset-4 rounded-full border border-accent-blue/10"
                animate={{
                  rotate: [360, 0],
                }}
                transition={{
                  duration: 40,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
              
              <motion.img 
                src="/Profecta Logo Icon copy copy copy.png" 
                alt="Profecta Logo" 
                className="w-32 h-32 object-contain relative z-10"
                animate={{
                  scale: [1, 1.1, 1],
                  filter: [
                    'drop-shadow(0 0 20px rgba(0, 163, 255, 0.3))',
                    'drop-shadow(0 0 40px rgba(0, 163, 255, 0.6))',
                    'drop-shadow(0 0 20px rgba(0, 163, 255, 0.3))'
                  ]
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
              
              {/* Floating particles */}
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 bg-accent-blue rounded-full opacity-60"
                  style={{
                    top: '50%',
                    left: '50%',
                  }}
                  animate={{
                    x: [0, Math.cos(i * 60 * Math.PI / 180) * 100],
                    y: [0, Math.sin(i * 60 * Math.PI / 180) * 100],
                    scale: [0, 1, 0],
                    opacity: [0, 0.8, 0]
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    delay: i * 0.5,
                    ease: "easeInOut"
                  }}
                />
              ))}
            </motion.div>
          </motion.div>
        </div>
      </header>

      {/* Enhanced Why We Built Profecta Section */}
      <section className="py-24 bg-background-light relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-primary opacity-5 z-0"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <motion.h2 
                className="text-4xl font-bold mb-8"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
              >
                Why We Built Profecta
              </motion.h2>
              
              <motion.div 
                className="text-xl mb-6 leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                viewport={{ once: true }}
              >
                <p className="mb-4">
                  "We saw a gap between <span className="text-accent-blue font-semibold">theory and action</span> in product management. PMs needed more than just courses, they needed a <span className="text-accent-blue font-semibold">system for continuous growth</span>."
                </p>
              </motion.div>
              
              <motion.p 
                className="text-secondary text-lg leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                viewport={{ once: true }}
              >
                By combining <span className="text-primary font-medium">advanced AI technology</span> with proven product management frameworks, we're bridging that gap. Our platform leverages automation and structured learning paths to help product managers develop the skills, confidence, and strategic insight needed in today's fast-paced product landscape.
              </motion.p>

              <motion.div
                className="mt-8 grid grid-cols-2 gap-6"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                viewport={{ once: true }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-accent-blue/10 flex items-center justify-center">
                    <Brain className="w-6 h-6 text-accent-blue" />
                  </div>
                  <div>
                    <div className="font-semibold">AI-Powered</div>
                    <div className="text-sm text-secondary">Learning & Guidance</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-accent-blue/10 flex items-center justify-center">
                    <Target className="w-6 h-6 text-accent-blue" />
                  </div>
                  <div>
                    <div className="font-semibold">Daily Practice</div>
                    <div className="text-sm text-secondary">Skill Building</div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
            
            <motion.div
              className="relative"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <div className="relative aspect-square rounded-3xl border-2 border-accent-blue/20 shadow-2xl overflow-hidden bg-gradient-to-br from-background to-background-light">
                {/* Abstract product thinking visualization */}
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
                    {/* Interconnected nodes representing product thinking */}
                    {[...Array(8)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute w-16 h-16 rounded-full bg-gradient-primary opacity-20 flex items-center justify-center"
                        style={{
                          left: '50%',
                          top: '50%',
                          transform: `translate(-50%, -50%) rotate(${i * 45}deg) translateY(-120px)`,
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
                        <div className="w-8 h-8 rounded-full bg-accent-blue"></div>
                      </motion.div>
                    ))}
                    
                    {/* Central brain/lightbulb hybrid */}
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
                        <Lightbulb className="w-12 h-12 text-background" />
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
      </section>

      {/* Enhanced Visual Timeline */}
      <section className="py-24 relative overflow-hidden">
        <div className="container mx-auto px-4">
          <motion.div
            className="max-w-4xl mx-auto text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold mb-6">Our Story</h2>
            <p className="text-xl text-secondary">The journey to reimagining product management education</p>
          </motion.div>

          <div className="max-w-5xl mx-auto">
            <div className="relative">
              {/* Timeline line */}
              <motion.div 
                className="absolute left-1/2 transform -translate-x-0.5 w-1 bg-gradient-primary rounded-full opacity-30"
                style={{ height: '100%' }}
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
                viewport={{ once: true }}
              />

              <div className="space-y-16">
                {timelineItems.map((item, index) => (
                  <motion.div
                    key={index}
                    className={`flex items-center gap-8 ${index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'}`}
                    initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, delay: index * 0.2 }}
                    viewport={{ once: true }}
                  >
                    {/* Content */}
                    <div className={`flex-1 ${index % 2 === 0 ? 'lg:text-right lg:pr-8' : 'lg:text-left lg:pl-8'}`}>
                      <motion.div
                        className="bg-background-light rounded-2xl p-8 border border-secondary/10 hover:border-accent-blue transition-all duration-300 group relative overflow-hidden"
                        whileHover={{ 
                          y: -10,
                          boxShadow: '0 20px 40px rgba(0, 163, 255, 0.15)'
                        }}
                      >
                        <div className={`absolute -top-32 ${index % 2 === 0 ? '-right-32' : '-left-32'} w-64 h-64 bg-gradient-to-br opacity-5 rounded-full blur-3xl transition-opacity group-hover:opacity-10`}
                          style={{ background: `linear-gradient(${item.color})` }}
                        />
                        
                        <div className="relative z-10">
                          <div className="flex items-center gap-3 mb-4">
                            <div className={`p-3 rounded-xl bg-gradient-to-br text-white`} 
                              style={{ background: `linear-gradient(${item.color})` }}>
                              {item.icon}
                            </div>
                            <span className="text-3xl font-bold bg-gradient-primary text-transparent bg-clip-text">{item.year}</span>
                          </div>
                          <h3 className="text-2xl font-bold mb-4">{item.title}</h3>
                          <p className="text-secondary text-lg leading-relaxed">{item.description}</p>
                        </div>
                      </motion.div>
                    </div>

                    {/* Timeline node */}
                    <motion.div 
                      className="relative z-10 flex-shrink-0"
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      transition={{ duration: 0.5, delay: 0.3 + index * 0.2 }}
                      viewport={{ once: true }}
                    >
                      <motion.div
                        className="w-20 h-20 rounded-full border-4 border-accent-blue bg-background flex items-center justify-center relative"
                        animate={{
                          boxShadow: [
                            '0 0 0px rgba(0, 163, 255, 0)',
                            '0 0 20px rgba(0, 163, 255, 0.3)',
                            '0 0 0px rgba(0, 163, 255, 0)'
                          ]
                        }}
                        transition={{
                          duration: 3,
                          repeat: Infinity,
                          delay: index * 1
                        }}
                      >
                        <span className="text-lg font-bold bg-gradient-primary text-transparent bg-clip-text">{item.year}</span>
                      </motion.div>
                    </motion.div>

                    {/* Spacer for odd items */}
                    {index % 2 !== 0 && <div className="flex-1"></div>}
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Team Section */}
      <section className="py-24 bg-background-light relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 right-20 w-96 h-96 bg-gradient-primary opacity-5 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-20 w-64 h-64 bg-gradient-primary opacity-5 rounded-full blur-2xl" />
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            className="max-w-4xl mx-auto text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold mb-6">Meet the Team</h2>
            <p className="text-xl text-secondary">
              We're a team of product leaders, builders, and educators creating better tools for modern PMs.
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {teamMembers.map((member, index) => (
              <motion.div
                key={index}
                className="group relative"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <motion.div
                  className="bg-background rounded-2xl p-8 border border-secondary/10 hover:border-accent-blue transition-all duration-500 relative overflow-hidden h-full cursor-pointer"
                  whileHover={{ 
                    y: -15,
                    boxShadow: '0 25px 50px rgba(0, 163, 255, 0.15)'
                  }}
                >
                  {/* Card flip effect on hover */}
                  <motion.div 
                    className="absolute inset-0 bg-gradient-primary opacity-0 group-hover:opacity-5 transition-opacity duration-500 rounded-2xl"
                  />
                  
                  <div className="relative z-10 text-center">
                    {/* Avatar */}
                    <motion.div 
                      className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-primary relative overflow-hidden"
                      whileHover={{ 
                        scale: 1.1,
                        boxShadow: '0 0 30px rgba(0, 163, 255, 0.4)'
                      }}
                    >
                      <motion.div 
                        className="absolute inset-0 bg-white opacity-20"
                        animate={{
                          rotate: [0, 360],
                        }}
                        transition={{
                          duration: 8,
                          repeat: Infinity,
                          ease: "linear"
                        }}
                      />
                      <div className="absolute inset-2 rounded-full bg-background flex items-center justify-center">
                        <Users className="w-8 h-8 text-accent-blue" />
                      </div>
                    </motion.div>
                    
                    {/* Content that transforms on hover */}
                    <motion.div
                      initial={{ opacity: 1 }}
                      className="group-hover:opacity-0 transition-opacity duration-300"
                    >
                      <h3 className="text-xl font-bold mb-2">{member.name}</h3>
                      <p className="text-accent-blue font-medium mb-3">{member.role}</p>
                      <p className="text-secondary">{member.bio}</p>
                    </motion.div>
                    
                    {/* Hover content */}
                    <motion.div
                      className="absolute inset-8 flex flex-col justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    >
                      <div className="text-center">
                        <Trophy className="w-8 h-8 text-accent-blue mx-auto mb-4" />
                        <p className="text-lg font-medium italic mb-4">"{member.quote}"</p>
                        <div className="flex justify-center">
                          <motion.button
                            className="bg-gradient-primary text-background px-4 py-2 rounded-full text-sm font-medium"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            Connect
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Enhanced CTA Section */}
      <section className="py-24 relative overflow-hidden">
        {/* Animated background */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-accent-blue/5 via-transparent to-accent-blue/5"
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
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            className="max-w-5xl mx-auto bg-background/60 backdrop-blur-xl rounded-3xl p-12 border-2 border-accent-blue/20 shadow-2xl relative overflow-hidden"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            {/* Animated gradient bars */}
            <motion.div 
              className="absolute top-0 inset-x-0 h-1 bg-gradient-primary"
              animate={{
                scaleX: [0, 1, 0],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            <motion.div 
              className="absolute bottom-0 inset-x-0 h-1 bg-gradient-primary"
              animate={{
                scaleX: [1, 0, 1],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            
            {/* Background effects */}
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-gradient-primary opacity-10 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-gradient-primary opacity-10 rounded-full blur-3xl" />
            
            <div className="relative z-10 text-center">
              <motion.h2 
                className="text-4xl md:text-5xl font-bold mb-6"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
              >
                <span className="bg-gradient-primary text-transparent bg-clip-text">
                  We're building the future of product intelligence.
                </span>
              </motion.h2>
              
              <motion.p 
                className="text-xl text-secondary mb-12 max-w-3xl mx-auto leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                viewport={{ once: true }}
              >
                Talk to Maven, explore the roadmap, or start your first challenge today.
              </motion.p>
              
              <motion.div 
                className="flex flex-col md:flex-row gap-6 justify-center mb-8"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                viewport={{ once: true }}
              >
                <motion.button
                  className="bg-gradient-primary text-background px-8 py-4 rounded-full font-medium hover:opacity-90 transition-all duration-300 hover:shadow-glow flex items-center justify-center gap-2 group relative overflow-hidden"
                  whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(0, 163, 255, 0.3)' }}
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
                  <Rocket className="w-5 h-5" />
                  Launch Your First Challenge
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </motion.button>
                
                <motion.button
                  className="border-2 border-secondary/30 hover:border-accent-blue text-primary px-8 py-4 rounded-full font-medium hover:bg-background/50 transition-all duration-300 flex items-center justify-center gap-2 group relative overflow-hidden"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/maven')}
                >
                  <motion.span
                    className="absolute inset-0 bg-accent-blue opacity-0"
                    initial={{ x: "-100%" }}
                    whileHover={{
                      x: "100%",
                      opacity: 0.05,
                      transition: { duration: 1 }
                    }}
                  />
                  <Brain className="w-5 h-5" />
                  Talk to Maven
                  <ArrowUpRight className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </motion.button>
              </motion.div>

              <motion.div
                className="flex justify-center items-center gap-2 text-accent-blue"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                viewport={{ once: true }}
              >
                <CheckCircle className="w-4 h-4" />
                <p className="text-sm">Start your product mastery journey today</p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

export default About;