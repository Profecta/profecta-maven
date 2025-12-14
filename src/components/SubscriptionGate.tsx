import React from 'react';
import { motion } from 'framer-motion';
import { Crown, Zap, Users, ArrowRight, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface SubscriptionGateProps {
  title: string;
  description: string;
  feature: 'ai_questions' | 'challenges' | 'sprints' | 'framework_access';
  currentPlan: 'free' | 'pro' | 'team';
  usageInfo?: {
    used: number;
    limit: number | null;
    remaining: number | null;
  };
  onClose?: () => void;
}

const PLAN_FEATURES = {
  free: {
    name: 'Free',
    color: 'from-gray-400 to-gray-600',
    icon: <Lock className="w-5 h-5" />,
    features: ['1 AI question/month', '1 challenge/week', '1 sprint/month', 'Limited frameworks']
  },
  pro: {
    name: 'Pro',
    color: 'from-accent-blue to-blue-600',
    icon: <Zap className="w-5 h-5" />,
    features: ['20 AI questions/month', 'Daily challenges', 'Unlimited sprints', 'Full framework library', 'Priority support']
  },
  team: {
    name: 'Team',
    color: 'from-purple-400 to-purple-600',
    icon: <Users className="w-5 h-5" />,
    features: ['Unlimited AI questions', 'Unlimited challenges', 'Unlimited sprints', 'Team dashboard', 'Manager permissions', 'Priority support']
  }
};

const SubscriptionGate: React.FC<SubscriptionGateProps> = ({
  title,
  description,
  feature,
  currentPlan,
  usageInfo,
  onClose
}) => {
  const navigate = useNavigate();

  const getUpgradeMessage = () => {
    switch (feature) {
      case 'ai_questions':
        if (currentPlan === 'free') {
          return 'Upgrade to Pro for 20 AI questions per month, or Team for unlimited access.';
        }
        return 'Upgrade to Team for unlimited AI questions and advanced features.';
      
      case 'challenges':
        if (currentPlan === 'free') {
          return 'Upgrade to Pro for daily challenges (Mon-Fri), or Team for unlimited access.';
        }
        return 'Upgrade to Team for unlimited challenges and team collaboration features.';
      
      case 'sprints':
        return 'Upgrade to Pro or Team for unlimited skill sprints and advanced learning paths.';
      
      case 'framework_access':
        return 'Upgrade to Pro or Team for full access to our framework library and advanced content.';
      
      default:
        return 'Upgrade your plan to access this feature.';
    }
  };

  const getRecommendedPlan = () => {
    if (currentPlan === 'free') return 'pro';
    return 'team';
  };

  const recommendedPlan = getRecommendedPlan();

  return (
    <motion.div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-background rounded-2xl w-full max-w-2xl border-2 border-secondary/20 relative overflow-hidden"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Premium gradient border */}
        <div className="absolute inset-0 bg-gradient-primary opacity-20 rounded-2xl"></div>
        
        <div className="relative z-10 p-8">
          {/* Header */}
          <div className="text-center mb-8">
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
              <Crown className="w-10 h-10 text-accent-blue" />
            </motion.div>
            
            <h2 className="text-3xl font-bold mb-4">{title}</h2>
            <p className="text-secondary text-lg leading-relaxed">{description}</p>
          </div>

          {/* Current Usage Info */}
          {usageInfo && (
            <div className="mb-8 p-6 bg-background-light/60 rounded-xl border border-secondary/10">
              <h3 className="font-bold mb-3">Current Usage</h3>
              <div className="flex items-center justify-between">
                <span className="text-secondary">This period:</span>
                <span className="font-bold">
                  {usageInfo.used} / {usageInfo.limit || '∞'} used
                </span>
              </div>
              {usageInfo.limit && (
                <div className="mt-3 h-2 bg-background rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-primary"
                    style={{ width: `${Math.min((usageInfo.used / usageInfo.limit) * 100, 100)}%` }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Upgrade Message */}
          <div className="mb-8 p-6 bg-accent-blue/10 rounded-xl border border-accent-blue/30">
            <p className="text-accent-blue font-medium text-center">
              {getUpgradeMessage()}
            </p>
          </div>

          {/* Plan Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Current Plan */}
            <div className="p-6 bg-background-light/60 rounded-xl border border-secondary/20">
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${PLAN_FEATURES[currentPlan].color} flex items-center justify-center text-white`}>
                  {PLAN_FEATURES[currentPlan].icon}
                </div>
                <div>
                  <h3 className="font-bold">Current: {PLAN_FEATURES[currentPlan].name}</h3>
                  <p className="text-sm text-secondary">Your current plan</p>
                </div>
              </div>
              <ul className="space-y-2">
                {PLAN_FEATURES[currentPlan].features.map((feature, index) => (
                  <li key={index} className="text-sm text-secondary flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-secondary/50"></div>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            {/* Recommended Plan */}
            <div className="p-6 bg-accent-blue/10 rounded-xl border-2 border-accent-blue/30 relative">
              <div className="absolute top-2 right-2 bg-accent-blue text-background px-2 py-1 rounded-full text-xs font-bold">
                Recommended
              </div>
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${PLAN_FEATURES[recommendedPlan].color} flex items-center justify-center text-white`}>
                  {PLAN_FEATURES[recommendedPlan].icon}
                </div>
                <div>
                  <h3 className="font-bold text-accent-blue">{PLAN_FEATURES[recommendedPlan].name}</h3>
                  <p className="text-sm text-secondary">Upgrade to unlock</p>
                </div>
              </div>
              <ul className="space-y-2">
                {PLAN_FEATURES[recommendedPlan].features.map((feature, index) => (
                  <li key={index} className="text-sm text-primary flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent-blue"></div>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <motion.button
              className="flex-1 bg-gradient-primary text-background py-4 px-6 rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                navigate('/pricing');
              }}
            >
              <Crown className="w-5 h-5" />
              <span>Upgrade Now</span>
              <ArrowRight className="w-5 h-5" />
            </motion.button>
            
            {onClose && (
              <motion.button
                className="px-6 py-4 border border-secondary/30 rounded-xl hover:bg-background-light transition-colors font-medium"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
              >
                Maybe Later
              </motion.button>
            )}
          </div>

          {/* Trust Badge */}
          <div className="mt-6 text-center">
            <p className="text-xs text-secondary flex items-center justify-center gap-2">
              <Crown className="w-3 h-3 text-accent-blue" />
              <span>Join 2,000+ product leaders already using Profecta</span>
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default SubscriptionGate;