import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Brain, Target, Zap, LineChart, Lightbulb, Users, Rocket, Star, Trophy, Clock, CheckCircle, Lock, BookOpen, Eye, ChevronRight, X, Send, Download, Edit, RefreshCcw, HelpCircle, AlertCircle, Loader, ChevronLeft, Award, CloudLightning as Lightning, LightbulbOff, Sparkles, Flame, Gift, Crown } from 'lucide-react';
import Navigation from '../components/Navigation';
import { useSupabase } from '../components/SupabaseProvider';
import { Sprint, SprintStep, SprintOption, useSkillSprints } from '../hooks/useSkillSprints';
import { SprintCertificate } from '../lib/skill-sprint-api';
import SubscriptionGate from '../components/SubscriptionGate';

function SkillSprints() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id: sprintIdParam } = useParams();
  const { user, canPerformAction, usageLimits } = useSupabase();

  // Skill sprint hook - handles all API interactions
  const {
    loading,
    error,
    availableSprints,
    selectedSprint,
    currentStep,
    setCurrentStep,
    isCompletingSprint,
    userAnswers,
    reflection,
    submittingAnswer,
    submittingReflection,
    completionData,
    userProgress,
    startSprint,
    reflectionPrompt,
    certificateData,
    showReflectionScreen,
    showCertificateScreen,
    submitAnswer,
    submitReflection,
    resetSprint,
    setReflection
  } = useSkillSprints(user?.id || 'demo-user', sprintIdParam);

  // Local state
  const [showCompletedModal, setShowCompletedModal] = useState(false);
  const [reflectionText, setReflectionText] = useState('');
  const [isRetrying, setIsRetrying] = useState(false);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [showXpAnimation, setShowXpAnimation] = useState(false);
  const [lastEarnedXp, setLastEarnedXp] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [feedbackTooltip, setFeedbackTooltip] = useState("");
  const [showSubscriptionGate, setShowSubscriptionGate] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);

  // Set default reflection text to help users get started
  useEffect(() => {
    if (selectedSprint && !reflectionText) {
      setReflectionText(
        `In this Skill Sprint about ${selectedSprint.title}, I learned that...\n\nThe most valuable insight for me was...\n\nI'll apply this to my work by...`
      );
    }
  }, [selectedSprint]);

  // Reflection Screen Component
  const ReflectionScreen = ({ 
    prompt, 
    onSubmit, 
    isLoading 
  }: { 
    prompt: string; 
    onSubmit: (text: string) => void; 
    isLoading: boolean 
  }) => {
    const [reflectionText, setReflectionText] = useState('');
    
    return (
      <motion.div 
        className="max-w-4xl mx-auto bg-background-light/60 backdrop-blur-xl rounded-2xl p-8 border border-accent-blue/30 relative overflow-hidden shadow-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* Glow Effect */}
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-primary opacity-10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-primary opacity-10 rounded-full blur-3xl" />
        
        <div className="relative z-10">
          <div className="flex items-center justify-center mb-6">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-accent-blue to-green-400 flex items-center justify-center text-background">
              <BookOpen className="w-8 h-8" />
            </div>
          </div>
          
          <h2 className="text-3xl font-bold text-center mb-4">🎯 Sprint Reflection</h2>
          
          <p className="text-xl text-center text-secondary mb-8">{prompt}</p>
          
          <div className="mb-8">
            <textarea
              value={reflectionText}
              onChange={(e) => setReflectionText(e.target.value)}
              className="w-full p-6 h-40 bg-background/60 rounded-xl border border-secondary/20 focus:outline-none focus:ring-2 focus:ring-accent-blue focus:border-transparent transition-all duration-300 resize-none"
              placeholder="Share your thoughts, key learnings, and how you'll apply these skills..."
            />
          </div>
          
          <div className="flex justify-center">
            <motion.button
              className="px-8 py-4 bg-gradient-primary text-background rounded-xl font-medium shadow-lg flex items-center gap-2 relative overflow-hidden"
              onClick={() => onSubmit(reflectionText)}
              disabled={isLoading}
              whileHover={{ scale: 1.05, boxShadow: "0 0 30px rgba(0, 163, 255, 0.3)" }}
              whileTap={{ scale: 0.95 }}
            >
              {isLoading ? (
                <>
                  <motion.div
                    className="w-5 h-5 border-2 border-t-transparent border-background/80 rounded-full animate-spin"
                  />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <span>Continue</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
              
              <motion.span
                className="absolute inset-0 bg-white opacity-0"
                whileHover={{ opacity: 0.1 }}
              />
            </motion.button>
          </div>
        </div>
      </motion.div>
    );
  };
  
  // Certificate Screen Component
  const CertificateScreen = ({ 
    certificate, 
    sprintTitle, 
    onContinue 
  }: { 
    certificate: SprintCertificate; 
    sprintTitle: string; 
    onContinue: () => void 
  }) => {
    return (
      <motion.div 
        className="max-w-4xl mx-auto bg-background-light/60 backdrop-blur-xl rounded-2xl p-8 border border-accent-blue/30 relative overflow-hidden shadow-lg"
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6 }}
      >
        {/* Glow Effects */}
        <div className="absolute inset-0 bg-gradient-primary opacity-5" />
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-primary opacity-15 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-primary opacity-15 rounded-full blur-3xl" />
        
        <div className="relative z-10 text-center py-8">
          <motion.div
            className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-primary flex items-center justify-center shadow-lg"
            animate={{
              y: [0, -10, 0],
              scale: [1, 1.05, 1],
              boxShadow: [
                "0 0 20px rgba(0, 163, 255, 0.3)",
                "0 0 40px rgba(0, 163, 255, 0.5)",
                "0 0 20px rgba(0, 163, 255, 0.3)"
              ]
            }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Award className="w-12 h-12 text-background" />
          </motion.div>
          
          <h2 className="text-4xl font-bold mb-2 text-shadow">Congratulations!</h2>
          <p className="text-xl text-secondary mb-8">You've completed the skill sprint</p>
          
          <h3 className="text-2xl font-bold text-accent-blue mb-4">{sprintTitle}</h3>
          
          <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto mb-8">
            <div className="bg-background/40 rounded-xl p-4 flex flex-col items-center">
              <span className="text-3xl font-bold text-accent-blue">+{certificate.xpEarned}</span>
              <span className="text-sm text-secondary">XP Earned</span>
            </div>
            <div className="bg-background/40 rounded-xl p-4 flex flex-col items-center">
              <span className="text-3xl font-bold text-accent-blue">
                {certificate.level}
              </span>
              <span className="text-sm text-secondary">Level Achieved</span>
            </div>
            <div className="bg-background/40 rounded-xl p-4 flex flex-col items-center">
              <span className="text-3xl font-bold text-accent-blue">
                <Star className="w-6 h-6 inline text-accent-blue" />
              </span>
              <span className="text-sm text-secondary">{certificate.badge}</span>
            </div>
          </div>
          
          <motion.button
            className="px-8 py-4 bg-gradient-primary text-background rounded-xl font-medium shadow-lg flex items-center gap-2 mx-auto relative overflow-hidden"
            onClick={onContinue}
            whileHover={{ scale: 1.05, boxShadow: "0 0 30px rgba(0, 163, 255, 0.3)" }}
            whileTap={{ scale: 0.95 }}
          >
            <span>Try Another Sprint</span>
            <ArrowRight className="w-5 h-5" />
            
            <motion.span
              className="absolute inset-0 bg-white opacity-0"
              whileHover={{ opacity: 0.1 }}
            />
          </motion.button>
          
          {certificate.downloadLink && (
            <div className="mt-4">
              <a 
                href={certificate.downloadLink} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-accent-blue hover:underline text-sm inline-flex items-center gap-1"
              >
                <Award className="w-3 h-3" />
                Download Certificate
              </a>
            </div>
          )}
        </div>
      </motion.div>
    );
  };

  // Handle answer selection with XP animation
  const handleOptionSelect = useCallback((optionId: number) => {
    if (submittingAnswer) return;
    
    // Show XP gain animation
    setLastEarnedXp(10);
    setShowXpAnimation(true);
    
    submitAnswer(optionId);
    
    // Hide animation after delay
    setTimeout(() => {
      setShowXpAnimation(false);
    }, 2000);
    
  }, [submittingAnswer, submitAnswer]);

  // Handle reflection submission
  const handleSubmitReflection = useCallback(() => {
    if (submittingReflection || !reflectionText.trim()) return;
    submitReflection(reflectionText);
    setShowCompletedModal(true);
    setShowConfetti(true);
    
    // Hide confetti after delay
    setTimeout(() => {
      setShowConfetti(false);
    }, 5000);
  }, [reflectionText, submittingReflection, submitReflection]);

  // Handle sprint restart
  const handleResetSprint = useCallback(() => {
    resetSprint();
    setReflectionText('');
    setShowCompletedModal(false);
  }, [resetSprint]);

  // Handle retry when error occurs
  const handleRetry = useCallback(() => {
    setIsRetrying(true);
    resetSprint();
    setTimeout(() => {
      window.location.reload();
    }, 500);
  }, [resetSprint]);

  // Handle sprint start with authentication check
  const handleStartSprint = async (sprintId: string) => {
    if (!user) {
      alert('Please log in to start a skill sprint');
      navigate('/login');
      return;
    }

    // Check if user can perform this action
    const usageCheck = canPerformAction('sprint');
    if (!usageCheck.canPerform) {
      setShowSubscriptionGate(true);
      return;
    }

    try {
      await startSprint(sprintId);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to start sprint';
      if (errorMessage.includes('limit')) {
        setShowSubscriptionGate(true);
      } else {
        console.error('Failed to start sprint:', error);
      }
    }
  };

  // Navigation for carousel
  const scrollToCard = useCallback((index: number) => {
    if (carouselRef.current && index >= 0 && index < availableSprints.length) {
      const cardWidth = carouselRef.current.offsetWidth;
      carouselRef.current.scrollTo({
        left: index * cardWidth,
        behavior: 'smooth'
      });
      setActiveCardIndex(index);
    }
  }, [availableSprints.length]);

  const handleNext = useCallback(() => {
    if (availableSprints.length > 0) {
      const newIndex = Math.min(activeCardIndex + 1, availableSprints.length - 1);
      scrollToCard(newIndex);
    }
  }, [activeCardIndex, availableSprints.length, scrollToCard]);

  const handlePrev = useCallback(() => {
    if (availableSprints.length > 0) {
      const newIndex = Math.max(activeCardIndex - 1, 0);
      scrollToCard(newIndex);
    }
  }, [activeCardIndex, scrollToCard]);

  // Handle scroll events to update active card
  useEffect(() => {
    const handleScroll = () => {
      if (carouselRef.current) {
        const scrollPosition = carouselRef.current.scrollLeft;
        const cardWidth = carouselRef.current.offsetWidth;
        const index = Math.round(scrollPosition / cardWidth);
        if (index !== activeCardIndex) {
          setActiveCardIndex(index);
        }
      }
    };

    const carouselElement = carouselRef.current;
    if (carouselElement) {
      carouselElement.addEventListener('scroll', handleScroll);
      return () => carouselElement.removeEventListener('scroll', handleScroll);
    }
  }, [activeCardIndex]);

  // Current step data for rendering
  const currentStepData = selectedSprint?.steps?.[currentStep];

  return (
    <div className="min-h-screen bg-background text-primary relative overflow-hidden">
      {/* Enhanced Animated Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <motion.div 
          className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-primary opacity-5 rounded-full blur-[120px]"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.05, 0.15, 0.05]
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div 
          className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gradient-primary opacity-5 rounded-full blur-[100px]"
          animate={{
            scale: [1.1, 1, 1.1],
            opacity: [0.05, 0.1, 0.05]
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
        />
        
        {/* Animated floating skill icons */}
        {[Brain, Target, Lightbulb, Zap, LineChart, Rocket, Star].map((Icon, index) => (
          <motion.div
            key={index}
            className="absolute opacity-10"
            style={{
              left: `${10 + index * 12}%`,
              top: `${20 + index * 8}%`,
              rotate: Math.random() * 15 - 7.5
            }}
            animate={{
              y: [0, -15, 0],
              x: [0, index % 2 === 0 ? 10 : -10, 0],
              rotate: [index % 2 === 0 ? -5 : 5, index % 2 === 0 ? 5 : -5, index % 2 === 0 ? -5 : 5],
              opacity: [0.05, 0.2, 0.05]
            }}
            transition={{
              duration: 3 + index,
              repeat: Infinity,
              ease: "easeInOut",
              delay: index * 0.5
            }}
          >
            <Icon className="w-16 h-16 text-accent-blue" />
          </motion.div>
        ))}
      </div>

      {/* Confetti Effect for Celebration */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-40">
          {Array.from({ length: 100 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-3 h-3 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 50}%`,
                backgroundColor: [
                  '#00A3FF', '#00FFB2', '#FF6B6B', '#FFD166', 
                  '#06D6A0', '#118AB2', '#EF476F'
                ][Math.floor(Math.random() * 7)],
                scale: Math.random() * 0.5 + 0.5
              }}
              animate={{
                y: [0, window.innerHeight],
                x: [0, (Math.random() - 0.5) * 200],
                rotate: [0, Math.random() * 360],
                opacity: [1, 1, 0],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                ease: "easeOut",
                delay: Math.random() * 0.5
              }}
            />
          ))}
        </div>
      )}

      {/* XP Gain Animation */}
      <AnimatePresence>
        {showXpAnimation && (
          <motion.div 
            className="fixed top-1/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none"
            initial={{ scale: 0.5, y: 0, opacity: 0 }}
            animate={{ scale: 1.2, y: -100, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          >
            <div className="flex items-center gap-2 bg-gradient-primary px-6 py-3 rounded-full shadow-lg">
              <Sparkles className="w-5 h-5 text-background" />
              <span className="font-bold text-xl text-background">+{lastEarnedXp} XP</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Navigation currentPath={location.pathname} />

      {/* Main Content */}
      <div className="container mx-auto px-4 pt-32 pb-20 relative z-10">
        <div className="max-w-7xl mx-auto">
          {/* Error Banner - Only shown when there's an error */}
          {error && (
            <motion.div
              className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <AlertCircle className="w-6 h-6 flex-shrink-0" />
              <div>
                <p className="font-medium">There was a problem loading sprint data</p>
                <p className="text-sm">{error}</p>
              </div>
              <button
                onClick={handleRetry}
                className="ml-auto bg-red-500/20 hover:bg-red-500/30 text-red-400 px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
                disabled={isRetrying}
              >
                {isRetrying ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    <span>Retrying...</span>
                  </>
                ) : (
                  <>
                    <RefreshCcw className="w-4 h-4" />
                    <span>Retry</span>
                  </>
                )}
              </button>
            </motion.div>
          )}

          {/* Reflection Screen */}
          {showReflectionScreen && selectedSprint && (
            <ReflectionScreen 
              prompt={reflectionPrompt}
              onSubmit={(text) => {
                submitReflection(text);
              }}
              isLoading={submittingReflection}
            />
          )}
          
          {/* Certificate Screen */}
          {showCertificateScreen && selectedSprint && certificateData && (
            <CertificateScreen 
              certificate={certificateData}
              sprintTitle={selectedSprint.title}
              onContinue={() => {
                resetSprint();
              }}
            />
          )}

          {/* If a sprint is selected, show sprint content, otherwise show the sprint selection UI */}
          {selectedSprint && !showReflectionScreen && !showCertificateScreen ? (
            <AnimatePresence mode="wait">
              {/* Sprint Content */}
              <div className="max-w-5xl mx-auto">
                {/* Sprint Header - Enhanced with fancier level indicator */}
                <div className="flex flex-col md:flex-row md:items-start justify-between mb-8">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mb-6 md:mb-0"
                  >
                    <button 
                      onClick={handleResetSprint}
                      className="flex items-center gap-2 mb-4 text-secondary hover:text-primary transition-colors"
                      disabled={submittingAnswer || isCompletingSprint}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back to sprints</span>
                    </button>
                    
                    <h1 className="text-4xl font-bold mb-4 bg-gradient-primary text-transparent bg-clip-text">{selectedSprint.title}</h1>
                    
                    <div className="flex flex-wrap items-center gap-3 text-sm text-secondary">
                      <div className="flex items-center gap-2 bg-accent-blue/10 px-3 py-1 rounded-full">
                        <Target className="w-4 h-4 text-accent-blue" />
                        <span>Skill Sprint</span>
                      </div>
                      
                      <div className="flex items-center gap-2 bg-secondary/10 px-3 py-1 rounded-full">
                        <Clock className="w-4 h-4 text-secondary" />
                        <span>{selectedSprint.steps.length} questions</span>
                      </div>
                      
                      <div className="flex flex-wrap gap-2 mt-3">
                        {selectedSprint.skillFocus.map((skill, index) => (
                          <span key={index} className="bg-accent-blue/10 text-accent-blue px-3 py-1 rounded-full text-xs font-medium">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                  
                  {/* Sprint XP Reward Card */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="bg-gradient-to-br from-accent-blue/20 to-background-light/80 backdrop-blur-sm rounded-xl p-4 border border-accent-blue/30 shadow-lg"
                  >
                    <div className="text-center">
                      <div className="flex items-center justify-center mb-2">
                        <Trophy className="w-6 h-6 text-accent-blue mr-2" />
                        <span className="text-xl font-bold text-accent-blue">{selectedSprint.xp_reward || 150} XP</span>
                      </div>
                      <div className="text-xs text-secondary">Complete to earn</div>
                    </div>
                  </motion.div>
                </div>

                {/* Enhanced Gamified Progress Indicator */}
                <motion.div 
                  className="mb-10"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium bg-gradient-primary text-transparent bg-clip-text">
                      {completionData ? 'SPRINT MASTERED!' : `LEVEL ${currentStep + 1} OF ${selectedSprint.steps.length + 1}`}
                    </span>
                    <span className="text-sm text-secondary">
                      {completionData ? '100%' : `${Math.round(((currentStep) / (selectedSprint.steps.length + 1)) * 100)}% complete`}
                    </span>
                  </div>
                  
                  {/* Enhanced progress track */}
                  <div className="h-3 bg-background-light rounded-full overflow-hidden shadow-inner relative">
                    {/* Main progress bar */}
                    <motion.div 
                      className="h-full bg-gradient-primary absolute inset-y-0 left-0"
                      initial={{ width: completionData ? '100%' : `${Math.round(((currentStep) / (selectedSprint.steps.length + 1)) * 100)}%` }}
                      animate={{ width: completionData ? '100%' : `${Math.round(((currentStep) / (selectedSprint.steps.length + 1)) * 100)}%` }}
                      transition={{ duration: 0.8 }}
                    />
                    
                    {/* Step markers */}
                    {Array.from({ length: selectedSprint.steps.length + 1 }).map((_, idx) => (
                      <motion.div 
                        key={idx}
                        className={`absolute top-0 bottom-0 w-3 h-3 rounded-full transform -translate-x-1/2 flex items-center justify-center ${
                          idx <= currentStep 
                            ? 'bg-gradient-primary border-2 border-white' 
                            : 'bg-background-light border-2 border-secondary/30'
                        }`}
                        style={{ 
                          left: `${(idx / (selectedSprint.steps.length + 1)) * 100}%`,
                          zIndex: 10
                        }}
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: idx === currentStep ? 1.2 : 1, opacity: 1 }}
                        transition={{ duration: 0.3, delay: 0.1 * idx }}
                      >
                        {idx <= currentStep && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ duration: 0.3, delay: 0.2 + 0.1 * idx }}
                          >
                            {idx < currentStep ? (
                              <CheckCircle className="w-2 h-2 text-white" />
                            ) : (
                              <div className="w-1 h-1 rounded-full bg-white" />
                            )}
                          </motion.div>
                        )}
                      </motion.div>
                    ))}
                    
                    {/* Shimmer effect */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                      style={{ width: '100%' }}
                      animate={{
                        x: ['-100%', '100%'],
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 2,
                        ease: "easeInOut"
                      }}
                    />
                  </div>
                  
                  {/* Step labels */}
                  <div className="flex justify-between mt-2">
                    <div className="text-xs text-secondary">Start</div>
                    <div className="text-xs text-secondary">Mastery</div>
                  </div>
                </motion.div>
                
                {/* Main Content Area - Enhanced Design */}
                <div className="bg-background-light/60 backdrop-blur-xl rounded-2xl border border-secondary/10 shadow-2xl overflow-hidden mb-8 relative">
                  {/* Decorative corner accents */}
                  <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-accent-blue/20 rounded-tl-2xl pointer-events-none" />
                  <div className="absolute top-0 right-0 w-16 h-16 border-t-2 border-r-2 border-accent-blue/20 rounded-tr-2xl pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-16 h-16 border-b-2 border-l-2 border-accent-blue/20 rounded-bl-2xl pointer-events-none" />
                  <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-accent-blue/20 rounded-br-2xl pointer-events-none" />
                
                  {/* Show Sprint Scenario first - Enhanced */}
                  {currentStep === 0 && !completionData && (
                    <motion.div
                      className="p-8"
                      key="scenario"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5 }}
                    >
                      <motion.div
                        className="bg-gradient-to-br from-accent-blue/10 to-background-light p-6 rounded-xl border border-accent-blue/20 mb-8 relative overflow-hidden"
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                      >
                        <motion.div 
                          className="absolute -top-10 -right-10 w-40 h-40 bg-gradient-primary opacity-10 rounded-full blur-3xl"
                          animate={{
                            scale: [1, 1.2, 1],
                            opacity: [0.1, 0.15, 0.1]
                          }}
                          transition={{
                            duration: 4,
                            repeat: Infinity,
                            ease: "easeInOut"
                          }}
                        />
                      
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 bg-gradient-primary rounded-lg">
                            <Rocket className="w-5 h-5 text-background" />
                          </div>
                          <h2 className="text-2xl font-bold">Mission Briefing</h2>
                        </div>
                        
                        <p className="text-xl text-primary mb-3 leading-relaxed">
                          {selectedSprint.scenario}
                        </p>
                        
                        <motion.div
                          className="mt-6 flex items-center text-accent-blue"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.5 }}
                        >
                          <Lightning className="w-4 h-4 mr-2" />
                          <span className="text-sm">Complete this sprint to earn {selectedSprint.xp_reward || 150} XP and level up your skills</span>
                        </motion.div>
                      </motion.div>

                      <motion.button 
                        className="bg-gradient-primary text-background px-8 py-4 rounded-xl font-medium hover:opacity-90 transition-all duration-300 flex items-center justify-center gap-2 group shadow-xl relative overflow-hidden w-full md:w-auto"
                        whileHover={{ 
                          scale: 1.03,
                          boxShadow: '0 0 30px rgba(0, 163, 255, 0.4)'
                        }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setCurrentStep(currentStep + 1)}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.4 }}
                      >
                        <motion.span
                          className="absolute inset-0 bg-white opacity-0"
                          initial={{ x: "-100%" }}
                          whileHover={{
                            x: "100%",
                            opacity: 0.2,
                            transition: { duration: 1 }
                          }}
                        />
                        Begin Sprint
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </motion.button>
                    </motion.div>
                  )}
                  
                  {/* Show Questions and Options - Enhanced with gamification */}
                  {currentStep > 0 && currentStep <= selectedSprint.steps.length && !completionData && currentStepData && (
                    <motion.div
                      className="p-8"
                      key={`question-${currentStep}`}
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -50 }}
                      transition={{ duration: 0.5 }}
                    >
                      <motion.div
                        className="relative mb-8"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div className="h-8 w-8 flex items-center justify-center rounded-full bg-gradient-primary text-background font-bold">
                            {currentStep}
                          </div>
                          <h2 className="text-2xl font-bold bg-gradient-primary text-transparent bg-clip-text">Level Challenge</h2>
                          <div className="ml-auto flex items-center gap-1 bg-accent-blue/10 text-accent-blue px-3 py-1 rounded-full text-sm">
                            <Star className="w-3 h-3" />
                            <span>+10 XP</span>
                          </div>
                        </div>
                        
                        <div className="text-xl mb-6 relative">
                          {currentStepData.question}
                        </div>
                        
                        <div className="absolute -bottom-3 -left-3 -right-3 h-px bg-gradient-to-r from-transparent via-accent-blue/30 to-transparent" />
                      </motion.div>
                      
                      {currentStepData.options && (
                        <div className="space-y-4">
                          {currentStepData.options.map((option, index) => (
                            <motion.div 
                              key={index}
                              className={`p-6 rounded-xl border-2 transition-all duration-300 cursor-pointer relative overflow-hidden ${
                                currentStepData.selectedOption === option.id 
                                  ? 'border-accent-blue bg-accent-blue/10 shadow-lg' 
                                  : 'border-secondary/10 hover:border-accent-blue/50 hover:bg-background/50'
                              }`}
                              onClick={() => handleOptionSelect(option.id)}
                              whileHover={{ y: -5, boxShadow: '0 10px 25px rgba(0, 163, 255, 0.15)' }}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.4, delay: 0.1 * index }}
                            >
                              {/* Animated gradient for selected option */}
                              {currentStepData.selectedOption === option.id && (
                                <motion.div 
                                  className="absolute inset-0 bg-gradient-to-r from-accent-blue/10 via-accent-blue/5 to-accent-blue/10 pointer-events-none"
                                  animate={{
                                    backgroundPosition: ['0% 0%', '100% 0%'],
                                  }}
                                  transition={{ 
                                    duration: 2,
                                    repeat: Infinity,
                                    repeatType: "mirror",
                                    ease: "linear"
                                  }}
                                  style={{
                                    backgroundSize: '200% 100%'
                                  }}
                                />
                              )}
                            
                              <div className="flex items-start gap-4 relative z-10">
                                <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                  currentStepData.selectedOption === option.id
                                    ? 'bg-gradient-primary text-background' 
                                    : 'border-2 border-secondary/40 text-secondary'
                                }`}>
                                  {currentStepData.selectedOption === option.id ? (
                                    <CheckCircle className="w-4 h-4" />
                                  ) : (
                                    <span className="text-sm font-bold">{String.fromCharCode(65 + index)}</span>
                                  )}
                                </div>
                                <div className="flex-1">
                                  <div className={`font-medium ${
                                    currentStepData.selectedOption === option.id ? 'text-accent-blue' : ''
                                  }`}>{option.text}</div>
                                  
                                  {/* Enhanced feedback with animation */}
                                  {currentStepData.selectedOption === option.id && currentStepData.feedback && (
                                    <motion.div
                                      className="mt-4 p-4 bg-gradient-to-br from-accent-blue/10 to-background border border-accent-blue/20 rounded-lg text-sm"
                                      initial={{ opacity: 0, height: 0, y: -10 }}
                                      animate={{ opacity: 1, height: 'auto', y: 0 }}
                                      transition={{ duration: 0.4 }}
                                    >
                                      <div className="flex items-start gap-2">
                                        <Lightbulb className="w-5 h-5 text-accent-blue flex-shrink-0 mt-1" />
                                        <div className="flex-1">{currentStepData.feedback}</div>
                                      </div>
                                    </motion.div>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      )}
                      
                      {/* Show loading indicator while submitting answer */}
                      {(submittingAnswer || isCompletingSprint) && (
                        <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm z-10">
                          <div className="text-center">
                            <motion.div 
                              className="w-12 h-12 border-4 border-accent-blue border-t-transparent rounded-full mx-auto mb-4"
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            />
                            <p className="text-xl text-secondary">{isCompletingSprint ? "Completing sprint..." : "Processing..."}</p>
                          </div>
                        </div>
                      )}
                      
                      {/* Navigation Buttons - Enhanced */}
                      <div className="flex items-center justify-between mt-8">
                        <motion.button 
                          className="flex items-center gap-2 px-6 py-3 rounded-lg border-2 border-secondary/20 hover:border-accent-blue hover:bg-background/50 transition-colors font-medium"
                          onClick={() => setCurrentStep(currentStep - 1)}
                          whileHover={{ x: -5 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <ArrowLeft className="w-5 h-5" />
                          Previous
                        </motion.button>
                        
                        {currentStep < selectedSprint.steps.length && (
                          <motion.button 
                            className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all duration-300 font-medium relative overflow-hidden ${
                              currentStepData.selectedOption !== undefined && !submittingAnswer
                                ? 'bg-gradient-primary text-background hover:opacity-90 shadow-lg' 
                                : 'bg-secondary/20 text-secondary cursor-not-allowed'
                            }`}
                            onClick={() => {
                              if (currentStepData.selectedOption !== undefined && !submittingAnswer) {
                                if (currentStep === selectedSprint.steps.length - 1) {
                                  setCurrentStep(currentStep + 1); // Move to reflection
                                } else {
                                  // If we're not at the end yet, just move to next step
                                  setCurrentStep(currentStep + 1);
                                }
                              }
                            }}
                            disabled={currentStepData.selectedOption === undefined || submittingAnswer}
                            whileHover={currentStepData.selectedOption !== undefined && !submittingAnswer ? { x: 5, scale: 1.05 } : {}}
                            whileTap={currentStepData.selectedOption !== undefined && !submittingAnswer ? { scale: 0.95 } : {}}
                          >
                            {currentStepData.selectedOption !== undefined && !submittingAnswer && (
                              <motion.span
                                className="absolute inset-0 bg-white opacity-0"
                                initial={{ x: "-100%" }}
                                whileHover={{
                                  x: "100%",
                                  opacity: 0.2,
                                  transition: { duration: 1 }
                                }}
                              />
                            )}
                            
                            Next
                            <ArrowRight className="w-5 h-5" />
                          </motion.button>
                        )}
                        
                        {/* Special button for last question to move to reflection */}
                        {currentStep === selectedSprint.steps.length - 1 && currentStepData.selectedOption !== undefined && (
                          <motion.button 
                            className="flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-primary text-background hover:opacity-90 transition-all duration-300 font-medium shadow-lg relative overflow-hidden"
                            onClick={() => setCurrentStep(currentStep + 1)}
                            disabled={submittingAnswer}
                            whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(0, 163, 255, 0.3)' }}
                            whileTap={{ scale: 0.95 }}
                          >
                            <motion.span
                              className="absolute inset-0 bg-white opacity-0"
                              initial={{ x: "-100%" }}
                              whileHover={{
                                x: "100%",
                                opacity: 0.2,
                                transition: { duration: 1 }
                              }}
                            />
                            Continue to Reflection
                            <ArrowRight className="w-5 h-5" />
                          </motion.button>
                        )}
                      </div>
                    </motion.div>
                  )}
                  
                  {/* Show Reflection Input after all questions - Enhanced */}
                  {currentStep > selectedSprint.steps.length && !completionData && (
                    <motion.div
                      className="p-8"
                      key="reflection"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5 }}
                    >
                      <motion.div 
                        className="bg-gradient-to-br from-accent-blue/20 to-purple-400/10 rounded-xl p-6 mb-6 relative overflow-hidden border border-accent-blue/20"
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                      >
                        <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-primary opacity-10 rounded-full blur-3xl" />
                        
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 bg-gradient-to-br from-accent-blue to-purple-400 rounded-lg">
                            <Sparkles className="w-5 h-5 text-background" />
                          </div>
                          <div>
                            <h2 className="text-2xl font-bold">Sprint Reflection</h2>
                            <p className="text-sm text-secondary">Final step to mastery</p>
                          </div>
                          <div className="ml-auto flex items-center gap-1 bg-gradient-primary text-background px-3 py-1 rounded-full text-sm">
                            <Award className="w-3 h-3" />
                            <span>+50 XP</span>
                          </div>
                        </div>
                        
                        <p className="text-secondary relative z-10">
                          Take a moment to reflect on what you've learned from this sprint and how you'll apply it to your work. 
                          This reflection helps solidify your learning and earns you extra XP.
                        </p>
                      </motion.div>
                      
                      <div className="mb-6">
                        <motion.div
                          className="relative"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.5, delay: 0.2 }}
                        >
                          <textarea
                            className="w-full p-4 bg-background border-2 border-secondary/20 rounded-xl focus:outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue/30 transition-colors resize-none h-48 shadow-inner"
                            placeholder="In this Skill Sprint, I learned that..."
                            value={reflectionText}
                            onChange={(e) => setReflectionText(e.target.value)}
                            disabled={submittingReflection}
                          />
                          
                          {/* Character count */}
                          <div className="absolute bottom-3 right-3 text-xs text-secondary">
                            {reflectionText.length} / 300 characters
                          </div>
                        </motion.div>
                      </div>
                      
                      <motion.button 
                        className={`flex items-center gap-2 px-8 py-4 rounded-xl font-medium transition-all duration-300 relative overflow-hidden ${
                          reflectionText.trim().length > 20 && !submittingReflection
                            ? 'bg-gradient-primary text-background hover:opacity-90 hover:shadow-glow shadow-lg' 
                            : 'bg-secondary/20 text-secondary cursor-not-allowed'
                        }`}
                        whileHover={reflectionText.trim().length > 20 && !submittingReflection ? { 
                          scale: 1.05, 
                          boxShadow: '0 0 25px rgba(0, 163, 255, 0.4)' 
                        } : {}}
                        whileTap={reflectionText.trim().length > 20 && !submittingReflection ? { scale: 0.95 } : {}}
                        onClick={handleSubmitReflection}
                        disabled={reflectionText.trim().length <= 20 || submittingReflection}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                      >
                        {reflectionText.trim().length > 20 && !submittingReflection && (
                          <motion.span
                            className="absolute inset-0 bg-white opacity-0"
                            initial={{ x: "-100%" }}
                            whileHover={{
                              x: "100%",
                              opacity: 0.2,
                              transition: { duration: 1 }
                            }}
                          />
                        )}
                      
                        {submittingReflection ? (
                          <>
                            <Loader className="w-5 h-5 animate-spin" />
                            <span>Submitting...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-5 h-5" />
                            <span>Complete Sprint</span>
                          </>
                        )}
                      </motion.button>
                    </motion.div>
                  )}
                </div>
              </div>
            </AnimatePresence>
          ) : (
            <div>
              {/* Sprint Selection UI - Enhanced for gamification */}
              {/* Enhanced Header with Level Progress Bar */}
              <motion.div
                className="text-center mb-16"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
              >
                <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-primary text-transparent bg-clip-text">
                  Skill Sprints
                </h1>
                <p className="text-xl text-secondary max-w-3xl mx-auto mb-8">
                  Level up your product skills through immersive challenges and earn rewards
                </p>
                
                {/* Enhanced User Progress Stats - Gamified */}
                <div className="max-w-4xl mx-auto bg-background-light/40 backdrop-blur-xl border border-accent-blue/20 rounded-xl p-6 shadow-lg relative overflow-hidden">
                  {/* Background decoration */}
                  <motion.div
                    className="absolute -top-20 -right-20 w-60 h-60 bg-gradient-primary opacity-10 rounded-full blur-3xl"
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
                  
                  <div className="relative z-10">
                    {/* Level indicator */}
                    <motion.div 
                      className="mb-6 max-w-md mx-auto"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.2 }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-accent-blue font-medium">Level {Math.floor(userProgress.totalXp / 500) + 1}</span>
                        <span className="text-sm text-secondary">
                          {userProgress.totalXp % 500}/{500} XP to Next Level
                        </span>
                      </div>
                      <div className="h-2 bg-background-light rounded-full overflow-hidden relative">
                        <motion.div 
                          className="h-full bg-gradient-primary absolute left-0 top-0 bottom-0"
                          initial={{ width: 0 }}
                          animate={{ width: `${(userProgress.totalXp % 500) / 500 * 100}%` }}
                          transition={{ duration: 1, delay: 0.3 }}
                        />
                        
                        {/* Shimmer effect */}
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                          animate={{
                            x: ['-100%', '100%'],
                          }}
                          transition={{
                            repeat: Infinity,
                            duration: 2,
                            ease: "easeInOut"
                          }}
                        />
                      </div>
                    </motion.div>
                    
                    {/* Stats cards with enhanced visuals */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                      <motion.div
                        className="flex-1 flex items-center gap-4 bg-gradient-to-br from-accent-blue/10 to-background-light/30 p-4 rounded-lg border border-accent-blue/20"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4, delay: 0.4 }}
                        whileHover={{ y: -3, boxShadow: '0 10px 25px rgba(0, 163, 255, 0.15)' }}
                      >
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-blue to-blue-600 flex items-center justify-center text-white shadow-lg">
                          <Trophy className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="text-2xl font-bold">{userProgress.completedSprints}</div>
                          <div className="text-xs text-secondary">Sprints Completed</div>
                        </div>
                      </motion.div>
                      
                      <motion.div
                        className="flex-1 flex items-center gap-4 bg-gradient-to-br from-purple-400/10 to-background-light/30 p-4 rounded-lg border border-purple-400/20"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4, delay: 0.5 }}
                        whileHover={{ y: -3, boxShadow: '0 10px 25px rgba(147, 51, 234, 0.15)' }}
                      >
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white shadow-lg">
                          <Star className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="text-2xl font-bold">{userProgress.totalXp}</div>
                          <div className="text-xs text-secondary">Total XP</div>
                        </div>
                      </motion.div>
                      
                      <motion.div
                        className="flex-1 flex items-center gap-4 bg-gradient-to-br from-red-400/10 to-background-light/30 p-4 rounded-lg border border-red-400/20"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4, delay: 0.6 }}
                        whileHover={{ y: -3, boxShadow: '0 10px 25px rgba(239, 68, 68, 0.15)' }}
                      >
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-400 to-orange-400 flex items-center justify-center text-white shadow-lg relative">
                          <Flame className="w-6 h-6" />
                          {userProgress.currentStreak > 0 && (
                            <motion.div
                              className="absolute -top-2 -right-2 bg-white text-red-500 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold"
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{ duration: 1.5, repeat: Infinity }}
                            >
                              {userProgress.currentStreak}
                            </motion.div>
                          )}
                        </div>
                        <div>
                          <div className="flex items-center">
                            <span className="text-2xl font-bold">{userProgress.currentStreak}</span>
                            {userProgress.currentStreak > 1 && (
                              <motion.span 
                                className="ml-2 text-xs text-red-400 font-medium"
                                animate={{ opacity: [0.7, 1, 0.7] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                              >
                                🔥 Streak
                              </motion.span>
                            )}
                          </div>
                          <div className="text-xs text-secondary">Day Streak</div>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </div>
              </motion.div>
              
              {/* Enhanced Loading state with animation */}
              {loading && !error && (
                <div className="flex flex-col items-center justify-center py-16">
                  <motion.div
                    className="w-20 h-20 relative"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                  >
                    <motion.div 
                      className="absolute inset-0 rounded-full border-4 border-accent-blue/30"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    />
                    <motion.div 
                      className="absolute inset-2 rounded-full border-4 border-t-accent-blue border-r-transparent border-b-transparent border-l-transparent"
                      animate={{ rotate: -720 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    />
                    <motion.div
                      className="absolute inset-0 flex items-center justify-center"
                      animate={{ scale: [0.8, 1, 0.8] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <Rocket className="w-8 h-8 text-accent-blue" />
                    </motion.div>
                  </motion.div>
                  <motion.p 
                    className="mt-6 text-accent-blue font-medium bg-accent-blue/10 px-4 py-2 rounded-full"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  >
                    Loading your skill sprints...
                  </motion.p>
                </div>
              )}
              
              {/* Enhanced Horizontal Sprint Cards Carousel with Game-like Design */}
              {!loading && availableSprints.length > 0 && !error && (
                <div className="relative mb-20">
                  <motion.div 
                    className="flex items-center justify-between mb-8"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 flex items-center justify-center rounded-full bg-gradient-primary text-background shadow-lg">
                        <Gift className="w-4 h-4" />
                      </div>
                      <h2 className="text-2xl font-bold bg-gradient-primary text-transparent bg-clip-text">Available Challenges</h2>
                    </div>
                    
                    <div className="text-sm text-secondary">
                      Earn up to <span className="text-accent-blue font-bold">{availableSprints.reduce((sum, sprint) => sum + (sprint.xp_reward || 150), 0)} XP</span> total
                    </div>
                  </motion.div>

                  {/* Carousel Navigation Buttons */}
                  <div className="absolute top-1/2 left-0 right-0 flex justify-between items-center transform -translate-y-1/2 pointer-events-none z-20 px-2 md:px-8">
                    <motion.button
                      className={`bg-background/80 backdrop-blur-sm border border-secondary/20 rounded-full p-3 shadow-lg pointer-events-auto ${
                        activeCardIndex === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gradient-primary hover:text-background hover:border-transparent'
                      }`}
                      whileHover={activeCardIndex > 0 ? { scale: 1.1 } : {}}
                      whileTap={activeCardIndex > 0 ? { scale: 0.9 } : {}}
                      onClick={handlePrev}
                      disabled={activeCardIndex === 0}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </motion.button>
                    
                    <motion.button
                      className={`bg-background/80 backdrop-blur-sm border border-secondary/20 rounded-full p-3 shadow-lg pointer-events-auto ${
                        activeCardIndex === availableSprints.length - 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gradient-primary hover:text-background hover:border-transparent'
                      }`}
                      whileHover={activeCardIndex < availableSprints.length - 1 ? { scale: 1.1 } : {}}
                      whileTap={activeCardIndex < availableSprints.length - 1 ? { scale: 0.9 } : {}}
                      onClick={handleNext}
                      disabled={activeCardIndex === availableSprints.length - 1}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ChevronRight className="w-6 h-6" />
                    </motion.button>
                  </div>

                  {/* Enhanced Horizontal Scroll Container */}
                  <div className="relative">
                    {/* Left Gradient Shadow */}
                    <div className={`absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none ${
                      activeCardIndex === 0 ? 'opacity-0' : 'opacity-100'
                    }`} />
                    
                    {/* Right Gradient Shadow */}
                    <div className={`absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none ${
                      activeCardIndex === availableSprints.length - 1 ? 'opacity-0' : 'opacity-100'
                    }`} />
                    
                    {/* Enhanced Snap Scroll Container */}
                    <div 
                      ref={carouselRef}
                      className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-10"
                      style={{
                        scrollSnapType: 'x mandatory',
                        WebkitOverflowScrolling: 'touch'
                      }}
                    >
                      {availableSprints.map((sprint, index) => (
                        <motion.div
                          key={sprint.id}
                          className="min-w-full sm:min-w-[80%] md:min-w-[60%] lg:min-w-[40%] px-4 snap-center flex"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.5, delay: index === 0 ? 0.1 : 0 }}
                        >
                          <motion.div 
                            className={`w-full rounded-2xl overflow-hidden relative group transition-all duration-500 ${
                              sprint.locked
                                ? 'border-2 border-secondary/20 bg-background/40 text-secondary/70'
                                : sprint.completed
                                ? 'border-none shadow-xl bg-gradient-to-br from-green-400/20 to-accent-blue/10'
                                : 'border-none shadow-xl bg-gradient-to-br from-accent-blue/20 to-background-light/60'
                            } ${activeCardIndex === index ? 'scale-105 shadow-2xl' : 'scale-95'}`}
                            whileHover={!sprint.locked ? { 
                              scale: 1.02,
                              boxShadow: '0 20px 50px rgba(0, 163, 255, 0.2)'
                            } : {}}
                            transition={{ duration: 0.3 }}
                            onClick={() => {
                              if (!sprint.locked) {
                                handleStartSprint(sprint.id);
                              }
                            }}
                          >
                            {/* Status indicators */}
                            {sprint.is_featured && !sprint.completed && !sprint.locked && (
                              <div className="absolute top-4 left-4 bg-gradient-primary text-background px-4 py-2 rounded-full text-sm font-bold z-10 flex items-center gap-2">
                                <Flame className="w-4 h-4" />
                                <span>Featured Challenge</span>
                              </div>
                            )}
                            {sprint.completed && (
                              <motion.div 
                                className="absolute top-4 left-4 bg-gradient-to-r from-green-400 to-accent-blue text-background px-4 py-2 rounded-full text-sm font-bold z-10 flex items-center gap-2"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", stiffness: 500, damping: 20 }}
                              >
                                <Trophy className="w-4 h-4" />
                                <span>Completed</span>
                              </motion.div>
                            )}
                            {sprint.locked && (
                              <div className="absolute inset-0 bg-background/40 backdrop-blur-sm flex flex-col items-center justify-center z-20">
                                <motion.div
                                  className="w-20 h-20 rounded-full bg-secondary/10 flex items-center justify-center mb-4"
                                  animate={{ 
                                    boxShadow: ['0 0 0 0 rgba(161, 161, 170, 0)', '0 0 0 10px rgba(161, 161, 170, 0.1)', '0 0 0 0 rgba(161, 161, 170, 0)'] 
                                  }}
                                  transition={{ duration: 2, repeat: Infinity }}
                                >
                                  <Lock className="w-10 h-10 text-secondary" />
                                </motion.div>
                                <motion.div
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ duration: 0.5, delay: 0.3 }}
                                >
                                  <p className="text-xl font-bold text-secondary mb-2">Coming Soon</p>
                                  <p className="text-sm text-secondary/70 px-8 text-center">Complete current challenges to unlock</p>
                                </motion.div>
                              </div>
                            )}
                            
                            {/* Enhanced Card Header with Difficulty Badge */}
                            <div className="aspect-video bg-gradient-to-br from-background/30 to-background/10 relative overflow-hidden">
                              {/* Abstract background pattern */}
                              <div className="absolute inset-0">
                                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-accent-blue/20 to-background/0"></div>
                                <motion.div
                                  className="absolute top-1/4 left-1/4 w-1/2 h-1/2 rounded-full bg-accent-blue/20 blur-xl"
                                  animate={{
                                    x: [0, 50, 0],
                                    y: [0, 30, 0],
                                  }}
                                  transition={{
                                    duration: 8,
                                    repeat: Infinity,
                                    ease: "easeInOut"
                                  }}
                                />
                                
                                {/* Particle effects */}
                                {!sprint.locked && Array.from({ length: 5 }).map((_, i) => (
                                  <motion.div
                                    key={i}
                                    className="absolute w-1 h-1 bg-accent-blue rounded-full opacity-60"
                                    style={{
                                      top: `${20 + (i * 10)}%`,
                                      left: `${20 + (i * 10)}%`,
                                    }}
                                    animate={{
                                      y: [0, -20, 0],
                                      opacity: [0.2, 0.6, 0.2],
                                    }}
                                    transition={{
                                      duration: 3 + i,
                                      repeat: Infinity,
                                      ease: "easeInOut",
                                      delay: i * 0.5
                                    }}
                                  />
                                ))}
                              </div>
                              
                              {/* Sprint icon */}
                              <div className="absolute inset-0 flex flex-col items-center justify-center">
                                {/* Difficulty badge */}
                                <motion.div 
                                  className={`absolute top-4 right-4 ${
                                    sprint.locked ? 'bg-secondary/20 text-secondary' :
                                    sprint.difficulty === 'Beginner' ? 'bg-green-400/20 text-green-400' :
                                    sprint.difficulty === 'Advanced' ? 'bg-red-400/20 text-red-400' :
                                    'bg-accent-blue/20 text-accent-blue'
                                  } px-3 py-1 rounded-full text-xs font-medium`}
                                  initial={{ opacity: 0, scale: 0.5 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ duration: 0.3, delay: 0.2 }}
                                >
                                  {sprint.difficulty || 'Intermediate'}
                                </motion.div>
                                
                                {/* Level indicator */}
                                <motion.div
                                  className="text-sm font-bold mb-3 bg-background/30 backdrop-blur-sm px-3 py-1 rounded-full text-secondary"
                                  initial={{ opacity: 0, y: -10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ duration: 0.3, delay: 0.1 }}
                                >
                                  LEVEL {index + 1}
                                </motion.div>
                                
                                <motion.div
                                  className={`w-24 h-24 rounded-full ${
                                    sprint.locked 
                                      ? 'bg-secondary/20' 
                                      : sprint.completed
                                      ? 'bg-gradient-to-br from-green-400 to-accent-blue'
                                      : 'bg-gradient-primary'
                                  } bg-opacity-80 flex items-center justify-center relative`}
                                  animate={!sprint.locked ? {
                                    boxShadow: [
                                      '0 0 20px rgba(0, 163, 255, 0.3)',
                                      '0 0 40px rgba(0, 163, 255, 0.5)',
                                      '0 0 20px rgba(0, 163, 255, 0.3)'
                                    ]
                                  } : {}}
                                  transition={{
                                    duration: 4,
                                    repeat: Infinity,
                                    ease: "easeInOut"
                                  }}
                                >
                                  {/* For completed sprints, show a trophy */}
                                  {sprint.completed ? (
                                    <Trophy className="w-12 h-12 text-white" />
                                  ) : sprint.tags && sprint.tags.some(tag => tag.includes('Priorit')) ? (
                                    <Target className={`w-12 h-12 ${sprint.locked ? 'text-secondary' : 'text-white'}`} />
                                  ) : sprint.tags && sprint.tags.some(tag => tag.includes('Research')) ? (
                                    <Users className={`w-12 h-12 ${sprint.locked ? 'text-secondary' : 'text-white'}`} />
                                  ) : sprint.tags && sprint.tags.some(tag => tag.includes('Metric')) ? (
                                    <LineChart className={`w-12 h-12 ${sprint.locked ? 'text-secondary' : 'text-white'}`} />
                                  ) : (
                                    <Brain className={`w-12 h-12 ${sprint.locked ? 'text-secondary' : 'text-white'}`} />
                                  )}
                                  
                                  {/* Animated glow for active cards */}
                                  {!sprint.locked && !sprint.completed && (
                                    <motion.div
                                      className="absolute -inset-3 border-4 border-white/30 rounded-full"
                                      animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.5, 0.2] }}
                                      transition={{ duration: 2, repeat: Infinity }}
                                    />
                                  )}
                                </motion.div>
                                
                                {/* XP Reward Badge */}
                                <motion.div
                                  className="mt-3 bg-background/40 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1"
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ duration: 0.3, delay: 0.2 }}
                                >
                                  <Star className="w-3 h-3 text-yellow-400" />
                                  <span className={`text-xs font-bold ${sprint.locked ? 'text-secondary/70' : 'text-yellow-400'}`}>
                                    {sprint.xp_reward || 150} XP
                                  </span>
                                </motion.div>
                              </div>
                            </div>
                            
                            <div className="p-6">
                              <h3 className={`text-2xl font-bold mb-3 ${sprint.locked ? 'text-secondary/70' : 'text-primary'}`}>
                                {sprint.title}
                              </h3>
                              
                              <p className={`text-sm mb-6 line-clamp-2 ${sprint.locked ? 'text-secondary/50' : 'text-secondary'}`}>
                                {sprint.description}
                              </p>
                              
                              <div className="flex flex-wrap gap-2 mb-6">
                                {sprint.tags && sprint.tags.slice(0, 3).map((tag, tagIndex) => (
                                  <span 
                                    key={tagIndex} 
                                    className={`px-3 py-1 rounded-full text-xs ${
                                      sprint.locked 
                                        ? 'bg-secondary/10 text-secondary/50' 
                                        : 'bg-accent-blue/10 text-accent-blue'
                                    }`}
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                              
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-xs text-secondary">
                                  {sprint.completed ? (
                                    <div className="flex items-center gap-1 text-green-400">
                                      <CheckCircle className="w-3 h-3" />
                                      <span>Mastered</span>
                                    </div>
                                  ) : sprint.locked ? (
                                    <div className="flex items-center gap-1">
                                      <Lock className="w-3 h-3" />
                                      <span>Locked</span>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-1 text-accent-blue">
                                      <Sparkles className="w-3 h-3" />
                                      <span>Ready to play</span>
                                    </div>
                                  )}
                                </div>
                                
                                {/* Enhanced button with animation */}
                                <motion.button 
                                  className={`flex items-center gap-1 px-4 py-2 rounded-lg transition-all duration-300 ${
                                    sprint.locked
                                      ? 'bg-secondary/10 text-secondary/70 cursor-not-allowed'
                                      : sprint.completed
                                      ? 'bg-gradient-to-r from-green-400 to-accent-blue text-background'
                                      : 'bg-gradient-primary text-background'
                                  }`}
                                  whileHover={!sprint.locked ? { scale: 1.05 } : {}}
                                  whileTap={!sprint.locked ? { scale: 0.95 } : {}}
                                >
                                  <span className="font-medium">
                                    {sprint.locked 
                                      ? 'Locked' 
                                      : sprint.completed 
                                      ? 'Play Again' 
                                      : 'Start Challenge'}
                                  </span>
                                  {!sprint.locked && (
                                    <motion.div
                                      animate={{ x: [0, 3, 0] }}
                                      transition={{ 
                                        duration: 1, 
                                        repeat: Infinity, 
                                        repeatType: 'mirror' 
                                      }}
                                    >
                                      <ChevronRight className="w-4 h-4" />
                                    </motion.div>
                                  )}
                                </motion.button>
                              </div>
                            </div>
                            
                            {/* Decorative corner accents for active card */}
                            {activeCardIndex === index && (
                              <>
                                <motion.div
                                  className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-accent-blue/50 rounded-tl-2xl pointer-events-none"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  transition={{ duration: 0.3 }}
                                />
                                <motion.div
                                  className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-accent-blue/50 rounded-tr-2xl pointer-events-none"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  transition={{ duration: 0.3 }}
                                />
                                <motion.div
                                  className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-accent-blue/50 rounded-bl-2xl pointer-events-none"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  transition={{ duration: 0.3 }}
                                />
                                <motion.div
                                  className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-accent-blue/50 rounded-br-2xl pointer-events-none"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  transition={{ duration: 0.3 }}
                                />
                              </>
                            )}
                          </motion.div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Enhanced Scroll Indicators with animation */}
                  <motion.div 
                    className="flex justify-center gap-2 mt-8"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.7 }}
                  >
                    {availableSprints.map((_, index) => (
                      <motion.button
                        key={index}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          activeCardIndex === index 
                            ? 'bg-gradient-primary w-10' 
                            : 'bg-secondary/20 w-2 hover:bg-secondary/40'
                        }`}
                        onClick={() => scrollToCard(index)}
                        whileHover={{ scale: 1.2 }}
                        whileTap={{ scale: 0.9 }}
                        aria-label={`Go to sprint ${index + 1}`}
                      />
                    ))}
                  </motion.div>
                </div>
              )}
              
              {/* Enhanced empty state when no sprints are available */}
              {!loading && availableSprints.length === 0 && !error && (
                <motion.div
                  className="text-center py-16 px-6 rounded-2xl border-2 border-secondary/20 bg-background-light/20 backdrop-blur-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6 }}
                >
                  <motion.div
                    className="mx-auto w-24 h-24 rounded-full bg-secondary/5 flex items-center justify-center mb-6"
                    animate={{ 
                      boxShadow: ['0 0 0 0 rgba(161, 161, 170, 0)', '0 0 0 10px rgba(161, 161, 170, 0.1)', '0 0 0 0 rgba(161, 161, 170, 0)'] 
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <LightbulbOff className="w-12 h-12 text-secondary/30" />
                  </motion.div>
                  
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                  >
                    <h2 className="text-2xl font-bold mb-2">No Skill Sprints Available</h2>
                    <p className="text-secondary mb-6 max-w-lg mx-auto">
                      We're working on creating new skill sprints for you. Check back soon!
                    </p>
                  </motion.div>
                  
                  <motion.button
                    className="bg-accent-blue/10 text-accent-blue px-6 py-3 rounded-xl font-medium hover:bg-accent-blue/20 transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleRetry}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                  >
                    <RefreshCcw className="w-4 h-4 mr-2 inline-block" />
                    Refresh Sprints
                  </motion.button>
                </motion.div>
              )}
            </div>
          )}

          {/* Subscription Gate Modal */}
          <AnimatePresence>
            {showSubscriptionGate && (
              <SubscriptionGate
                title="Upgrade to Access Skill Sprints"
                description="You've reached your monthly skill sprint limit. Upgrade to Pro or Team for unlimited access to our comprehensive learning challenges."
                feature="sprints"
                currentPlan={user?.plan || 'free'}
                usageInfo={usageLimits?.sprints}
                onClose={() => setShowSubscriptionGate(false)}
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Enhanced Completion Modal with Gamification */}
      <AnimatePresence>
        {showCompletedModal && completionData && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCompletedModal(false)}
          >
            <motion.div
              className="bg-background rounded-2xl w-full max-w-2xl border-2 border-accent-blue/30 relative overflow-hidden"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Animated background effects */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <motion.div
                  className="absolute top-0 left-1/4 w-1/2 h-60 bg-gradient-primary opacity-20 blur-3xl rounded-full"
                  animate={{
                    y: [0, 30, 0],
                    opacity: [0.1, 0.2, 0.1]
                  }}
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
                
                {/* Particle effects */}
                {Array.from({ length: 20 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-1 h-1 bg-accent-blue rounded-full opacity-60"
                    style={{
                      top: `${Math.random() * 100}%`,
                      left: `${Math.random() * 100}%`,
                    }}
                    animate={{
                      y: [0, -Math.random() * 100 - 50],
                      opacity: [0, 0.8, 0],
                    }}
                    transition={{
                      duration: 2 + Math.random() * 2,
                      repeat: Infinity,
                      ease: "easeOut",
                      delay: Math.random() * 2
                    }}
                  />
                ))}
              </div>
              
              <button 
                onClick={() => setShowCompletedModal(false)}
                className="absolute top-4 right-4 p-2 rounded-full bg-background/60 hover:bg-background-light backdrop-blur-sm transition-colors z-10"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="relative z-10 p-8 text-center">
                <motion.div
                  className="w-24 h-24 rounded-full bg-gradient-primary mx-auto flex items-center justify-center mb-8"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ 
                    type: "spring",
                    stiffness: 260,
                    damping: 20
                  }}
                >
                  <Trophy className="w-12 h-12 text-white" />
                </motion.div>
                
                <motion.div 
                  className="flex flex-col items-center gap-1"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                >
                  <h2 className="text-3xl font-bold bg-gradient-primary text-transparent bg-clip-text">
                    Challenge Complete!
                  </h2>
                  <p className="text-secondary mb-6">
                    You've mastered this skill sprint and earned rewards
                  </p>
                </motion.div>
                
                <motion.div
                  className="bg-gradient-to-br from-accent-blue/10 to-background-light p-6 rounded-xl border border-accent-blue/20 mb-6 flex flex-col items-center"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                >
                  <motion.div
                    className="text-3xl font-bold text-accent-blue mb-2 flex items-center gap-2"
                    animate={{ 
                      scale: [1, 1.1, 1],
                      textShadow: [
                        '0 0 10px rgba(0, 163, 255, 0.3)',
                        '0 0 20px rgba(0, 163, 255, 0.6)',
                        '0 0 10px rgba(0, 163, 255, 0.3)'
                      ]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Star className="w-6 h-6 text-yellow-400" />
                    +{completionData.xp_earned || 150} XP
                  </motion.div>
                  
                  <div className="text-secondary text-sm mb-4">Added to your profile</div>
                  
                  <div className="w-full h-2 bg-background-light rounded-full overflow-hidden mb-4">
                    <motion.div 
                      className="h-full bg-gradient-primary"
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 1.5, delay: 0.8 }}
                    />
                  </div>
                  
                  {/* New gamified elements */}
                  <div className="flex gap-6 justify-center">
                    <div className="text-center">
                      <div className="text-xs text-secondary mb-1">Streak</div>
                      <div className="flex items-center gap-1 text-red-400">
                        <Flame className="w-4 h-4" />
                        <span className="font-bold">{userProgress.currentStreak + 1} days</span>
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs text-secondary mb-1">Mastery</div>
                      <div className="flex items-center gap-1 text-accent-blue">
                        <CheckCircle className="w-4 h-4" />
                        <span className="font-bold">{userProgress.completedSprints + 1}/{availableSprints.length}</span>
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs text-secondary mb-1">Level</div>
                      <div className="flex items-center gap-1 text-purple-400">
                        <Sparkles className="w-4 h-4" />
                        <span className="font-bold">{Math.floor((userProgress.totalXp + (completionData.xp_earned || 150)) / 500) + 1}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
                
                {completionData.message && (
                  <motion.div 
                    className="bg-gradient-to-br from-background-light to-background p-4 rounded-xl border border-secondary/10 mb-6 text-left"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.7 }}
                  >
                    <div className="flex gap-3">
                      <div className="p-2 rounded-lg bg-accent-blue/10 h-fit">
                        <Brain className="w-5 h-5 text-accent-blue" />
                      </div>
                      <div className="text-secondary">
                        {completionData.message}
                      </div>
                    </div>
                  </motion.div>
                )}
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <motion.button
                    className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-primary text-background font-medium hover:opacity-90 transition-colors shadow-lg relative overflow-hidden"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.8 }}
                    onClick={() => {
                      resetSprint();
                      setShowCompletedModal(false);
                    }}
                    whileHover={{ scale: 1.05, boxShadow: '0 0 25px rgba(0, 163, 255, 0.3)' }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <motion.span
                      className="absolute inset-0 bg-white opacity-0"
                      initial={{ x: "-100%" }}
                      whileHover={{
                        x: "100%",
                        opacity: 0.2,
                        transition: { duration: 1 }
                      }}
                    />
                    <CheckCircle className="w-5 h-5" />
                    Continue Your Journey
                  </motion.button>
                  
                  <motion.button
                    className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl border-2 border-secondary/20 hover:border-accent-blue hover:bg-accent-blue/5 font-medium transition-colors"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.9 }}
                    onClick={() => {
                      // Download certificate functionality would go here
                      alert('Certificate download feature coming soon!');
                    }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Download className="w-5 h-5" />
                    Download Certificate
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default SkillSprints;