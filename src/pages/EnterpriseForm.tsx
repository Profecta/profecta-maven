import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  ArrowRight, 
  Building, 
  Users, 
  Target, 
  DollarSign, 
  Mail, 
  User, 
  CheckCircle, 
  AlertCircle,
  Send,
  ArrowLeft,
  Shield,
  Sparkles
} from 'lucide-react';
import Navigation from '../components/Navigation';
import { mainSupabase } from '../lib/supabase-clients';

function EnterpriseForm() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [formData, setFormData] = useState({
    companyName: '',
    teamSize: '',
    primaryUseCase: '',
    desiredFeatures: '',
    monthlyBudget: '',
    contactName: '',
    contactEmail: ''
  });
  
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const teamSizeOptions = [
    '10-25 users',
    '25-50 users', 
    '50-100 users',
    '100-250 users',
    '250+ users'
  ];

  const budgetOptions = [
    '$1,000 - $5,000/month',
    '$5,000 - $10,000/month',
    '$10,000 - $25,000/month',
    '$25,000 - $50,000/month',
    '$50,000+/month',
    'Custom pricing needed'
  ];

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    
    if (!formData.companyName.trim()) {
      newErrors.companyName = 'Company name is required';
    }
    
    if (!formData.teamSize) {
      newErrors.teamSize = 'Team size is required';
    }
    
    if (!formData.primaryUseCase.trim()) {
      newErrors.primaryUseCase = 'Primary use case is required';
    }
    
    if (!formData.contactName.trim()) {
      newErrors.contactName = 'Contact name is required';
    }
    
    if (!formData.contactEmail.trim()) {
      newErrors.contactEmail = 'Contact email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactEmail)) {
      newErrors.contactEmail = 'Please enter a valid email address';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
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
    
    setIsSubmitting(true);
    
    try {
      // Save to Supabase
      const { error } = await mainSupabase
        .from('enterprise_requests')
        .insert({
          company_name: formData.companyName,
          team_size: formData.teamSize,
          primary_use_case: formData.primaryUseCase,
          desired_features: formData.desiredFeatures,
          monthly_budget: formData.monthlyBudget,
          contact_name: formData.contactName,
          contact_email: formData.contactEmail,
          metadata: {
            source: 'enterprise_form',
            timestamp: new Date().toISOString(),
            user_agent: navigator.userAgent
          }
        });

      if (error) {
        throw error;
      }

      setIsSubmitted(true);
    } catch (error) {
      console.error('Error submitting enterprise request:', error);
      setErrors({ general: 'Failed to submit request. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background text-primary">
        <Navigation currentPath={location.pathname} />
        
        <div className="container mx-auto px-4 pt-32 pb-20">
          <div className="max-w-2xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="bg-background-light/60 backdrop-blur-xl rounded-3xl p-12 border border-secondary/10"
            >
              <motion.div
                className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-primary/20 flex items-center justify-center"
                animate={{
                  boxShadow: [
                    '0 0 20px rgba(0, 163, 255, 0.3)',
                    '0 0 40px rgba(0, 163, 255, 0.5)',
                    '0 0 20px rgba(0, 163, 255, 0.3)'
                  ]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <CheckCircle className="w-10 h-10 text-accent-blue" />
              </motion.div>
              
              <h1 className="text-4xl font-bold mb-4">Request Submitted!</h1>
              <p className="text-xl text-secondary mb-8">
                Thank you for your interest in Profecta Enterprise. Our team will review your request and get back to you within 24 hours.
              </p>
              
              <div className="bg-accent-blue/10 border border-accent-blue/30 rounded-xl p-6 mb-8">
                <h3 className="font-bold text-accent-blue mb-2">What happens next?</h3>
                <ul className="text-left text-secondary space-y-2">
                  <li>• Our enterprise team will review your requirements</li>
                  <li>• We'll schedule a discovery call to understand your needs</li>
                  <li>• You'll receive a custom proposal within 48 hours</li>
                </ul>
              </div>
              
              <motion.button
                className="bg-gradient-primary text-background px-8 py-4 rounded-xl font-medium hover:opacity-90 transition-all duration-300 flex items-center gap-2 mx-auto"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/')}
              >
                <span>Return to Home</span>
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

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
      </div>

      <Navigation currentPath={location.pathname} />

      <div className="container mx-auto px-4 pt-32 pb-20 relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              className="mb-6 inline-flex items-center gap-2 bg-accent-blue/10 text-accent-blue px-4 py-2 rounded-full"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Building className="w-4 h-4" />
              <span className="text-sm font-medium">Enterprise Solutions</span>
            </motion.div>
            
            <h1 className="text-5xl font-bold mb-6 bg-gradient-primary text-transparent bg-clip-text">
              Let's Build Your Custom Plan
            </h1>
            <p className="text-xl text-secondary max-w-3xl mx-auto">
              Tell us about your team's needs and we'll create a tailored Profecta Enterprise solution with custom pricing, advanced features, and dedicated support.
            </p>
          </motion.div>

          {/* Form */}
          <motion.div
            className="bg-background-light/60 backdrop-blur-xl rounded-3xl p-8 border border-secondary/10 relative overflow-hidden"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-gradient-primary opacity-5 rounded-full blur-3xl" />
            
            <div className="relative z-10">
              {errors.general && (
                <motion.div
                  className="mb-6 p-4 bg-red-400/10 border border-red-400/30 rounded-xl flex items-center gap-3"
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <AlertCircle className="w-5 h-5 text-red-400" />
                  <span className="text-red-400">{errors.general}</span>
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Company & Team Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <label className="block text-sm font-medium mb-2">Company Name *</label>
                    <div className="relative">
                      <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-secondary" />
                      <input
                        type="text"
                        name="companyName"
                        value={formData.companyName}
                        onChange={handleInputChange}
                        className={`w-full pl-12 pr-4 py-4 bg-background border-2 rounded-xl focus:outline-none transition-all duration-300 ${
                          errors.companyName 
                            ? 'border-red-400 focus:border-red-400' 
                            : 'border-secondary/20 focus:border-accent-blue'
                        }`}
                        placeholder="Enter your company name"
                      />
                    </div>
                    {errors.companyName && (
                      <p className="mt-2 text-red-400 text-sm flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        {errors.companyName}
                      </p>
                    )}
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <label className="block text-sm font-medium mb-2">Team Size *</label>
                    <div className="relative">
                      <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-secondary" />
                      <select
                        name="teamSize"
                        value={formData.teamSize}
                        onChange={handleInputChange}
                        className={`w-full pl-12 pr-4 py-4 bg-background border-2 rounded-xl focus:outline-none transition-all duration-300 appearance-none cursor-pointer ${
                          errors.teamSize 
                            ? 'border-red-400 focus:border-red-400' 
                            : 'border-secondary/20 focus:border-accent-blue'
                        }`}
                      >
                        <option value="">Select team size</option>
                        {teamSizeOptions.map((option, index) => (
                          <option key={index} value={option}>{option}</option>
                        ))}
                      </select>
                    </div>
                    {errors.teamSize && (
                      <p className="mt-2 text-red-400 text-sm flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        {errors.teamSize}
                      </p>
                    )}
                  </motion.div>
                </div>

                {/* Use Case */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <label className="block text-sm font-medium mb-2">Primary Use Case *</label>
                  <div className="relative">
                    <Target className="absolute left-3 top-4 w-5 h-5 text-secondary" />
                    <textarea
                      name="primaryUseCase"
                      value={formData.primaryUseCase}
                      onChange={handleInputChange}
                      rows={4}
                      className={`w-full pl-12 pr-4 py-4 bg-background border-2 rounded-xl focus:outline-none transition-all duration-300 resize-none ${
                        errors.primaryUseCase 
                          ? 'border-red-400 focus:border-red-400' 
                          : 'border-secondary/20 focus:border-accent-blue'
                      }`}
                      placeholder="Describe how your team plans to use Profecta (e.g., skill development, team training, strategic planning...)"
                    />
                  </div>
                  {errors.primaryUseCase && (
                    <p className="mt-2 text-red-400 text-sm flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      {errors.primaryUseCase}
                    </p>
                  )}
                </motion.div>

                {/* Desired Features */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <label className="block text-sm font-medium mb-2">Desired Features</label>
                  <textarea
                    name="desiredFeatures"
                    value={formData.desiredFeatures}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-4 py-4 bg-background border-2 border-secondary/20 rounded-xl focus:outline-none focus:border-accent-blue transition-all duration-300 resize-none"
                    placeholder="Any specific features, integrations, or customizations you need (e.g., SSO, API access, custom branding...)"
                  />
                </motion.div>

                {/* Budget & Contact */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <label className="block text-sm font-medium mb-2">Monthly Budget Range</label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-secondary" />
                      <select
                        name="monthlyBudget"
                        value={formData.monthlyBudget}
                        onChange={handleInputChange}
                        className="w-full pl-12 pr-4 py-4 bg-background border-2 border-secondary/20 rounded-xl focus:outline-none focus:border-accent-blue transition-all duration-300 appearance-none cursor-pointer"
                      >
                        <option value="">Select budget range</option>
                        {budgetOptions.map((option, index) => (
                          <option key={index} value={option}>{option}</option>
                        ))}
                      </select>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                  >
                    <label className="block text-sm font-medium mb-2">Contact Name *</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-secondary" />
                      <input
                        type="text"
                        name="contactName"
                        value={formData.contactName}
                        onChange={handleInputChange}
                        className={`w-full pl-12 pr-4 py-4 bg-background border-2 rounded-xl focus:outline-none transition-all duration-300 ${
                          errors.contactName 
                            ? 'border-red-400 focus:border-red-400' 
                            : 'border-secondary/20 focus:border-accent-blue'
                        }`}
                        placeholder="Your full name"
                      />
                    </div>
                    {errors.contactName && (
                      <p className="mt-2 text-red-400 text-sm flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        {errors.contactName}
                      </p>
                    )}
                  </motion.div>
                </div>

                {/* Contact Email */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                >
                  <label className="block text-sm font-medium mb-2">Contact Email *</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-secondary" />
                    <input
                      type="email"
                      name="contactEmail"
                      value={formData.contactEmail}
                      onChange={handleInputChange}
                      className={`w-full pl-12 pr-4 py-4 bg-background border-2 rounded-xl focus:outline-none transition-all duration-300 ${
                        errors.contactEmail 
                          ? 'border-red-400 focus:border-red-400' 
                          : 'border-secondary/20 focus:border-accent-blue'
                      }`}
                      placeholder="your.email@company.com"
                    />
                  </div>
                  {errors.contactEmail && (
                    <p className="mt-2 text-red-400 text-sm flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      {errors.contactEmail}
                    </p>
                  )}
                </motion.div>

                {/* Submit Button */}
                <div className="flex flex-col sm:flex-row gap-4 pt-6">
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    className={`flex-1 py-4 px-8 rounded-xl font-bold text-lg transition-all duration-300 flex items-center justify-center gap-3 ${
                      isSubmitting
                        ? 'bg-secondary/20 text-secondary cursor-not-allowed'
                        : 'bg-gradient-primary text-background hover:opacity-90 hover:shadow-glow'
                    }`}
                    whileHover={!isSubmitting ? { scale: 1.02 } : {}}
                    whileTap={!isSubmitting ? { scale: 0.98 } : {}}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                  >
                    {isSubmitting ? (
                      <>
                        <motion.div
                          className="w-5 h-5 border-2 border-secondary/30 border-t-secondary rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        />
                        <span>Submitting Request...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        <span>Submit Enterprise Request</span>
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={() => navigate('/pricing')}
                    className="px-8 py-4 border border-secondary/30 rounded-xl hover:bg-background-light transition-colors font-medium flex items-center gap-2"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.9 }}
                  >
                    <ArrowLeft className="w-5 h-5" />
                    <span>Back to Pricing</span>
                  </motion.button>
                </div>
              </form>

              {/* Trust Indicators */}
              <motion.div
                className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-secondary"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
              >
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-accent-blue" />
                  <span>Secure & confidential</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-accent-blue" />
                  <span>Response within 24 hours</span>
                </div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-accent-blue" />
                  <span>Custom solution designed for you</span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default EnterpriseForm;