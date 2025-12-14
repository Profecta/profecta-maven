import { useState, useEffect, useCallback } from 'react';
import { SkillSprintAPI, SprintCertificate } from '../lib/skill-sprint-api';
import { useSupabase } from '../components/SupabaseProvider';
import { AIOrchestrator } from '../lib/ai/orchestrator';

// Sprint types
export interface SprintOption {
  id: number;
  text: string;
  feedback?: string;
}

export interface SprintStep {
  id: number;
  question: string;
  context?: string;
  options: SprintOption[];
  selectedOption?: number;
  feedback?: string;
}

export interface Sprint {
  id: string;
  title: string;
  scenario: string;
  skillFocus: string[];
  steps: SprintStep[];
  completed: boolean;
}

// Helper function for fallback feedback
const getFallbackFeedback = (question: string, answer: string): string => {
  const lowerQuestion = question.toLowerCase();
  const lowerAnswer = answer.toLowerCase();

  if (lowerQuestion.includes('priorit')) {
    return `Good thinking on prioritization! Consider how your choice of "${answer}" aligns with user value and business impact. In real scenarios, you'd want to validate this with data and stakeholder input.`;
  } else if (lowerQuestion.includes('metric') || lowerQuestion.includes('measure')) {
    return `Your choice of "${answer}" shows understanding of measurement needs. Remember to consider both leading and lagging indicators, and ensure your metrics drive the right behaviors.`;
  } else if (lowerQuestion.includes('user') || lowerQuestion.includes('customer')) {
    return `User-focused thinking is crucial! Your answer "${answer}" demonstrates consideration for user needs. Think about how you'd validate this assumption with user research.`;
  } else {
    return `Your response "${answer}" shows good product thinking. Consider the broader context of user needs, business objectives, and technical constraints when making product decisions.`;
  }
};

// Sprint state management hook
export const useSkillSprints = (userId: string, sprintId?: string) => {
  const { user } = useSupabase();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aiOrchestrator] = useState(() => {
    try {
      return new AIOrchestrator();
    } catch (error) {
      console.error('❌ [SKILL SPRINTS] Failed to initialize AI Orchestrator:', error);
      return null;
    }
  });
  const [availableSprints, setAvailableSprints] = useState<any[]>([]);
  const [selectedSprint, setSelectedSprint] = useState<Sprint | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [sessionId, setSessionId] = useState<string>('');
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [reflection, setReflectionState] = useState('');
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [submittingReflection, setSubmittingReflection] = useState(false);
  const [completionData, setCompletionData] = useState<any>(null);
  const [userProgress, setUserProgress] = useState<{
    completedSprints: number;
    totalXp: number;
    currentStreak: number;
  }>({
    completedSprints: 0,
    totalXp: 0,
    currentStreak: 0
  });
  
  // New state variables for completion flow
  const [reflectionPrompt, setReflectionPrompt] = useState<string>('');
  const [certificateData, setCertificateData] = useState<SprintCertificate | null>(null);
  const [showReflectionScreen, setShowReflectionScreen] = useState(false);
  const [showCertificateScreen, setShowCertificateScreen] = useState(false);
  const [isCompletingSprint, setIsCompletingSprint] = useState(false);

  // Load available sprints
  const loadSprints = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Initialize API with user ID (from props or auth context)
      await SkillSprintAPI.initializeUser(userId);

      // Fetch sprints and user progress in parallel
      const [sprintsData, progressData] = await Promise.all([
        SkillSprintAPI.getSprints(),
        SkillSprintAPI.getUserProgress()
      ]);

      // Check completion status for each sprint
      const sprintsWithStatus = await Promise.all(
        sprintsData.map(async (sprint) => {
          const completed = await SkillSprintAPI.hasCompletedSprint(sprint.id);
          // Calculate if sprint is locked (future weeks)
          const currentWeek = Math.ceil(new Date().getDate() / 7);
          const locked = (sprint.week || 1) > currentWeek;
          
          return { ...sprint, completed, locked };
        })
      );

      setAvailableSprints(sprintsWithStatus);
      setUserProgress(progressData);
    } catch (err) {
      console.error('❌ [SPRINTS HOOK] Failed to load sprints:', err);
      setError('Failed to load skill sprints. Please try again later.');
      
      // Set fallback sprints
      setAvailableSprints([
        {
          id: 'sprint_reference_001',
          title: 'Product Prioritization',
          description: 'Learn to prioritize features effectively',
          difficulty: 'Intermediate',
          tags: ['Prioritization', 'Decision Making'],
          is_featured: true,
          completed: false,
          locked: false
        }
      ]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Start a specific sprint
  const startSprint = useCallback(async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      setCurrentStep(0);
      setUserAnswers([]);
      
      // Generate a session ID
      const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      setSessionId(newSessionId);
      
      // Start the sprint using the API
      const sprintData = await SkillSprintAPI.startSprint(id);
      
      if (!sprintData) {
        throw new Error('Failed to load sprint data');
      }
      
      // Transform API response to our Sprint format
      const formattedSprint: Sprint = {
        id: sprintData.id,
        title: sprintData.title || 'Skill Sprint Challenge',
        scenario: sprintData.scenario,
        skillFocus: Array.isArray(sprintData.skills_tagged) 
          ? sprintData.skills_tagged 
          : typeof sprintData.skills_tagged === 'string'
            ? [sprintData.skills_tagged] : [],
        steps: [],
        completed: false
      };
      
      // Process steps with better error handling
      if (Array.isArray(sprintData.steps)) {
        formattedSprint.steps = sprintData.steps.map((step, stepIndex) => {
          try {
            // Ensure step has required properties
            if (!step || typeof step !== 'object') {
              console.warn(`⚠️ [SPRINTS HOOK] Invalid step at index ${stepIndex}, using default`);
              return {
                id: stepIndex + 1,
                question: `Question ${stepIndex + 1}`,
                options: [
                  { id: 0, text: 'Option A' },
                  { id: 1, text: 'Option B' },
                  { id: 2, text: 'Option C' },
                  { id: 3, text: 'Option D' }
                ]
              };
            }
            
            // Format step ID
            const stepId = typeof step.id === 'number' 
              ? step.id 
              : typeof step.id === 'string' && !isNaN(parseInt(step.id)) 
                ? parseInt(step.id) 
                : stepIndex + 1;
            
            // Process options with better error handling
            let formattedOptions = [];
            if (Array.isArray(step.options)) {
              formattedOptions = step.options.map((opt, optIndex) => {
                if (typeof opt === 'string') {
                  return { id: optIndex, text: opt };
                } else if (opt && typeof opt === 'object') {
                  return { 
                    id: typeof opt.id === 'number' ? opt.id : optIndex, 
                    text: opt.text || `Option ${optIndex + 1}`
                  };
                } else {
                  return { id: optIndex, text: `Option ${optIndex + 1}` };
                }
              });
            } else {
              // Create default options if none exist
              formattedOptions = [
                { id: 0, text: 'Option A' },
                { id: 1, text: 'Option B' },
                { id: 2, text: 'Option C' },
                { id: 3, text: 'Option D' }
              ];
            }
            
            return {
              id: stepId,
              question: step.question || `Question ${stepIndex + 1}`,
              context: step.context || undefined,
              options: formattedOptions
            };
          } catch (stepError) {
            console.error(`❌ [SPRINTS HOOK] Error processing step ${stepIndex}:`, stepError);
            return {
              id: stepIndex + 1,
              question: `Question ${stepIndex + 1}`,
              options: [
                { id: 0, text: 'Option A' },
                { id: 1, text: 'Option B' },
                { id: 2, text: 'Option C' },
                { id: 3, text: 'Option D' }
              ]
            };
          }
        });
      }
      
      // Ensure there are at least 3 questions
      if (formattedSprint.steps.length < 3) {
        console.warn(`⚠️ [SPRINTS HOOK] Sprint has fewer than 3 steps (${formattedSprint.steps.length}), adding default questions`);
        
        const defaultQuestions = [
          {
            id: 1,
            question: `What approach would you take first to address this ${formattedSprint.title}?`,
            options: [
              { id: 0, text: 'Use a data-driven framework' },
              { id: 1, text: 'Conduct user research' },
              { id: 2, text: 'Consult with stakeholders' },
              { id: 3, text: 'Analyze competitive landscape' }
            ]
          },
          {
            id: 2,
            question: 'What key information would you need to make a good decision?',
            options: [
              { id: 0, text: 'User behavior metrics' },
              { id: 1, text: 'Market research' },
              { id: 2, text: 'Business objectives' },
              { id: 3, text: 'Technical constraints' }
            ]
          },
          {
            id: 3,
            question: 'How would you communicate your decision to stakeholders?',
            options: [
              { id: 0, text: 'Data-backed presentation' },
              { id: 1, text: 'One-on-one conversations' },
              { id: 2, text: 'Written documentation' },
              { id: 3, text: 'Interactive workshop' }
            ]
          }
        ];
        
        // Keep existing steps and add default ones as needed
        const existingSteps = [...formattedSprint.steps];
        for (let i = existingSteps.length; i < 3; i++) {
          formattedSprint.steps.push(defaultQuestions[i]);
        }
      }
      
      setSelectedSprint(formattedSprint);
    } catch (err) {
      console.error('❌ [SPRINTS HOOK] Failed to start sprint:', err);
      setError('Failed to start sprint. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, [userId]);
  
  // Submit an answer for the current step
  const submitAnswer = useCallback(async (optionId: number) => {
    if (!selectedSprint || currentStep >= selectedSprint.steps.length) return;
    
    try {
      setSubmittingAnswer(true);
      setError(null);
      
      // Get the selected option's text
      const currentStepData = selectedSprint.steps[currentStep];
      const selectedOption = currentStepData.options.find(opt => opt.id === optionId);
      
      if (!selectedOption) throw new Error('Selected option not found');
      
      // Update UI immediately with the selection
      const updatedSteps = [...selectedSprint.steps];
      updatedSteps[currentStep] = {
        ...updatedSteps[currentStep],
        selectedOption: optionId
      };
      
      setSelectedSprint({
        ...selectedSprint,
        steps: updatedSteps
      });
      
      // Add to answers array
      const newAnswers = [...userAnswers];
      newAnswers[currentStep] = selectedOption.text;
      setUserAnswers(newAnswers);
      
      // Submit to API for feedback first (for compatibility)
      try {
        const response = await SkillSprintAPI.submitAnswer(
          selectedSprint.id,
          sessionId,
          currentStep + 1, // API expects 1-based index
          selectedOption.text
        );
      } catch (apiError) {
        console.warn('⚠️ [SKILL SPRINTS] Legacy API call failed, continuing with AI evaluation:', apiError);
      }

      // Get AI evaluation for enhanced feedback
      let aiFeedback = '';
      if (aiOrchestrator) {
        try {
          console.log('🤖 [SKILL SPRINTS] Getting AI evaluation for answer...');

          const aiResponse = await aiOrchestrator.evaluateSkillSprintResponse(
            currentStepData.question,
            selectedOption.text,
            selectedSprint.scenario || selectedSprint.title
          );

          aiFeedback = aiResponse.content;
          console.log('✅ [SKILL SPRINTS] AI evaluation received');
        } catch (aiError) {
          console.error('❌ [SKILL SPRINTS] AI evaluation failed:', aiError);
          aiFeedback = getFallbackFeedback(currentStepData.question, selectedOption.text);
        }
      } else {
        aiFeedback = getFallbackFeedback(currentStepData.question, selectedOption.text);
      }

      // Update with AI feedback
      if (aiFeedback) {
        const updatedStepsWithFeedback = [...updatedSteps];
        updatedStepsWithFeedback[currentStep] = {
          ...updatedStepsWithFeedback[currentStep],
          feedback: aiFeedback
        };

        setSelectedSprint({
          ...selectedSprint,
          steps: updatedStepsWithFeedback
        });
      }
      
      // Move to next step
      if (currentStep < selectedSprint.steps.length - 1) {
        // Not the last step, just move to the next question
        setCurrentStep(currentStep + 1);
      } else {
        // This is the last step, trigger the completion flow
        try {
          setIsCompletingSprint(true);
          
          console.log('🎯 [SPRINT HOOK] Final question answered, starting completion flow');
          
          // Call the completeFinalQuestion method to get reflection prompt and certificate
          const completionResponse = await SkillSprintAPI.completeFinalQuestion(
            selectedSprint.id,
            sessionId,
            newAnswers
          );
          
          console.log('✅ [SPRINT HOOK] Completion response received:', completionResponse);
          
          // Update state with the response data
          setReflectionPrompt(completionResponse.reflectionPrompt);
          setCertificateData(completionResponse.certificate);
          
          // Update progress display immediately for better UX
          setUserProgress(prev => ({
            ...prev,
            totalXp: prev.totalXp + (completionResponse.certificate.xpEarned || 150),
            completedSprints: prev.completedSprints + 1
          }));
          
          // Show the reflection screen
          setShowReflectionScreen(true);
          
        } catch (completionError) {
          console.error('❌ [SPRINT HOOK] Error in completion flow:', completionError);
          setError('There was an error completing the sprint. Your answers have been saved.');
          
          // Fallback to basic reflection prompt
          setReflectionPrompt('What did you learn from this sprint?');
          setCertificateData({
            xpEarned: 150,
            badge: `Skill Sprint: ${selectedSprint.title}`,
            level: "Completion"
          });
          
          // Still show reflection screen despite error
          setShowReflectionScreen(true);
        } finally {
          setIsCompletingSprint(false);
        }
      }
      
    } catch (err) {
      console.error('❌ [SPRINTS HOOK] Failed to submit answer:', err);
      setError('Failed to submit answer. Please try again.');
      
      // Still allow progression if this isn't the final question
      const isLastQuestion = currentStep >= selectedSprint.steps.length - 1;
      
      if (!isLastQuestion) {
        setCurrentStep(currentStep + 1);
      } else {
        // For the last question, still try to show reflection
        setReflectionPrompt('What did you learn from this sprint?');
        setCertificateData({
          xpEarned: 150,
          badge: `Skill Sprint: ${selectedSprint?.title || 'Completion'}`,
          level: "Completion"
        });
        setShowReflectionScreen(true);
      }
    } finally {
      setSubmittingAnswer(false);
    }
  }, [selectedSprint, currentStep, sessionId, userAnswers]);

  // Submit reflection and complete the sprint
  const submitReflection = useCallback(async (reflectionText: string) => {
    if (!selectedSprint) return;
    
    // Allow empty reflections but use a placeholder
    const finalReflection = reflectionText.trim() || "Completed the sprint.";
    
    try {
      setSubmittingReflection(true);
      setReflectionState(reflectionText);
      setError(null);
      
      // Submit to API for completion
      const xpEarned = certificateData?.xpEarned || 150;
      
      // Save completion to database
      const response = await SkillSprintAPI.submitSprintCompletionToDB(
        selectedSprint.id,
        sessionId,
        userAnswers,
        finalReflection,
        xpEarned
      );
      
      setCompletionData(response);

      // Mark sprint as completed
      setSelectedSprint({
        ...selectedSprint,
        completed: true
      });
      
      // Refresh sprints list to update completion status
      loadSprints();

      // Hide reflection screen and show certificate
      setShowReflectionScreen(false);
      setShowCertificateScreen(true);
      
    } catch (err) {
      console.error('❌ [SPRINTS HOOK] Failed to submit reflection:', err);
      setError('Failed to submit reflection. Your progress has been saved.');
      
      // Even if DB save fails, still show certificate
      setShowReflectionScreen(false);
      setShowCertificateScreen(true);
    } finally {
      setSubmittingReflection(false);
    }
  }, [selectedSprint, sessionId, userAnswers, loadSprints]);

  // Reset the sprint state
  const resetSprint = useCallback(() => {
    setSelectedSprint(null);
    setCurrentStep(0);
    setUserAnswers([]);
    setReflectionState('');
    setCompletionData(null);
    
    // Also clear the completion flow state
    setReflectionPrompt('');
    setCertificateData(null);
    setShowReflectionScreen(false);
    setShowCertificateScreen(false);
    setIsCompletingSprint(false);
    setError(null);
  }, []);

  // Load initial data
  useEffect(() => {
    if (userId) {
      loadSprints();
    }
  }, [userId, loadSprints]);

  // Start specific sprint if ID is provided
  useEffect(() => {
    if (sprintId && availableSprints.length > 0 && !selectedSprint) {
      const sprint = availableSprints.find(s => s.id === sprintId);
      if (sprint && !sprint.locked) {
        startSprint(sprintId);
      }
    }
  }, [sprintId, availableSprints, selectedSprint, startSprint]);

  const setReflection = (reflectionText: string) => {
    // Just update the local reflection state
    setReflectionState(reflectionText);
  };

  return {
    loading,
    error,
    availableSprints,
    
    selectedSprint,
    currentStep,
    userAnswers,
    
    reflection,
    reflectionPrompt,
    certificateData,
    
    submittingAnswer,
    submittingReflection,
    isCompletingSprint,
    showReflectionScreen,
    showCertificateScreen,
    completionData,
    userProgress,
    startSprint,
    submitAnswer,
    submitReflection,
    setReflection,
    resetSprint,
    setCurrentStep
  };
};