import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, Check, Star, Plus, Minus, ArrowUpRight, HelpCircle, Info, CheckCircle, Shield, Zap, Users, Bot, Lock, Building } from 'lucide-react';
import Navigation from '../components/Navigation';

function PricingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annual'>('annual');
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [openFeature, setOpenFeature] = useState<string | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const toggleFeature = (feature: string) => {
    setOpenFeature(openFeature === feature ? null : feature);
  };

  const plans = [
    {
      name: "Free",
      price: billingPeriod === 'monthly' ? "0" : "0",
      period: billingPeriod === 'monthly' ? "month" : "month",
      icon: <Lock className="w-6 h-6" />,
      features: [
        "1 Skill Sprint/month (read-only)",
        "1 Daily PM Challenge/week",
        "1 AI Product Question/month",
        "Limited Framework Library Access"
      ],
      cta: "Start Free",
      ctaLink: "/signup"
    },
    {
      name: "Pro",
      price: billingPeriod === 'monthly' ? "59" : "49",
      period: billingPeriod === 'monthly' ? "month" : "month",
      icon: <Zap className="w-6 h-6" />,
      popular: true,
      features: [
        "Full Weekly Skill Sprints",
        "Daily Challenges (Mon–Fri)",
        "200 AI Product Questions/month",
        "Full Framework Library",
        "Personal Retrospective Summaries",
        "Priority Support"
      ],
      cta: "Start My Journey",
      ctaLink: "/signup"
    },
    {
      name: "Team",
      price: billingPeriod === 'monthly' ? "249" : "199",
      period: billingPeriod === 'monthly' ? "month" : "month",
      icon: <Users className="w-6 h-6" />,
      subtitle: "up to 10 users",
      features: [
        "Everything in Pro Plan",
        "Shared Sprint Tracking + Team Dashboard",
        "Unlimited AI Questions",
        "Manager Permissions",
        "Team Retrospective Insights",
        "Dedicated Onboarding Support"
      ],
      cta: "Talk to Sales",
      ctaLink: "/contact"
    }
  ];

  const features = [
    {
      category: "Core Features",
      items: [
        { name: "Skill Sprints", free: "1/mo (read-only)", pro: "Weekly (Full)", team: "Weekly (Shared)" },
        { name: "Daily PM Challenges", free: "1/week", pro: "5/week", team: "5/week (Team)" },
        { name: "AI Questions", free: "1/month", pro: "200/month", team: "Unlimited" }
      ]
    },
    {
      category: "Learning Tools",
      items: [
        { name: "Framework Library", free: "Limited", pro: "Full Access", team: "Full + Templates" },
        { name: "Retrospectives", free: "—", pro: "Personal", team: "Team-level" },
        { name: "Progress Analytics", free: "Basic", pro: "Advanced", team: "Team + Individual" }
      ]
    },
    {
      category: "Team Features",
      items: [
        { name: "Team Dashboard", free: "—", pro: "—", team: "✓" },
        { name: "Manager Tools", free: "—", pro: "—", team: "✓" },
        { name: "Shared Resources", free: "—", pro: "—", team: "✓" }
      ]
    }
  ];

  const faqs = [
    {
      question: "Can I switch plans anytime?",
      answer: "Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately, and we'll prorate any billing differences."
    },
    {
      question: "What happens to my data if I cancel?",
      answer: "Your data remains accessible for 30 days after cancellation. You can export your progress reports and retrospectives during this period."
    },
    {
      question: "Do you offer refunds?",
      answer: "We offer a 30-day money-back guarantee for all paid plans. If you're not satisfied, contact us for a full refund."
    },
    {
      question: "How does the AI questioning work?",
      answer: "Our AI analyzes your responses and generates follow-up questions to deepen your product thinking. It's like having a senior PM mentor available 24/7."
    },
    {
      question: "Can I try Pro features before upgrading?",
      answer: "Yes! We offer a 14-day free trial of Pro features for all new users. No credit card required to start."
    }
  ];

  return (
    <div className="min-h-screen bg-background text-primary">
      <Navigation />
      
      {/* Hero Section */}
      <section className="pt-32 pb-16 relative z-10">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 right-20 w-96 h-96 bg-gradient-primary opacity-10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-20 w-64 h-64 bg-gradient-primary opacity-10 rounded-full blur-2xl" />
        </div>
        
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-primary text-transparent bg-clip-text">
              Choose Your Growth Path
            </h1>
            <p className="text-xl md:text-2xl text-secondary mb-12 max-w-3xl mx-auto">
              From individual skill-building to team transformation. Start free, scale as you grow.
            </p>
            
            {/* Billing Toggle */}
            <motion.div 
              className="flex items-center justify-center gap-4 mb-16"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <span className={`font-medium ${billingPeriod === 'monthly' ? 'text-primary' : 'text-secondary'}`}>
                Monthly
              </span>
              <motion.button
                className="relative w-16 h-8 bg-background-light rounded-full p-1 border-2 border-secondary/20"
                onClick={() => setBillingPeriod(billingPeriod === 'monthly' ? 'annual' : 'monthly')}
                whileTap={{ scale: 0.95 }}
              >
                <motion.div
                  className="w-6 h-6 bg-gradient-primary rounded-full shadow-lg"
                  animate={{ x: billingPeriod === 'annual' ? 24 : 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              </motion.button>
              <span className={`font-medium ${billingPeriod === 'annual' ? 'text-primary' : 'text-secondary'}`}>
                Annual
              </span>
              {billingPeriod === 'annual' && (
                <motion.span 
                  className="bg-gradient-primary text-background px-3 py-1 rounded-full text-sm font-bold"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  Save 20%
                </motion.span>
              )}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="pb-24 relative z-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.name}
                className={`relative p-8 rounded-3xl border-2 ${
                  plan.popular 
                    ? 'border-accent-blue bg-gradient-to-br from-background to-background-light shadow-2xl' 
                    : 'border-secondary/20 bg-background hover:border-accent-blue/50'
                } transition-all duration-300 hover:shadow-xl`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ 
                  y: -10,
                  boxShadow: plan.popular 
                    ? '0 20px 60px rgba(0, 163, 255, 0.3)' 
                    : '0 20px 40px rgba(0, 163, 255, 0.1)'
                }}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-primary text-background px-6 py-2 rounded-full text-sm font-bold shadow-glow">
                    Most Popular
                  </div>
                )}
                
                {/* Plan header with icon */}
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h3 className="text-2xl font-bold mb-1">{plan.name}</h3>
                    {plan.subtitle && (
                      <p className="text-sm text-secondary">{plan.subtitle}</p>
                    )}
                  </div>
                  <div className={`p-3 rounded-xl ${plan.popular ? 'bg-gradient-primary' : 'bg-accent-blue/10'}`}>
                    {plan.icon}
                  </div>
                </div>
                
                {/* Price */}
                <div className="mb-8">
                  <div className="flex items-end gap-1">
                    <span className="text-5xl font-bold">${plan.price}</span>
                    <span className="text-secondary mb-1">/{plan.period}</span>
                  </div>
                  {billingPeriod === 'annual' && plan.name !== "Free" && (
                    <p className="text-sm text-accent-blue mt-1">
                      {plan.name === "Pro" ? "Save $120/year" : "Save $600/year"}
                    </p>
                  )}
                </div>
                
                {/* Features list */}
                <ul className="space-y-5 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start gap-3">
                      <div className={`mt-0.5 ${plan.popular ? 'text-accent-blue' : 'text-secondary'}`}>
                        <CheckCircle className="w-5 h-5" />
                      </div>
                      <span className="text-secondary">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                {/* Progress bar for visual appeal */}
                <div className="w-full h-1 bg-background-light rounded-full overflow-hidden mb-8">
                  <motion.div 
                    className="h-full bg-gradient-primary"
                    initial={{ width: 0 }}
                    whileInView={{ width: plan.name === "Free" ? '30%' : plan.name === "Pro" ? '70%' : '100%' }}
                    transition={{ duration: 1.5, delay: 0.2 + index * 0.1 }}
                    viewport={{ once: true }}
                  />
                </div>
                
                {/* CTA Button */}
                <motion.button 
                  className={`w-full py-4 px-6 rounded-xl font-medium flex items-center justify-center gap-2 group ${
                    plan.popular
                      ? 'bg-gradient-primary text-background hover:opacity-90 shadow-lg'
                      : 'border-2 border-secondary/20 hover:border-accent-blue'
                  } transition-all duration-300`}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate(plan.ctaLink)}
                >
                  {plan.cta}
                  {plan.name === "Team" ? (
                    <ArrowUpRight className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  ) : (
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  )}
                </motion.button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Enterprise CTA Section */}
      <section className="py-16 relative z-10">
        <div className="container mx-auto px-4">
          <motion.div
            className="max-w-5xl mx-auto bg-gradient-to-br from-background/80 to-background-light/60 backdrop-blur-xl rounded-3xl p-12 border-2 border-accent-blue/30 shadow-2xl relative overflow-hidden"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            {/* Background effects */}
            <div className="absolute -top-32 -right-32 w-96 h-96 bg-gradient-primary opacity-10 rounded-full blur-3xl" />
            <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-gradient-primary opacity-10 rounded-full blur-3xl" />
            
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[auto_1fr_auto] gap-8 items-center">
              {/* Icon */}
              <motion.div
                className="flex justify-center lg:justify-start"
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                viewport={{ once: true }}
              >
                <div className="w-24 h-24 rounded-2xl bg-gradient-primary/20 border border-accent-blue/30 flex items-center justify-center">
                  <Building className="w-12 h-12 text-accent-blue" />
                </div>
              </motion.div>
              
              {/* Content */}
              <motion.div
                className="text-center lg:text-left"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                viewport={{ once: true }}
              >
                <h3 className="text-3xl font-bold mb-4">Need a solution for a larger team or advanced use case?</h3>
                <p className="text-xl text-secondary leading-relaxed">
                  Our enterprise offering includes custom pricing, usage-based models, advanced integrations, SLAs, and dedicated support. Tell us more about your team, and we'll tailor a plan that fits.
                </p>
              </motion.div>
              
              {/* CTA Button */}
              <motion.div
                className="flex justify-center lg:justify-end"
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                viewport={{ once: true }}
              >
                <motion.button
                  className="bg-gradient-primary text-background px-8 py-4 rounded-xl font-bold text-lg hover:opacity-90 transition-all duration-300 hover:shadow-glow flex items-center gap-3 group whitespace-nowrap"
                  whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(0, 163, 255, 0.4)' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/enterprise-form')}
                >
                  <span>Request Enterprise Pricing</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </motion.button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Feature Comparison */}
      <section className="py-24 relative z-10">
        <div className="container mx-auto px-4">
          <motion.h2 
            className="text-4xl font-bold text-center mb-8 bg-gradient-primary text-transparent bg-clip-text"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Compare Features
          </motion.h2>
          
          <motion.p
            className="text-xl text-secondary text-center mb-16 max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            Detailed breakdown of what's included in each plan
          </motion.p>
          
          <div className="max-w-6xl mx-auto overflow-x-auto custom-scrollbar">
            <motion.div 
              className="min-w-max rounded-2xl border-2 border-secondary/10 shadow-xl overflow-hidden bg-background"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <table className="w-full">
                <thead className="bg-background-light backdrop-blur-sm border-b-2 border-secondary/10">
                  <tr>
                    <th className="text-left py-6 px-8 font-semibold text-lg">Feature</th>
                    <th className="text-left py-6 px-8 font-semibold text-lg">
                      <div className="flex items-center gap-2">
                        <Lock className="w-5 h-5 text-secondary" />
                        <span>Free</span>
                      </div>
                    </th>
                    <th className="text-left py-6 px-8 font-semibold text-lg">
                      <div className="flex items-center gap-2">
                        <Zap className="w-5 h-5 text-accent-blue" />
                        <span className="bg-gradient-primary text-transparent bg-clip-text">Pro</span>
                      </div>
                    </th>
                    <th className="text-left py-6 px-8 font-semibold text-lg">
                      <div className="flex items-center gap-2">
                        <Users className="w-5 h-5 text-accent-blue" />
                        <span>Team</span>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {features.map((category, categoryIndex) => (
                    <React.Fragment key={categoryIndex}>
                      <tr className="bg-background/80">
                        <td colSpan={4} className="py-6 px-8 font-bold text-xl border-t border-b border-secondary/10 bg-gradient-primary bg-clip-text text-transparent">
                          {category.category}
                        </td>
                      </tr>
                      {category.items.map((item, itemIndex) => (
                        <tr 
                          key={itemIndex} 
                          className="border-t border-secondary/10 hover:bg-background-light/30 transition-colors"
                        >
                          <td className="py-5 px-8 flex items-center gap-2 min-w-[200px]">
                            <span className="font-medium">{item.name}</span>
                            <motion.div
                              whileHover={{ scale: 1.2 }}
                              className="cursor-help"
                              onClick={() => toggleFeature(item.name)}
                            >
                              <HelpCircle 
                                className="w-4 h-4 text-secondary cursor-help hover:text-accent-blue transition-colors"
                              />
                            </motion.div>
                          </td>
                          <td className="py-5 px-8 text-secondary">{item.free}</td>
                          <td className="py-5 px-8 font-medium">
                            <span className={item.pro !== "—" ? "text-accent-blue" : "text-secondary"}>{item.pro}</span>
                          </td>
                          <td className="py-5 px-8 font-medium">
                            <span className={item.team !== "—" ? "text-accent-blue" : "text-secondary"}>{item.team}</span>
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-background-light relative z-10">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 right-20 w-96 h-96 bg-gradient-primary opacity-5 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-20 w-64 h-64 bg-gradient-primary opacity-5 rounded-full blur-2xl" />
        </div>
        
        <div className="container mx-auto px-4">
          <motion.h2 
            className="text-4xl font-bold text-center mb-8 bg-gradient-primary text-transparent bg-clip-text"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            What Product Leaders Are Saying
          </motion.h2>
          
          <motion.p
            className="text-xl text-secondary text-center mb-16 max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            Join thousands of product professionals already improving with Profecta
          </motion.p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              {
                quote: "The Skill Sprints are like workouts for my product brain. After just two months, I noticed a significant improvement in my decision-making speed.",
                author: "Senior PM, Fintech",
                stars: 5
              },
              {
                quote: "I stopped second-guessing decisions. Profecta's thinking system just works. Worth every penny for the confidence alone.",
                author: "Product Lead, SaaS Startup",
                stars: 5
              },
              {
                quote: "This is the framework I needed but didn't get from my $5K bootcamp. My team's alignment has improved dramatically.",
                author: "Product Manager, EdTech",
                stars: 5
              }
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                className="p-8 rounded-2xl bg-background border-2 border-secondary/10 hover:border-accent-blue transition-all duration-300 relative overflow-hidden group"
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                viewport={{ once: true }}
                whileHover={{ 
                  y: -10,
                  boxShadow: '0 20px 40px rgba(0, 163, 255, 0.15)'
                }}
              >
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-gradient-primary opacity-5 rounded-full blur-3xl group-hover:opacity-10 transition-opacity" />
                
                {/* Star Rating */}
                <div className="flex items-center gap-1 mb-6">
                  {Array(testimonial.stars).fill(null).map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-accent-blue" fill="#00A3FF" />
                  ))}
                </div>
                
                <p className="text-lg mb-6 relative z-10 font-medium">"{testimonial.quote}"</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-primary" />
                  <p className="font-medium">— {testimonial.author}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 relative z-10">
        <div className="container mx-auto px-4">
          <motion.h2 
            className="text-4xl font-bold text-center mb-8 bg-gradient-primary text-transparent bg-clip-text"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Frequently Asked Questions
          </motion.h2>
          
          <motion.p
            className="text-xl text-secondary text-center mb-16 max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            Have more questions? Contact our support team
          </motion.p>
          
          <div className="max-w-3xl mx-auto space-y-6">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                className="border-2 border-secondary/20 rounded-2xl overflow-hidden bg-background shadow-lg"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ borderColor: 'rgba(0, 163, 255, 0.3)' }}
              >
                <button
                  className="w-full p-6 flex items-center justify-between text-left hover:bg-background-light/20 transition-colors"
                  onClick={() => toggleFaq(index)}
                >
                  <span className="font-bold text-lg">{faq.question}</span>
                  <div className={`p-2 rounded-full ${openFaq === index ? 'bg-accent-blue/10' : 'bg-background-light'} transition-colors`}>
                    {openFaq === index ? (
                      <Minus className="w-5 h-5 text-accent-blue" />
                    ) : (
                      <Plus className="w-5 h-5 text-secondary" />
                    )}
                  </div>
                </button>
                <motion.div
                  className="overflow-hidden"
                  initial={{ height: 0 }}
                  animate={{ height: openFaq === index ? 'auto' : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="px-6 pb-6 text-secondary text-lg">
                    {faq.answer}
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-background-light relative z-10">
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
                Ready to Sharpen Your Product Thinking?
              </motion.h2>
              
              <motion.p 
                className="text-xl text-secondary mb-12 max-w-2xl mx-auto"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                viewport={{ once: true }}
              >
                Start for free, or talk to us about scaling product excellence across your team.
              </motion.p>
              
              <div className="flex flex-col md:flex-row gap-6 justify-center mb-6">
                <motion.button 
                  className="bg-gradient-primary text-background px-8 py-4 rounded-xl font-medium hover:opacity-90 transition-all duration-300 hover:shadow-glow flex items-center justify-center gap-2 group"
                  whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(0, 163, 255, 0.3)' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/signup')}
                >
                  Start for Free <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </motion.button>
                
                <motion.button 
                  className="border-2 border-secondary/30 hover:border-accent-blue text-primary px-8 py-4 rounded-xl font-medium hover:bg-background/50 transition-all duration-300 flex items-center justify-center gap-2 group"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/contact')}
                >
                  Talk to Sales <ArrowUpRight className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </motion.button>
              </div>
              
              <motion.div
                className="mt-8 flex justify-center items-center gap-2 text-accent-blue"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                viewport={{ once: true }}
              >
                <Shield className="w-4 h-4" />
                <p className="text-sm">100% secure payment with bank-grade encryption</p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

export default PricingPage;