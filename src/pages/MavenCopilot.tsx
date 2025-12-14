import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  ArrowRight, 
  ArrowUpRight, 
  Brain, 
  Bot, 
  MessageSquare, 
  Sparkles, 
  PieChart, 
  Compass, 
  Lightbulb, 
  BookOpen, 
  CheckCircle, 
  Star,
  Send,
  RotateCcw,
  Crown
} from 'lucide-react';
import Navigation from '../components/Navigation';
import { useSupabase } from '../components/SupabaseProvider';
import SubscriptionGate from '../components/SubscriptionGate';

function MavenCopilot() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, canPerformAction, usageLimits } = useSupabase();
  const [chatExpanded, setChatExpanded] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { role: 'bot', content: 'Hi there! I\'m Maven, your AI product thinking partner. How can I help you today?' }
  ]);
  const [showSubscriptionGate, setShowSubscriptionGate] = useState(false);

  const sendMessage = () => {
    if (messageInput.trim() === '') return;
    
    // Check if user can ask AI questions
    if (user) {
      const usageCheck = canPerformAction('ai_question');
      if (!usageCheck.canPerform) {
        setShowSubscriptionGate(true);
        return;
      }
    }
    
    // Add user message
    setChatMessages([...chatMessages, { role: 'user', content: messageInput }]);
    
    // Clear input
    setMessageInput('');
    
    // Simulate bot response
    setTimeout(() => {
      const botResponses = [
        "I recommend using the RICE framework to prioritize these features. It will help you balance impact against effort in a structured way.",
        "For your user research, consider running a jobs-to-be-done interview to understand the deeper motivations behind your customers' actions.",
        "When presenting to stakeholders, start with the business impact first, then walk through your solution approach. This creates alignment before diving into details."
      ];
      
      const randomResponse = botResponses[Math.floor(Math.random() * botResponses.length)];
      setChatMessages(prev => [...prev, { role: 'bot', content: randomResponse }]);
    }, 1000);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-background text-primary">
      {/* Gradient Background Effect */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-primary opacity-5 rounded-full blur-[120px]" />
        <div className="absolute -bottom-20 -left-20 w-[600px] h-[600px] bg-gradient-primary opacity-5 rounded-full blur-[100px]" />
      </div>

      <Navigation currentPath={location.pathname} />

      {/* Hero Section */}
      <header className="container mx-auto px-4 pt-36 pb-20 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-6xl mx-auto items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              className="mb-4 inline-flex items-center gap-2 bg-accent-blue/10 text-accent-blue px-4 py-2 rounded-full"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">AI-Powered Product Mentor</span>
            </motion.div>
            
            <motion.h1 
              className="text-5xl md:text-6xl font-bold mb-6 leading-tight bg-gradient-primary text-transparent bg-clip-text"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              Meet Maven,<br />Your Product Thinking Partner
            </motion.h1>
            
            <motion.p 
              className="text-xl text-secondary mb-8 max-w-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              From brainstorming features to crafting roadmaps, Maven helps you think more strategically and make better product decisions.
            </motion.p>
            
            <motion.div 
              className="flex flex-col sm:flex-row gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <motion.button 
                className="bg-gradient-primary text-background px-8 py-4 rounded-full font-medium hover:opacity-90 transition-all duration-300 hover:shadow-glow flex items-center justify-center gap-2 group relative overflow-hidden"
                whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(0, 163, 255, 0.4)' }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/strategize')}
              >
                <motion.span
                  className="absolute inset-0 bg-white opacity-0"
                  initial={{ scale: 0 }}
                  whileHover={{
                    scale: 1.5,
                    opacity: 0.1,
                    transition: { duration: 0.5 }
                  }}
                />
                Ask Maven <MessageSquare className="w-5 h-5 group-hover:scale-110 transition-transform" />
              </motion.button>
              
              <motion.button 
                className="border-2 border-secondary/30 hover:border-accent-blue text-primary px-8 py-4 rounded-full font-medium hover:bg-background-light transition-all duration-300 flex items-center justify-center gap-2 group relative overflow-hidden"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/how-it-works')}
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
                How It Works <ArrowUpRight className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </motion.button>
            </motion.div>
          </motion.div>
          
          <motion.div
            className="relative overflow-hidden rounded-2xl border-2 border-accent-blue/20 shadow-2xl bg-background-light"
            initial={{ opacity: 0, scale: 0.95, x: 30 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-primary"></div>
            <div className="p-2 bg-background-light border-b border-secondary/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-secondary/40"></div>
                <div className="w-3 h-3 rounded-full bg-secondary/40"></div>
                <div className="w-3 h-3 rounded-full bg-secondary/40"></div>
              </div>
              <div className="text-xs text-secondary font-medium">Maven Copilot</div>
              <div className="w-8"></div>
            </div>
            <div className="p-6 h-[360px] space-y-4 overflow-hidden">
              <div className="flex items-start gap-3">
                <div className="bg-gradient-primary rounded-full p-2 mt-1"></div>
                <div className="bg-background/40 rounded-lg p-4 max-w-[80%]">
                  <p className="text-primary">How should I prioritize features for our next release?</p>
                </div>
              </div>
              
              <motion.div 
                className="flex items-start gap-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 }}
              >
                <div className="bg-accent-blue/10 rounded-full p-2 mt-1">
                  <img 
                    src="/Profecta_Logo Icon - White copy copy.png" 
                    alt="Profecta Maven Logo" 
                    className="w-5 h-5 object-contain opacity-80"
                  />
                </div>
                <div className="bg-background/60 rounded-lg p-4 max-w-[80%]">
                  <p className="text-primary">I recommend using the RICE framework to prioritize your features:</p>
                  <ul className="list-disc list-inside mt-2 space-y-1 text-secondary">
                    <li><span className="text-accent-blue font-medium">Reach:</span> How many users will this impact?</li>
                    <li><span className="text-accent-blue font-medium">Impact:</span> How much will it affect those users?</li>
                    <li><span className="text-accent-blue font-medium">Confidence:</span> How sure are you about the estimates?</li>
                    <li><span className="text-accent-blue font-medium">Effort:</span> How much work will this require?</li>
                  </ul>
                  <p className="mt-2 text-secondary">Would you like me to walk you through calculating a RICE score for your specific features?</p>
                </div>
              </motion.div>
              
              <motion.div 
                className="flex items-start gap-3 justify-end"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.9 }}
              >
                <div className="bg-background/60 rounded-lg p-4 max-w-[80%]">
                  <p className="text-primary">Yes, I have 3 features I'm considering for our next sprint.</p>
                </div>
                <div className="bg-accent-blue/10 rounded-full p-2 mt-1">
                  <div className="w-5 h-5 rounded-full bg-gradient-primary"></div>
                </div>
              </motion.div>
              
              <motion.div 
                className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-background-light to-transparent pointer-events-none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 1.2 }}
              />
            </div>
          </motion.div>
        </div>
      </header>

      {/* Capabilities Section */}
      <section className="py-20 bg-background-light relative z-10">
        <div className="absolute inset-0 bg-gradient-primary opacity-5 z-0"></div>
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            className="text-center max-w-3xl mx-auto mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl font-bold mb-6">Maven's Capabilities</h2>
            <p className="text-xl text-secondary">More than just an AI chatbot, Maven is built specifically for product thinkers.</p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              {
                icon: <Brain className="w-8 h-8" />,
                title: "Strategic Thinking",
                description: "Refine your product strategy with frameworks like Jobs-to-be-Done, RICE prioritization, and Value Proposition Canvas.",
                color: "from-accent-blue to-[#00FFB2]"
              },
              {
                icon: <PieChart className="w-8 h-8" />,
                title: "Data Analysis",
                description: "Interpret user metrics, identify patterns, and get recommendations on what insights to focus on.",
                color: "from-[#FF6B6B] to-[#FF9F69]"
              },
              {
                icon: <MessageSquare className="w-8 h-8" />,
                title: "Stakeholder Communication",
                description: "Craft persuasive narratives for executives, engineers, and customers with tailored messaging.",
                color: "from-[#7B61FF] to-[#AA9CFF]"
              },
              {
                icon: <Compass className="w-8 h-8" />,
                title: "Roadmap Planning",
                description: "Balance short-term gains with long-term vision to create compelling product roadmaps.",
                color: "from-[#00C3FF] to-[#00E0FF]"
              },
              {
                icon: <Lightbulb className="w-8 h-8" />,
                title: "Problem Solving",
                description: "Work through complex product challenges with structured thinking approaches.",
                color: "from-[#FFD166] to-[#FFF3BF]"
              },
              {
                icon: <BookOpen className="w-8 h-8" />,
                title: "PM Knowledge Base",
                description: "Access best practices, templates, and resources from top product leaders.",
                color: "from-[#2CB67D] to-[#7EE7B8]"
              }
            ].map((capability, index) => (
              <motion.div
                key={index}
                className="bg-background border-2 border-secondary/10 rounded-xl p-8 hover:border-accent-blue transition-all duration-300 group relative overflow-hidden"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ 
                  y: -10,
                  boxShadow: '0 10px 40px rgba(0, 163, 255, 0.15)'
                }}
              >
                <div className="absolute -top-32 -right-32 w-64 h-64 bg-gradient-to-br opacity-5 rounded-full blur-3xl transition-opacity group-hover:opacity-10"
                  style={{ background: `linear-gradient(${capability.color})` }}
                />
                
                <div className="relative z-10">
                  <div className="w-16 h-16 rounded-2xl p-4 mb-6 bg-gradient-to-br transition-transform group-hover:scale-110" 
                    style={{ background: `linear-gradient(${capability.color})` }}>
                    {capability.icon}
                  </div>
                  <h3 className="text-2xl font-bold mb-4">{capability.title}</h3>
                  <p className="text-secondary text-lg">{capability.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 relative z-10">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center max-w-3xl mx-auto mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl font-bold mb-6">How Maven Works</h2>
            <p className="text-xl text-secondary">Maven evolves with you, learning from your challenges and adapting to your specific product context.</p>
          </motion.div>
          
          <div className="max-w-5xl mx-auto">
            {[
              {
                number: "01",
                title: "Share Your Context",
                description: "Brief Maven on your product, users, and business context to get more relevant insights.",
                icon: <Brain className="w-8 h-8" />
              },
              {
                number: "02",
                title: "Ask Product Questions",
                description: "From strategy to execution, Maven helps you think through any product challenge.",
                icon: <MessageSquare className="w-8 h-8" />
              },
              {
                number: "03",
                title: "Get Structured Guidance",
                description: "Receive frameworks, examples, and actionable next steps - not just generic advice.",
                icon: <Compass className="w-8 h-8" />
              },
              {
                number: "04",
                title: "Refine & Implement",
                description: "Iterate on Maven's suggestions and implement them in your product workflow.",
                icon: <RotateCcw className="w-8 h-8" />
              }
            ].map((step, index) => (
              <motion.div
                key={index}
                className="grid grid-cols-1 md:grid-cols-[100px_1fr] gap-6 mb-16 items-start"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
              >
                <div className="flex flex-col items-center">
                  <div className="w-20 h-20 rounded-full border-2 border-accent-blue flex items-center justify-center mb-4 relative group">
                    <span className="text-2xl font-bold bg-gradient-primary text-transparent bg-clip-text">{step.number}</span>
                    <motion.div 
                      className="absolute inset-0 border-2 border-accent-blue rounded-full"
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.5 + index * 0.2, duration: 0.5 }}
                    />
                  </div>
                  {index < 3 && <div className="w-0.5 h-16 bg-secondary/20"></div>}
                </div>
                
                <div className="bg-background rounded-xl p-8 border border-secondary/10 hover:border-accent-blue transition-all duration-300 group">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="p-3 rounded-lg bg-gradient-primary opacity-90 group-hover:opacity-100 transition-opacity">
                      {step.icon}
                    </div>
                    <h3 className="text-2xl font-bold">{step.title}</h3>
                  </div>
                  <p className="text-lg text-secondary">{step.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-20 bg-background-light relative z-10">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center max-w-3xl mx-auto mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl font-bold mb-6">Maven in Action</h2>
            <p className="text-xl text-secondary">See how product teams use Maven to solve real challenges.</p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {[
              {
                category: "STRATEGY",
                title: "Defining Product Vision",
                question: "How do I craft a compelling product vision that aligns stakeholders?",
                answer: "Maven helped me create a vision statement that balances aspiration with practicality, plus frameworks for socializing it with leadership."
              },
              {
                category: "PRIORITIZATION",
                title: "Feature Prioritization",
                question: "Which features should we prioritize for our next quarterly roadmap?",
                answer: "Maven guided me through RICE scoring our backlog and identified potential blind spots in our evaluation criteria."
              },
              {
                category: "RESEARCH",
                title: "User Research Planning",
                question: "How should we structure our user interviews to validate our MVP?",
                answer: "Maven helped me design an interview protocol that focuses on behaviors rather than opinions, avoiding leading questions."
              },
              {
                category: "COMMUNICATION",
                title: "Stakeholder Alignment",
                question: "How can I build consensus between engineering and marketing on product direction?",
                answer: "Maven suggested framing techniques and visualizations that helped bridge the gap between technical and business perspectives."
              }
            ].map((useCase, index) => (
              <motion.div
                key={index}
                className="bg-background rounded-xl overflow-hidden border border-secondary/10 hover:border-accent-blue transition-all duration-300 group"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ 
                  y: -10,
                  boxShadow: '0 10px 40px rgba(0, 163, 255, 0.15)'
                }}
              >
                <div className="p-1 bg-gradient-primary" />
                <div className="p-8">
                  <span className="text-xs font-bold tracking-wider text-secondary mb-3 block">{useCase.category}</span>
                  <h3 className="text-2xl font-bold mb-6">{useCase.title}</h3>
                  
                  <div className="mb-6 flex items-start gap-3">
                    <div className="bg-accent-blue/10 rounded-full p-2 mt-1 shrink-0">
                      <div className="w-4 h-4 rounded-full bg-gradient-primary"></div>
                    </div>
                    <p className="text-primary italic">{useCase.question}</p>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="bg-accent-blue/10 rounded-full p-2 mt-1 shrink-0 relative">
                      <img 
                        src="/Profecta_Logo Icon - White copy copy.png" 
                        alt="Profecta AI Assistant" 
                        className="w-4 h-4 object-contain opacity-80"
                      />
                    </div>
                    <p className="text-secondary">{useCase.answer}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          
          <motion.div
            className="mt-16 text-center"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <button 
              className="bg-background border-2 border-secondary/20 hover:border-accent-blue text-primary px-8 py-4 rounded-full font-medium transition-all duration-300 inline-flex items-center gap-2 group relative overflow-hidden"
              onClick={() => navigate('/strategize')}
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
              Try Maven Now <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>

          {/* Usage Info for Authenticated Users */}
          {user && usageLimits?.ai_questions && (
            <motion.div
              className="mt-8 text-center text-sm text-secondary"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <p>
                You have <span className="text-accent-blue font-medium">
                  {usageLimits.ai_questions.remaining || 'unlimited'}
                </span> AI questions remaining this month
              </p>
            </motion.div>
          )}
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 relative z-10">
        <div className="container mx-auto px-4">
          <motion.h2 
            className="text-4xl font-bold text-center mb-16"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            What Product Leaders Say
          </motion.h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              {
                quote: "Maven helped me think through a complex pricing strategy in half the time it would have taken otherwise. The structured approach made all the difference.",
                author: "Senior PM, Enterprise SaaS"
              },
              {
                quote: "I use Maven daily as a sounding board for ideas. Having an AI that understands product thinking fundamentals has been game-changing for my decision quality.",
                author: "Product Lead, Fintech"
              },
              {
                quote: "As a new PM, Maven fills knowledge gaps and builds my confidence. It's like having a mentor available 24/7 to guide me through challenging scenarios.",
                author: "Associate PM, B2C App"
              }
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                className="p-8 rounded-2xl bg-background border-2 border-secondary/10 hover:border-accent-blue transition-all duration-300 relative overflow-hidden group h-full"
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                viewport={{ once: true }}
                whileHover={{ 
                  y: -10,
                  boxShadow: '0 10px 40px rgba(0, 163, 255, 0.15)'
                }}
              >
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-gradient-primary opacity-5 rounded-full blur-3xl group-hover:opacity-10 transition-opacity" />
                
                <Star className="w-8 h-8 text-accent-blue mb-6" />
                <p className="text-xl mb-6 relative z-10">"{testimonial.quote}"</p>
                <div className="flex items-center gap-4 mt-auto">
                  <div className="w-12 h-12 rounded-full bg-gradient-primary opacity-20" />
                  <p className="font-medium">— {testimonial.author}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-background-light relative z-10">
        <div className="container mx-auto px-4">
          <motion.div
            className="max-w-4xl mx-auto bg-background rounded-3xl p-12 border-2 border-accent-blue/20 shadow-2xl relative overflow-hidden"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-gradient-primary opacity-10 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-gradient-primary opacity-10 rounded-full blur-3xl" />
            
            <div className="relative z-10">
              <motion.h2 
                className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-primary text-transparent bg-clip-text"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
              >
                Ready to Think Better,<br />Build Better?
              </motion.h2>
              
              <motion.p 
                className="text-xl text-secondary mb-12 max-w-2xl"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                viewport={{ once: true }}
              >
                Join thousands of product managers using Maven to sharpen their thinking and build better products.
              </motion.p>
              
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <motion.button 
                  className="bg-gradient-primary text-background px-8 py-4 rounded-xl font-medium hover:opacity-90 transition-all duration-300 hover:shadow-glow flex items-center justify-center gap-2 group relative overflow-hidden"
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
                  Start Free Trial <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </motion.button>
                
                <motion.button 
                  className="border-2 border-secondary/30 hover:border-accent-blue text-primary px-8 py-4 rounded-xl font-medium hover:bg-background/50 transition-all duration-300 flex items-center justify-center gap-2 group relative overflow-hidden"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/strategize')}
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
                  Demo Maven Now <Bot className="w-5 h-5 group-hover:scale-110 transition-transform" />
                </motion.button>
              </div>
              
              <motion.div
                className="mt-8 flex justify-center items-center gap-2 text-accent-blue"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                viewport={{ once: true }}
              >
                <CheckCircle className="w-4 h-4" />
                <p className="text-sm">No credit card required</p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Demo Chat Widget */}
      <motion.div
        className={`fixed bottom-6 right-6 z-50 ${chatExpanded ? 'w-[380px] h-[520px]' : 'w-[60px] h-[60px]'} bg-background rounded-2xl shadow-2xl overflow-hidden border-2 border-accent-blue/30`}
        initial={{ y: 100, opacity: 0 }}
        animate={{ 
          y: 0, 
          opacity: 1,
          width: chatExpanded ? 380 : 60,
          height: chatExpanded ? 520 : 60,
        }}
        transition={{ duration: 0.3 }}
      >
        {!chatExpanded ? (
          <button 
            className="w-full h-full bg-gradient-primary rounded-xl flex items-center justify-center hover:opacity-90 transition-opacity"
            onClick={() => navigate('/strategize')}
          >
            <img 
              src="/Profecta_Logo Icon - White copy copy.png" 
              alt="Profecta Maven Logo" 
              className="w-8 h-8 object-contain"
            />
          </button>
        ) : (
          <>
            <div className="p-4 bg-gradient-primary flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img 
                  src="/Profecta_Logo Icon - White copy copy.png" 
                  alt="Profecta Maven Logo" 
                  className="w-6 h-6 object-contain"
                />
                <h3 className="font-medium text-background">Maven Copilot</h3>
              </div>
              <button 
                className="w-8 h-8 rounded-full bg-background/20 flex items-center justify-center hover:bg-background/30 transition-colors"
                onClick={() => setChatExpanded(false)}
              >
                <div className="w-4 h-4 text-background">✕</div>
              </button>
            </div>
            
            <div className="h-[calc(100%-132px)] overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {chatMessages.map((message, index) => (
                <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                  {message.role === 'bot' && (
                    <div className="bg-accent-blue/10 rounded-full p-2 mt-1 shrink-0">
                      <img 
                        src="/Profecta_Logo Icon - White copy copy.png" 
                        alt="Profecta AI Assistant" 
                        className="w-4 h-4 object-contain opacity-80"
                      />
                    </div>
                  )}
                  
                  <div className={`${message.role === 'bot' ? 'bg-background/60' : 'bg-accent-blue/10'} rounded-lg p-3 max-w-[80%]`}>
                    <p className="text-sm">{message.content}</p>
                  </div>
                  
                  {message.role === 'user' && (
                    <div className="bg-accent-blue/10 rounded-full p-2 mt-1 shrink-0">
                      <div className="w-4 h-4 rounded-full bg-gradient-primary"></div>
                    </div>
                  )}
                </div>
              ))}
            </div>
            
            <div className="absolute bottom-0 w-full p-4 border-t border-secondary/10 bg-background">
              <div className="relative">
                <textarea
                  placeholder="Ask Maven anything..."
                  className="w-full px-4 py-3 pr-12 bg-background-light border border-secondary/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-blue resize-none h-[60px]"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
                <button 
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-gradient-primary text-background disabled:opacity-50"
                  onClick={sendMessage}
                  disabled={messageInput.trim() === ''}
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </motion.div>

      {/* Subscription Gate Modal */}
      <AnimatePresence>
        {showSubscriptionGate && (
          <SubscriptionGate
            title="Upgrade to Ask More Questions"
            description="You've reached your monthly AI question limit. Upgrade your plan to continue getting personalized product guidance from Maven."
            feature="ai_questions"
            currentPlan={user?.plan || 'free'}
            usageInfo={usageLimits?.ai_questions}
            onClose={() => setShowSubscriptionGate(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default MavenCopilot;