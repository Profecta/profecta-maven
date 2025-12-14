import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  ArrowRight, 
  Brain, 
  Target, 
  Flame,
  Trophy,
  Star,
  Play,
  Clock,
  CheckCircle,
  Lock,
  Calendar,
  RotateCcw,
  Send,
  Award,
  TrendingUp,
  Users,
  BookOpen,
  Save,
  Download,
  Share2,
  Zap,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  X,
  AlertCircle,
  FileText,
  BarChart3
} from 'lucide-react';
import Navigation from '../components/Navigation';

interface Challenge {
  id: string;
  day: number;
  type: 'Recall' | 'Scenario' | 'Comparison' | 'Role-play' | 'Create Your Own' | 'Reverse Engineering' | 'Reflective' | 'Combined';
  productType: 'SaaS' | 'Mobile App' | 'Marketplace' | 'API' | 'E-commerce' | 'Platform';
  lifecycleStage: 'Launch' | 'Growth' | 'Maturity' | 'Decline';
  teamGoal: 'Engagement' | 'Retention' | 'Monetization' | 'Acquisition' | 'Activation';
  situation: string;
  task: string;
  creativeTwist?: string;
  completed: boolean;
  locked: boolean;
  xpReward: number;
  skillFocus: string[];
}

interface UserProgress {
  currentStreak: number;
  longestStreak: number;
  totalChallengesCompleted: number;
  totalXp: number;
  level: number;
  weeklyProgress: number;
  lastCompletedDay: Date | null;
}

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: Date;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  requirement: string;
}

function DailyChallenges() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // State management
  const [currentWeek, setCurrentWeek] = useState(0);
  const [showChallengeModal, setShowChallengeModal] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [starResponse, setStarResponse] = useState({
    action: '',
    result: ''
  });
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [showBadgeModal, setShowBadgeModal] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [streakPulse, setStreakPulse] = useState(false);

  // Mock data - would come from backend/state management
  const [userProgress, setUserProgress] = useState<UserProgress>({
    currentStreak: 12,
    longestStreak: 18,
    totalChallengesCompleted: 45,
    totalXp: 2250,
    level: 4,
    weeklyProgress: 5,
    lastCompletedDay: new Date()
  });

  const [weeklyTheme] = useState("Product Prioritization Mastery");
  
  const [challenges] = useState<Challenge[]>([
    {
      id: 'day-1',
      day: 1,
      type: 'Recall',
      productType: 'SaaS',
      lifecycleStage: 'Growth',
      teamGoal: 'Retention',
      situation: 'Your SaaS platform has 50,000 active users but churn rate increased from 3% to 8% over the past quarter. Customer support reports frequent complaints about feature complexity.',
      task: 'Choose a prioritization framework and explain how you would identify which features to simplify or remove to improve retention.',
      creativeTwist: 'Sketch a simple decision tree showing your framework in action',
      completed: true,
      locked: false,
      xpReward: 50,
      skillFocus: ['Prioritization', 'User Research', 'Data Analysis']
    },
    {
      id: 'day-2',
      day: 2,
      type: 'Scenario',
      productType: 'Mobile App',
      lifecycleStage: 'Launch',
      teamGoal: 'Acquisition',
      situation: 'You\'re launching a fitness tracking mobile app in a crowded market. Your team has limited marketing budget but strong organic user feedback from beta testing.',
      task: 'Design a go-to-market strategy focusing on one key user acquisition channel. Justify your choice with metrics you would track.',
      creativeTwist: 'Write a tweet thread (3 tweets) explaining your strategy to potential users',
      completed: true,
      locked: false,
      xpReward: 60,
      skillFocus: ['Go-to-Market', 'Metrics', 'Marketing']
    },
    {
      id: 'day-3',
      day: 3,
      type: 'Comparison',
      productType: 'Marketplace',
      lifecycleStage: 'Growth',
      teamGoal: 'Engagement',
      situation: 'Your two-sided marketplace connects freelancers with clients. You need to increase transaction volume but must balance the needs of both user types.',
      task: 'Compare two different approaches: reducing platform fees vs. improving matching algorithm. Use the ICE framework to evaluate both options.',
      creativeTwist: 'Role-play: Present your recommendation to a skeptical stakeholder in 60 seconds',
      completed: true,
      locked: false,
      xpReward: 70,
      skillFocus: ['Two-sided Markets', 'Stakeholder Management', 'Economics']
    },
    {
      id: 'day-4',
      day: 4,
      type: 'Role-play',
      productType: 'API',
      lifecycleStage: 'Maturity',
      teamGoal: 'Monetization',
      situation: 'Your API product serves 10,000 developers. Usage is steady but revenue per customer is declining. Engineering wants to build new features, sales wants better pricing tiers.',
      task: 'Navigate this stakeholder conflict. Propose a solution that addresses both engineering and sales concerns while improving monetization.',
      creativeTwist: 'Write internal Slack messages to both teams explaining your approach',
      completed: true,
      locked: false,
      xpReward: 80,
      skillFocus: ['Stakeholder Management', 'Pricing Strategy', 'Developer Experience']
    },
    {
      id: 'day-5',
      day: 5,
      type: 'Create Your Own',
      productType: 'E-commerce',
      lifecycleStage: 'Growth',
      teamGoal: 'Retention',
      situation: 'Your e-commerce platform has strong first-time buyer conversion but low repeat purchase rates. Customer lifetime value is below industry benchmarks.',
      task: 'Design and present your own framework for improving customer lifetime value. Include at least 3 specific tactics and how you would measure success.',
      creativeTwist: 'Create a visual framework diagram that you could present to your CEO',
      completed: false,
      locked: false,
      xpReward: 90,
      skillFocus: ['Customer Lifecycle', 'Framework Design', 'Strategy']
    },
    {
      id: 'day-6',
      day: 6,
      type: 'Reverse Engineering',
      productType: 'Platform',
      lifecycleStage: 'Launch',
      teamGoal: 'Activation',
      situation: 'Study how Slack achieved product-market fit in the competitive team communication space.',
      task: 'Reverse engineer Slack\'s early product decisions. Identify 3 key moves that differentiated them and explain how you would apply similar thinking to a new product launch.',
      creativeTwist: 'Write a memo as if you were Slack\'s PM explaining the strategy to investors',
      completed: false,
      locked: true,
      xpReward: 100,
      skillFocus: ['Competitive Analysis', 'Product-Market Fit', 'Strategic Thinking']
    },
    {
      id: 'day-7',
      day: 7,
      type: 'Reflective',
      productType: 'SaaS',
      lifecycleStage: 'Maturity',
      teamGoal: 'Engagement',
      situation: 'End-of-week reflection on prioritization decisions made throughout the week.',
      task: 'Synthesize the frameworks and approaches you used this week. Create a personal "Product Prioritization Playbook" with your key learnings and when to apply each method.',
      creativeTwist: 'Design a one-page cheat sheet you would give to a new PM joining your team',
      completed: false,
      locked: true,
      xpReward: 120,
      skillFocus: ['Reflection', 'Knowledge Synthesis', 'Mentoring']
    }
  ]);

  const [badges] = useState<Badge[]>([
    {
      id: 'first-challenge',
      name: 'First Steps',
      description: 'Complete your first daily challenge',
      icon: '🎯',
      unlocked: true,
      unlockedAt: new Date(Date.now() - 86400000 * 10),
      rarity: 'common',
      requirement: 'Complete 1 challenge'
    },
    {
      id: 'streak-7',
      name: 'Week Warrior',
      description: 'Maintain a 7-day streak',
      icon: '🔥',
      unlocked: true,
      unlockedAt: new Date(Date.now() - 86400000 * 5),
      rarity: 'rare',
      requirement: 'Complete 7 challenges in a row'
    },
    {
      id: 'framework-master',
      name: 'Framework Master',
      description: 'Use 10 different prioritization frameworks',
      icon: '🧠',
      unlocked: false,
      rarity: 'epic',
      requirement: 'Apply 10 unique frameworks'
    },
    {
      id: 'perfectionist',
      name: 'Perfectionist',
      description: 'Score 95%+ on 5 consecutive challenges',
      icon: '⭐',
      unlocked: false,
      rarity: 'epic',
      requirement: 'Achieve excellence repeatedly'
    },
    {
      id: 'product-sage',
      name: 'Product Sage',
      description: 'Reach level 10 and mentor others',
      icon: '🏆',
      unlocked: false,
      rarity: 'legendary',
      requirement: 'Achieve mastery level'
    }
  ]);

  // Trigger confetti animation
  const triggerConfetti = () => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
  };

  // Pulse streak counter when updated
  const pulseStreak = () => {
    setStreakPulse(true);
    setTimeout(() => setStreakPulse(false), 600);
  };

  // Submit STAR response
  const submitChallenge = () => {
    if (!selectedChallenge || !starResponse.action.trim() || !starResponse.result.trim()) {
      return;
    }

    // Update challenge completion
    const updatedProgress = {
      ...userProgress,
      currentStreak: userProgress.currentStreak + 1,
      totalChallengesCompleted: userProgress.totalChallengesCompleted + 1,
      totalXp: userProgress.totalXp + selectedChallenge.xpReward,
      weeklyProgress: userProgress.weeklyProgress + 1,
      lastCompletedDay: new Date()
    };

    setUserProgress(updatedProgress);
    
    // Trigger celebrations
    triggerConfetti();
    pulseStreak();
    
    // Close modal and reset form
    setShowChallengeModal(false);
    setStarResponse({ action: '', result: '' });
    setSelectedChallenge(null);

    // Show success message
    setTimeout(() => {
      alert(`🎉 Challenge completed! +${selectedChallenge.xpReward} XP earned!`);
    }, 500);
  };

  // Get today's challenge
  const getTodaysChallenge = () => {
    return challenges.find(c => c.day === 5) || challenges[4]; // Default to day 5 for demo
  };

  // Get week days for calendar view
  const getWeekDays = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map((day, index) => {
      const challenge = challenges[index];
      return {
        day,
        challenge,
        isToday: index === 4 // Demo: Day 5 is "today"
      };
    });
  };

  // Request alternative challenge
  const requestAlternativeChallenge = () => {
    alert('🔄 Generating alternative challenge... Feature coming soon!');
  };

  // Get badge color based on rarity
  const getBadgeColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'from-gray-400 to-gray-600';
      case 'rare': return 'from-blue-400 to-blue-600';
      case 'epic': return 'from-purple-400 to-purple-600';
      case 'legendary': return 'from-yellow-400 to-orange-500';
      default: return 'from-gray-400 to-gray-600';
    }
  };

  const todaysChallenge = getTodaysChallenge();

  return (
    <div className="min-h-screen bg-background text-primary relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <motion.div 
          className="absolute top-20 right-20 w-64 h-64 bg-gradient-primary opacity-5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 50, 0],
            y: [0, -30, 0]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        
        {/* Floating challenge elements */}
        {[Brain, Target, BarChart3, Users, TrendingUp].map((Icon, index) => (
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

      {/* Confetti Effect */}
      <AnimatePresence>
        {showConfetti && (
          <div className="fixed inset-0 pointer-events-none z-50">
            {Array(30).fill(0).map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-3 h-3 rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  backgroundColor: Math.random() > 0.5 ? '#00A3FF' : '#00FFB2',
                }}
                initial={{ scale: 0, opacity: 1 }}
                animate={{ 
                  scale: [0, 1, 0],
                  y: [0, -200, -400],
                  x: [0, Math.random() * 200 - 100],
                  opacity: [1, 1, 0],
                  rotate: [0, Math.random() * 360]
                }}
                transition={{ duration: 3, delay: i * 0.1 }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      <Navigation currentPath={location.pathname} />

      {/* Hero Section */}
      <header className="container mx-auto px-4 pt-32 pb-8 relative z-10">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.h1 
              className="text-5xl md:text-6xl font-black mb-4 bg-gradient-primary text-transparent bg-clip-text"
              animate={{
                textShadow: [
                  '0 0 20px rgba(0, 163, 255, 0.3)',
                  '0 0 40px rgba(0, 163, 255, 0.5)',
                  '0 0 20px rgba(0, 163, 255, 0.3)'
                ]
              }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              Daily PM Challenge
            </motion.h1>
            <p className="text-xl text-secondary mb-6">
              Build product mastery through daily practice • 15 minutes to sharper thinking
            </p>
            
            <motion.div 
              className="inline-flex items-center gap-2 bg-gradient-primary/20 text-accent-blue px-6 py-3 rounded-full border border-accent-blue/30"
              animate={{
                boxShadow: [
                  '0 0 20px rgba(0, 163, 255, 0.2)',
                  '0 0 30px rgba(0, 163, 255, 0.4)',
                  '0 0 20px rgba(0, 163, 255, 0.2)'
                ]
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Sparkles className="w-5 h-5" />
              <span className="font-semibold">This Week: {weeklyTheme}</span>
            </motion.div>
          </motion.div>

          {/* Streak & Stats Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            {/* Current Streak */}
            <motion.div
              className={`bg-background-light/60 backdrop-blur-xl rounded-2xl p-6 border border-secondary/10 relative overflow-hidden ${
                streakPulse ? 'ring-4 ring-orange-400/50' : ''
              }`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              whileHover={{ 
                scale: 1.02,
                boxShadow: '0 10px 30px rgba(255, 107, 107, 0.2)'
              }}
            >
              <div className="flex items-center gap-3 mb-4">
                <motion.div 
                  className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center"
                  animate={streakPulse ? {
                    scale: [1, 1.2, 1],
                    boxShadow: [
                      '0 0 20px rgba(255, 107, 107, 0.5)',
                      '0 0 40px rgba(255, 107, 107, 0.8)',
                      '0 0 20px rgba(255, 107, 107, 0.5)'
                    ]
                  } : {
                    boxShadow: [
                      '0 0 20px rgba(255, 107, 107, 0.3)',
                      '0 0 30px rgba(255, 107, 107, 0.5)',
                      '0 0 20px rgba(255, 107, 107, 0.3)'
                    ]
                  }}
                  transition={{ duration: streakPulse ? 0.6 : 2, repeat: streakPulse ? 1 : Infinity }}
                >
                  <motion.div
                    animate={{
                      scale: [1, 1.1, 1],
                      rotate: [0, 5, 0, -5, 0]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Flame className="w-6 h-6 text-white" />
                  </motion.div>
                </motion.div>
                <div>
                  <h3 className="text-lg font-bold">Current Streak</h3>
                  <p className="text-sm text-secondary">Keep it burning!</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-3xl font-black">{userProgress.currentStreak}</span>
                <span className="text-secondary">Days</span>
              </div>
              
              {userProgress.currentStreak >= 7 && (
                <motion.div
                  className="absolute top-2 right-2 text-yellow-400"
                  animate={{ rotate: [0, 10, 0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Trophy className="w-5 h-5" />
                </motion.div>
              )}
            </motion.div>

            {/* Weekly Progress */}
            <motion.div
              className="bg-background-light/60 backdrop-blur-xl rounded-2xl p-6 border border-secondary/10 relative overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              whileHover={{ 
                scale: 1.02,
                boxShadow: '0 10px 30px rgba(0, 163, 255, 0.2)'
              }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-primary/20 flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-accent-blue" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">This Week</h3>
                  <p className="text-sm text-secondary">Progress tracker</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 mb-3">
                <span className="text-3xl font-black">{userProgress.weeklyProgress}</span>
                <span className="text-secondary">/ 7</span>
              </div>
              
              <div className="h-2 bg-background rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${(userProgress.weeklyProgress / 7) * 100}%` }}
                  transition={{ duration: 1, delay: 0.5 }}
                />
              </div>
            </motion.div>

            {/* Total XP */}
            <motion.div
              className="bg-background-light/60 backdrop-blur-xl rounded-2xl p-6 border border-secondary/10 relative overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              whileHover={{ 
                scale: 1.02,
                boxShadow: '0 10px 30px rgba(0, 255, 178, 0.2)'
              }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-blue to-green-400 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">Total XP</h3>
                  <p className="text-sm text-secondary">Experience points</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-3xl font-black">{userProgress.totalXp.toLocaleString()}</span>
                <span className="text-secondary">XP</span>
              </div>
              
              <div className="text-xs text-accent-blue mt-2">
                Level {userProgress.level} Product Strategist
              </div>
            </motion.div>

            {/* Badges Preview */}
            <motion.div
              className="bg-background-light/60 backdrop-blur-xl rounded-2xl p-6 border border-secondary/10 relative overflow-hidden cursor-pointer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              whileHover={{ 
                scale: 1.02,
                boxShadow: '0 10px 30px rgba(147, 51, 234, 0.2)'
              }}
              onClick={() => setShowBadgeModal(true)}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
                  <Award className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">Badges</h3>
                  <p className="text-sm text-secondary">Achievements</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 mb-3">
                {badges.filter(b => b.unlocked).slice(0, 3).map((badge, index) => (
                  <motion.div
                    key={badge.id}
                    className={`w-8 h-8 rounded-full bg-gradient-to-br ${getBadgeColor(badge.rarity)} flex items-center justify-center text-white font-bold text-sm`}
                    whileHover={{ scale: 1.2, rotate: 5 }}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.7 + index * 0.1 }}
                  >
                    {badge.icon}
                  </motion.div>
                ))}
                <div className="text-sm text-secondary">
                  +{badges.filter(b => !b.unlocked).length} more
                </div>
              </div>
              
              <div className="text-xs text-accent-blue">
                View Collection →
              </div>
            </motion.div>
          </div>
        </div>
      </header>

      {/* Featured Daily Challenge */}
      <section className="container mx-auto px-4 py-8 relative z-10">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">🔥 Today's Challenge</h2>
            <motion.button
              className="flex items-center gap-2 text-accent-blue text-sm font-medium bg-accent-blue/10 px-4 py-2 rounded-full hover:bg-accent-blue/20 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={requestAlternativeChallenge}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Give me another</span>
            </motion.button>
          </div>

          <motion.div
            className="bg-background-light/60 backdrop-blur-xl rounded-2xl p-8 border-2 border-accent-blue/30 relative overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            whileHover={{ 
              borderColor: 'rgba(0, 163, 255, 0.5)',
              boxShadow: '0 20px 40px rgba(0, 163, 255, 0.2)'
            }}
          >
            {/* Challenge Header */}
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="bg-gradient-primary text-background px-3 py-1 rounded-full font-bold text-sm">
                    Day #{todaysChallenge?.day}
                  </div>
                  <div className="bg-background/30 px-3 py-1 rounded-full text-sm border border-accent-blue/20">
                    {todaysChallenge?.type}
                  </div>
                </div>
                <h3 className="text-2xl font-bold mb-2">Product Challenge</h3>
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="bg-background/20 px-3 py-1 rounded-full text-sm">
                    📦 {todaysChallenge?.productType}
                  </span>
                  <span className="bg-background/20 px-3 py-1 rounded-full text-sm">
                    🕰️ {todaysChallenge?.lifecycleStage}
                  </span>
                  <span className="bg-background/20 px-3 py-1 rounded-full text-sm">
                    🎯 {todaysChallenge?.teamGoal}
                  </span>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-accent-blue font-bold text-lg">+{todaysChallenge?.xpReward} XP</div>
                <div className="text-sm text-secondary">Reward</div>
              </div>
            </div>

            {/* Challenge Content */}
            <div className="mb-8">
              <h4 className="font-bold mb-3 text-lg">📋 Situation:</h4>
              <p className="text-secondary mb-6 text-lg leading-relaxed">
                {todaysChallenge?.situation}
              </p>
              
              <h4 className="font-bold mb-3 text-lg">🎯 Task:</h4>
              <p className="text-primary mb-6 text-lg leading-relaxed">
                {todaysChallenge?.task}
              </p>

              {todaysChallenge?.creativeTwist && (
                <>
                  <h4 className="font-bold mb-3 text-lg">✨ Creative Twist:</h4>
                  <p className="text-accent-blue mb-6 text-lg leading-relaxed italic">
                    {todaysChallenge.creativeTwist}
                  </p>
                </>
              )}

              {/* Skill Focus Tags */}
              <div className="mb-6">
                <h4 className="font-bold mb-3 text-sm text-secondary">SKILL FOCUS:</h4>
                <div className="flex flex-wrap gap-2">
                  {todaysChallenge?.skillFocus.map((skill, index) => (
                    <span 
                      key={index}
                      className="bg-accent-blue/10 text-accent-blue px-3 py-1 rounded-full text-sm font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <motion.button
              className="w-full bg-gradient-primary text-background py-4 px-6 rounded-xl font-bold text-lg flex items-center justify-center gap-3 group relative overflow-hidden"
              whileHover={{ 
                scale: 1.02,
                boxShadow: '0 0 30px rgba(0, 163, 255, 0.4)'
              }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setSelectedChallenge(todaysChallenge);
                setShowChallengeModal(true);
              }}
            >
              <motion.span
                className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity"
                whileHover={{ opacity: 0.1 }}
              />
              <Play className="w-6 h-6" />
              <span>Start Challenge</span>
              <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* Weekly Overview */}
      <section className="container mx-auto px-4 py-8 relative z-10">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-6">📅 This Week's Journey</h2>
          
          <motion.div
            className="bg-background-light/60 backdrop-blur-xl rounded-2xl p-6 border border-secondary/10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <div className="grid grid-cols-7 gap-4">
              {getWeekDays().map((dayInfo, index) => (
                <motion.div
                  key={index}
                  className={`text-center p-4 rounded-xl border transition-all duration-300 ${
                    dayInfo.isToday 
                      ? 'border-accent-blue bg-accent-blue/10 ring-2 ring-accent-blue/30' 
                      : dayInfo.challenge?.completed
                      ? 'border-green-400/30 bg-green-400/10'
                      : dayInfo.challenge?.locked
                      ? 'border-secondary/20 bg-secondary/5 opacity-50'
                      : 'border-secondary/20 hover:border-accent-blue/50'
                  }`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.9 + index * 0.1 }}
                  whileHover={!dayInfo.challenge?.locked ? { scale: 1.05 } : {}}
                >
                  <div className="text-sm font-medium mb-2">{dayInfo.day}</div>
                  <div className="text-xs mb-2">Day {index + 1}</div>
                  
                  <div className="flex justify-center mb-2">
                    {dayInfo.challenge?.completed ? (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 1 + index * 0.1, type: "spring" }}
                      >
                        <CheckCircle className="w-6 h-6 text-green-400" />
                      </motion.div>
                    ) : dayInfo.challenge?.locked ? (
                      <Lock className="w-6 h-6 text-secondary" />
                    ) : dayInfo.isToday ? (
                      <motion.div
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <Play className="w-6 h-6 text-accent-blue" />
                      </motion.div>
                    ) : (
                      <Clock className="w-6 h-6 text-secondary" />
                    )}
                  </div>
                  
                  <div className="text-xs text-secondary">
                    {dayInfo.challenge?.type || 'Challenge'}
                  </div>
                  
                  {dayInfo.challenge?.completed && (
                    <div className="text-xs text-green-400 mt-1">
                      +{dayInfo.challenge.xpReward} XP
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
            
            <div className="mt-6 text-center">
              <p className="text-secondary text-sm">
                Complete all 7 challenges this week to unlock the <span className="text-accent-blue font-medium">Week Master</span> badge!
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Challenge Submission Modal */}
      <AnimatePresence>
        {showChallengeModal && selectedChallenge && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowChallengeModal(false)}
          >
            <motion.div
              className="bg-background rounded-2xl w-full max-w-4xl border border-secondary/20 relative max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-secondary/20 flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold">Day #{selectedChallenge.day} Challenge</h3>
                  <p className="text-secondary">Respond using the STAR format</p>
                </div>
                <button 
                  onClick={() => setShowChallengeModal(false)}
                  className="p-2 rounded-full hover:bg-background-light transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Challenge Content */}
              <div className="p-6">
                <div className="mb-8">
                  <h4 className="font-bold mb-3 text-lg">📋 Situation:</h4>
                  <p className="text-secondary mb-6 leading-relaxed">
                    {selectedChallenge.situation}
                  </p>
                  
                  <h4 className="font-bold mb-3 text-lg">🎯 Task:</h4>
                  <p className="text-primary mb-6 leading-relaxed">
                    {selectedChallenge.task}
                  </p>

                  {selectedChallenge.creativeTwist && (
                    <>
                      <h4 className="font-bold mb-3 text-lg">✨ Creative Twist:</h4>
                      <p className="text-accent-blue mb-6 leading-relaxed italic">
                        {selectedChallenge.creativeTwist}
                      </p>
                    </>
                  )}
                </div>

                {/* STAR Response Form */}
                <div className="space-y-6">
                  <div>
                    <label className="block text-lg font-bold mb-3">
                      🎯 Action: Choose a framework or metric, clearly state your choice, and explain why.
                    </label>
                    <textarea
                      className="w-full p-4 bg-background-light border border-secondary/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-blue resize-none h-32"
                      placeholder="Describe your chosen approach and reasoning..."
                      value={starResponse.action}
                      onChange={(e) => setStarResponse(prev => ({ ...prev, action: e.target.value }))}
                    />
                  </div>

                  <div>
                    <label className="block text-lg font-bold mb-3">
                      📊 Result: Define the expected outcome from your chosen action.
                    </label>
                    <textarea
                      className="w-full p-4 bg-background-light border border-secondary/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-blue resize-none h-32"
                      placeholder="Explain the expected results and how you would measure success..."
                      value={starResponse.result}
                      onChange={(e) => setStarResponse(prev => ({ ...prev, result: e.target.value }))}
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <div className="mt-8 flex gap-4">
                  <motion.button
                    className={`flex-1 py-4 px-6 rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2 ${
                      starResponse.action.trim() && starResponse.result.trim()
                        ? 'bg-gradient-primary text-background hover:opacity-90 hover:shadow-glow'
                        : 'bg-secondary/20 text-secondary cursor-not-allowed'
                    }`}
                    whileHover={starResponse.action.trim() && starResponse.result.trim() ? { scale: 1.02 } : {}}
                    whileTap={starResponse.action.trim() && starResponse.result.trim() ? { scale: 0.98 } : {}}
                    onClick={submitChallenge}
                    disabled={!starResponse.action.trim() || !starResponse.result.trim()}
                  >
                    <Send className="w-5 h-5" />
                    <span>Submit Challenge</span>
                  </motion.button>

                  <motion.button
                    className="px-6 py-4 border border-secondary/20 rounded-xl hover:bg-background-light transition-colors flex items-center gap-2"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      // Save as draft functionality
                      alert('💾 Challenge saved as draft!');
                    }}
                  >
                    <Save className="w-5 h-5" />
                    <span>Save Draft</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Badge Collection Modal */}
      <AnimatePresence>
        {showBadgeModal && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowBadgeModal(false)}
          >
            <motion.div
              className="bg-background rounded-2xl p-8 w-full max-w-4xl border border-secondary/20 relative max-h-[80vh] overflow-y-auto"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold">🏆 Achievement Collection</h3>
                <button 
                  onClick={() => setShowBadgeModal(false)}
                  className="p-2 rounded-full hover:bg-background-light transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {badges.map((badge, index) => (
                  <motion.div
                    key={badge.id}
                    className={`p-6 rounded-xl border text-center relative overflow-hidden ${
                      badge.unlocked 
                        ? 'bg-background-light border-accent-blue/30' 
                        : 'bg-background-light/50 border-secondary/20 opacity-60'
                    }`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={badge.unlocked ? { scale: 1.05 } : {}}
                  >
                    <motion.div
                      className={`w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br ${getBadgeColor(badge.rarity)} flex items-center justify-center text-3xl ${
                        badge.unlocked ? '' : 'grayscale'
                      }`}
                      animate={badge.unlocked ? {
                        boxShadow: [
                          '0 0 20px rgba(0, 163, 255, 0.3)',
                          '0 0 30px rgba(0, 163, 255, 0.5)',
                          '0 0 20px rgba(0, 163, 255, 0.3)'
                        ]
                      } : {}}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      {badge.unlocked ? badge.icon : '🔒'}
                    </motion.div>
                    
                    <h4 className="font-bold mb-2">{badge.name}</h4>
                    <p className="text-sm text-secondary mb-3">{badge.description}</p>
                    <p className="text-xs text-secondary mb-3">{badge.requirement}</p>
                    
                    <div className={`inline-block text-xs px-3 py-1 rounded-full ${
                      badge.rarity === 'legendary' ? 'bg-yellow-400/20 text-yellow-400' :
                      badge.rarity === 'epic' ? 'bg-purple-400/20 text-purple-400' :
                      badge.rarity === 'rare' ? 'bg-blue-400/20 text-blue-400' :
                      'bg-gray-400/20 text-gray-400'
                    }`}>
                      {badge.rarity.toUpperCase()}
                    </div>

                    {badge.unlocked && badge.unlockedAt && (
                      <div className="text-xs text-accent-blue mt-2">
                        Unlocked {badge.unlockedAt.toLocaleDateString()}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Motivational Floating Action */}
      <motion.div
        className="fixed bottom-6 right-6 z-40"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1 }}
      >
        <motion.button
          className="bg-gradient-primary text-background p-4 rounded-full shadow-glow hover:shadow-xl transition-all duration-300 flex items-center gap-3"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          animate={{
            boxShadow: [
              '0 0 20px rgba(0, 163, 255, 0.3)',
              '0 0 30px rgba(0, 163, 255, 0.5)',
              '0 0 20px rgba(0, 163, 255, 0.3)'
            ]
          }}
          transition={{ duration: 2, repeat: Infinity }}
          onClick={() => {
            if (todaysChallenge && !todaysChallenge.completed) {
              setSelectedChallenge(todaysChallenge);
              setShowChallengeModal(true);
            } else {
              alert('🎉 Today\'s challenge completed! Come back tomorrow for a new one.');
            }
          }}
        >
          <Flame className="w-6 h-6" />
          <span className="font-bold hidden sm:block">
            {todaysChallenge?.completed ? 'Challenge Complete!' : 'Start Today\'s Challenge'}
          </span>
        </motion.button>
      </motion.div>
    </div>
  );
}

export default DailyChallenges;