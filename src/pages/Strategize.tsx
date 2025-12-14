import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Plus,
  X,
  Minimize2,
  Bot,
  User,
  Sparkles,
  MessageSquare,
  Activity,
  Circle,
  ArrowLeft,
  Mic,
  ChevronDown,
  Volume2,
  VolumeX,
  Send,
  Target,
  FileText,
  Edit,
  Trash2,
  BarChart3,
  CheckCircle
} from 'lucide-react';
import Navigation from '../components/Navigation';
import { MessageRenderer } from '../components/MessageRenderer';
import { SupabaseMavenAPI } from '../utils/supabase-maven-api';
import { useSupabase } from '../components/SupabaseProvider';
import MavenChat from './MavenChat';
import { ImplementationMode } from '../components/ImplementationMode';

interface Message {
  role: 'user' | 'bot';
  content: string;
  timestamp: Date;
  isTyping?: boolean;
  isIntermediate?: boolean;
}

interface Card {
  id: string;
  title: string;
  type: 'meeting' | 'task' | 'note' | 'decision';
  content: string;
  status: 'active' | 'completed' | 'pending';
  position: { x: number; y: number };
  created_at: Date;
  updated_at: Date;
  messages?: Message[];
  sessionId?: string;
  column?: 'maven-chat' | 'in-progress' | 'resolved';
}


function Strategize() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSupabase();

  // View state - with URL route support
  const [currentView, setCurrentView] = useState<'board' | 'meeting'>(() => {
    // Check URL path to determine initial view
    if (location.pathname.includes('/meeting')) return 'meeting';
    return 'board';
  });
  const [showImplementationMode, setShowImplementationMode] = useState(() => {
    // Check URL search params for implementation mode
    const searchParams = new URLSearchParams(location.search);
    return searchParams.get('implementation') === 'true';
  });
  const [showMavenChat, setShowMavenChat] = useState(true);
  const [mavenMessages, setMavenMessages] = useState<Message[]>([
    {
      role: 'bot',
      content: 'Welcome to your Strategy Session with Maven. I\'m here to help you think through complex product challenges, explore strategic options, and develop actionable plans. What would you like to discuss today?',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const [sessionTitle, setSessionTitle] = useState('Strategic Meeting');
  
  // Card management state
  const [cards, setCards] = useState<Card[]>([
    {
      id: 'card_1',
      title: 'User Research Synthesis',
      type: 'note',
      content: 'Synthesis findings from 20 customer interviews about onboarding flow',
      status: 'active',
      position: { x: 0, y: 0 },
      created_at: new Date('2025-09-18'),
      updated_at: new Date('2025-09-18'),
      column: 'in-progress'
    },
    {
      id: 'card_2',
      title: 'Competitive Analysis Framework',
      type: 'decision',
      content: 'Framework for evaluating competitive positioning and differentiation',
      status: 'completed',
      position: { x: 0, y: 0 },
      created_at: new Date('2025-09-17'),
      updated_at: new Date('2025-09-17'),
      column: 'resolved'
    },
    {
      id: 'card_3',
      title: 'Product Roadmap Q4 Planning',
      type: 'meeting',
      content: 'Strategic session to plan product roadmap for Q4 with focus on user retention',
      status: 'active',
      position: { x: 0, y: 0 },
      created_at: new Date('2025-09-18'),
      updated_at: new Date('2025-09-18'),
      column: 'maven-chat'
    },
    {
      id: 'card_4',
      title: 'Feature Prioritization Matrix',
      type: 'meeting',
      content: 'Discussion on RICE framework application for upcoming features',
      status: 'active',
      position: { x: 0, y: 0 },
      created_at: new Date('2025-09-18'),
      updated_at: new Date('2025-09-18'),
      column: 'maven-chat'
    }
  ]);
  const [draggedCard, setDraggedCard] = useState<string | null>(null);
  const [nextCardPosition, setNextCardPosition] = useState({ x: 100, y: 100 });

  // Project folders state
  const [projectFolders, setProjectFolders] = useState([
    { id: 'analytics', name: 'Analytics Framework', itemCount: 1, isExpanded: true },
    { id: 'ux', name: 'User Experience Optimization', itemCount: 0, isExpanded: false }
  ]);
  
  // UI state
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [speechRecognition, setSpeechRecognition] = useState<any>(null);
  
  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mavenMessages]);

  // Sync URL changes with view state
  useEffect(() => {
    if (location.pathname.includes('/meeting')) {
      setCurrentView('meeting');
    } else if (location.pathname.includes('/board')) {
      setCurrentView('board');
    } else if (location.pathname === '/strategize') {
      // Default to board view for base strategize route
      setCurrentView('board');
    }
  }, [location.pathname]);

  // Sync URL search parameters with implementation mode
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const implementationParam = searchParams.get('implementation') === 'true';
    if (implementationParam !== showImplementationMode) {
      setShowImplementationMode(implementationParam);
    }
  }, [location.search, showImplementationMode]);

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognitionConstructor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognitionConstructor();

      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        const transcript = event.results[0][0].transcript;
        setInputValue(prev => prev + (prev ? ' ' : '') + transcript);
        inputRef.current?.focus();
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      setSpeechRecognition(recognition);
    }
  }, []);

  // Initialize session and user
  useEffect(() => {
    const initializeSession = async () => {
      if (user?.id) {
        console.log('🔧 [STRATEGIZE] Initializing user in Maven API:', user.id);
        try {
          await SupabaseMavenAPI.initializeUser(user.id);
          console.log('✅ [STRATEGIZE] User initialized successfully in Maven API');
        } catch (error) {
          console.error('❌ [STRATEGIZE] Failed to initialize user in Maven API:', error);
        }
      }

      if (!sessionId) {
        const newSessionId = `strategic_meeting_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        setSessionId(newSessionId);
      }
    };

    initializeSession();
  }, [user, sessionId]);

  // Send message to Maven
  const sendMavenMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: inputValue.trim(),
      timestamp: new Date()
    };

    setMavenMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    // Add typing indicator
    const typingMessage: Message = {
      role: 'bot',
      content: 'Maven is thinking...',
      timestamp: new Date(),
      isTyping: true
    };
    setMavenMessages(prev => [...prev, typingMessage]);

    try {
      console.log('🚀 [STRATEGIZE] Sending message to Maven API:', userMessage.content);
      
      const response = await SupabaseMavenAPI.callRAGAgent(
        userMessage.content,
        sessionId,
        'strategic_meeting'
      );

      console.log('✅ [STRATEGIZE] Received response from Maven API:', response);
      
      if (!response || !response.reply) {
        console.error('❌ [STRATEGIZE] Invalid response format:', response);
        throw new Error('Invalid response from Maven API');
      }

      // Remove typing indicator and add real response
      setMavenMessages(prev => {
        const filtered = prev.filter(msg => !msg.isTyping);
        return [...filtered, {
          role: 'bot',
          content: response.reply || 'I apologize, but I received an empty response. Please try asking your question again.',
          timestamp: new Date()
        }];
      });

      // Update session title based on first user message
      if (mavenMessages.filter(m => !m.isTyping).length <= 2) {
        const newTitle = userMessage.content.slice(0, 50) + (userMessage.content.length > 50 ? '...' : '');
        setSessionTitle(newTitle);
      }

    } catch (error) {
      console.error('💥 [STRATEGIZE] Failed to send message:', error);
      
      // Remove typing indicator and show error message
      setMavenMessages(prev => {
        const filtered = prev.filter(msg => !msg.isTyping);
        return [...filtered, {
          role: 'bot',
          content: `I'm experiencing technical difficulties right now. Please try asking your question again in a moment.`,
          timestamp: new Date()
        }];
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle speech-to-text
  const toggleSpeechRecognition = () => {
    if (!speechRecognition) {
      alert('Speech recognition is not supported in your browser.');
      return;
    }

    if (isLoading) return;

    if (isListening) {
      speechRecognition.stop();
      setIsListening(false);
    } else {
      try {
        speechRecognition.start();
        setIsListening(true);
      } catch (error) {
        console.error('Failed to start speech recognition:', error);
        setIsListening(false);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMavenMessage();
    }
  };

  // Card management functions
  const createCard = (type: Card['type'], title: string, content: string = '') => {
    const newCard: Card = {
      id: `card_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title,
      type,
      content,
      status: 'active',
      position: { ...nextCardPosition },
      created_at: new Date(),
      updated_at: new Date(),
      column: type === 'meeting' ? 'maven-chat' : 'in-progress' // Meeting cards go to maven-chat
    };

    setCards(prev => [...prev, newCard]);

    // Update next card position
    setNextCardPosition(prev => ({
      x: prev.x + 20,
      y: prev.y + 20
    }));

    return newCard;
  };

  // Handle collapsing Maven chat into a card (FIX: Prevent duplicates)
  const handleCollapseChat = () => {
    // Check if a meeting card with this session already exists
    const existingCard = cards.find(card =>
      card.type === 'meeting' && card.sessionId === sessionId
    );

    if (existingCard) {
      // Update existing card instead of creating new one
      setCards(prev => prev.map(card =>
        card.id === existingCard.id
          ? {
              ...card,
              title: sessionTitle,
              messages: mavenMessages,
              updated_at: new Date()
            }
          : card
      ));
    } else {
      // Create new card only if none exists
      const meetingCard = createCard('meeting', sessionTitle);
      setCards(prev => prev.map(card =>
        card.id === meetingCard.id
          ? { ...card, messages: mavenMessages, sessionId, column: 'in-progress' }
          : card
      ));
    }

    setShowMavenChat(false);
  };

  // Move card between columns
  const moveCardToColumn = (cardId: string, newColumn: 'maven-chat' | 'in-progress' | 'resolved') => {
    setCards(prev => prev.map(card =>
      card.id === cardId
        ? {
            ...card,
            column: newColumn,
            status: newColumn === 'resolved' ? 'completed' : 'active',
            updated_at: new Date()
          }
        : card
    ));
  };

  const deleteCard = (cardId: string) => {
    setCards(prev => prev.filter(card => card.id !== cardId));
  };


  // Reopen chat from card
  const reopenChat = (card: Card) => {
    if (card.messages) {
      setMavenMessages(card.messages);
    }
    if (card.sessionId) {
      setSessionId(card.sessionId);
    }
    setSessionTitle(card.title);
    setShowMavenChat(true);
  };

  const formatTimestamp = (timestamp: Date) => {
    return timestamp.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  const getCardIcon = (type: Card['type']) => {
    switch (type) {
      case 'meeting': return <MessageSquare className="w-5 h-5" />;
      case 'task': return <CheckCircle className="w-5 h-5" />;
      case 'note': return <FileText className="w-5 h-5" />;
      case 'decision': return <Target className="w-5 h-5" />;
      default: return <FileText className="w-5 h-5" />;
    }
  };

  const getCardColor = (type: Card['type']) => {
    switch (type) {
      case 'meeting': return 'from-blue-500/15 to-blue-600/15 border-blue-500/25';
      case 'task': return 'from-green-500/15 to-green-600/15 border-green-500/25';
      case 'note': return 'from-blue-400/15 to-blue-500/15 border-blue-400/25';
      case 'decision': return 'from-green-400/15 to-green-500/15 border-green-400/25';
      default: return 'from-blue-500/15 to-blue-600/15 border-blue-500/25';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-strategize-dark via-strategize-navy to-strategize-panel text-primary relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute -top-32 -right-32 w-96 h-96 bg-strategize-blue/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.2, 0.1]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute -bottom-32 -left-32 w-80 h-80 bg-strategize-blue/5 rounded-full blur-2xl"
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

      <Navigation currentPath={location.pathname} />

      {/* Main Board View - Three Panel Layout */}
      <div className="content-below-nav pb-4 px-4 relative z-10">
        <div className="h-full max-w-[1800px] mx-auto">
          {/* Header */}
          <motion.div
            className="text-center mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center justify-between mb-4">
              {/* Left side - Board/Meeting View buttons */}
              <div className="flex bg-strategize-panel/30 border border-strategize-border/20 rounded-lg p-1">
                <button
                  onClick={() => {
                    setCurrentView('board');
                    navigate('/strategize/board', { replace: true });
                  }}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    currentView === 'board'
                      ? 'bg-strategize-blue text-white shadow-lg'
                      : 'text-strategize-muted hover:text-white'
                  }`}
                >
                  Board View
                </button>
                <button
                  onClick={() => {
                    setCurrentView('meeting');
                    navigate('/strategize/meeting', { replace: true });
                  }}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    currentView === 'meeting'
                      ? 'bg-strategize-blue text-white shadow-lg'
                      : 'text-strategize-muted hover:text-white'
                  }`}
                >
                  Meeting View
                </button>
              </div>

              {/* Right side - Implementation Mode Toggle */}
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-strategize-muted">Implementation Mode</span>
                <motion.button
                  onClick={() => {
                    const newValue = !showImplementationMode;
                    setShowImplementationMode(newValue);
                    // Update URL with implementation mode parameter
                    const searchParams = new URLSearchParams(location.search);
                    if (newValue) {
                      searchParams.set('implementation', 'true');
                    } else {
                      searchParams.delete('implementation');
                    }
                    const newSearch = searchParams.toString();
                    const newUrl = location.pathname + (newSearch ? `?${newSearch}` : '');
                    navigate(newUrl, { replace: true });
                  }}
                  className={`relative w-14 h-7 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-strategize-blue/50 ${
                    showImplementationMode
                      ? 'bg-strategize-blue shadow-lg shadow-strategize-blue/25'
                      : 'bg-strategize-panel/40 border border-strategize-border/30'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <motion.div
                    className={`absolute top-0.5 w-6 h-6 rounded-full transition-all duration-300 shadow-md ${
                      showImplementationMode
                        ? 'bg-white right-0.5'
                        : 'bg-strategize-muted/60 left-0.5'
                    }`}
                    layout
                    animate={{
                      x: showImplementationMode ? 0 : 0,
                      backgroundColor: showImplementationMode ? '#ffffff' : 'rgba(156, 163, 175, 0.6)'
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 500,
                      damping: 30
                    }}
                  />

                  {/* ON/OFF Labels - Fixed positioning to prevent overlap */}
                  <div className="absolute inset-0 flex items-center text-xs font-bold">
                    <span className={`absolute left-1 transition-opacity duration-300 ${
                      showImplementationMode ? 'opacity-0' : 'opacity-70 text-strategize-muted'
                    }`}>
                      OFF
                    </span>
                    <span className={`absolute right-1 transition-opacity duration-300 ${
                      showImplementationMode ? 'opacity-90 text-white' : 'opacity-0'
                    }`}>
                      ON
                    </span>
                  </div>
                </motion.button>
              </div>
            </div>

            <h1 className="text-3xl font-bold mb-2 bg-gradient-strategize text-transparent bg-clip-text">
              Strategy Board
            </h1>
            <p className="text-sm text-strategize-muted">
              Organize your strategic thinking with AI-powered insights
            </p>
          </motion.div>

          {/* Main Content Area */}
          <AnimatePresence mode="wait">
            {showImplementationMode ? (
              /* Implementation Mode Layout: Maven Chat (40%) + Implementation Panel (60%) */
              <motion.div
                key="implementation-layout"
                className="min-h-[calc(100vh-240px)] flex gap-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
              >
                {/* Maven Chat Panel - 40% */}
                <motion.div
                  className="w-[40%] bg-gradient-to-br from-strategize-panel/40 to-strategize-navy/60 backdrop-blur-xl border border-strategize-border/30 rounded-2xl overflow-hidden"
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                >
                  <MavenChat />
                </motion.div>

                {/* Implementation Panel - 60% */}
                <motion.div
                  className="w-[60%] bg-gradient-to-br from-strategize-panel/40 to-strategize-navy/60 backdrop-blur-xl border border-strategize-border/30 rounded-2xl overflow-hidden"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  <ImplementationMode />
                </motion.div>
              </motion.div>
            ) : (
              /* Normal Layout */
              <motion.div
                key="normal-layout"
                className="min-h-[calc(100vh-240px)] flex gap-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
              >
                {/* Main Content - Board or Meeting View */}
                <div className="flex-1 transition-all duration-300">

                  {currentView === 'board' ? (
                    /* Three Panel Layout for Board View */
                    <div className="flex-1 min-h-0 flex gap-6">

            {/* Left Panel - Meeting Queue */}
            <motion.div
              className="w-[500px] bg-gradient-to-br from-strategize-panel/40 to-strategize-navy/60 backdrop-blur-xl border border-strategize-border/30 rounded-2xl flex flex-col overflow-hidden"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              {/* Chat Header */}
              <div className="p-4 border-b border-strategize-border/30 bg-gradient-to-r from-strategize-navy/60 to-strategize-panel/40">
                <div className="flex items-center gap-3">
                  <motion.div
                    className="w-10 h-10 rounded-xl bg-gradient-to-br from-strategize-blue to-strategize-blue-light flex items-center justify-center shadow-lg"
                    animate={{
                      boxShadow: [
                        '0 0 15px rgba(78, 139, 237, 0.3)',
                        '0 0 25px rgba(78, 139, 237, 0.5)',
                        '0 0 15px rgba(78, 139, 237, 0.3)'
                      ]
                    }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <img
                      src="/Profecta_Logo Icon - White copy copy.png"
                      alt="Maven AI"
                      className="w-5 h-5 object-contain"
                    />
                  </motion.div>
                  <div className="flex-1">
                    <h3 className="font-bold text-white">Meeting Queue</h3>
                    <p className="text-xs text-strategize-muted">Click project cards to open – Drag to board to organize</p>
                  </div>
                  <motion.button
                    className="p-2 rounded-lg bg-strategize-panel/40 border border-strategize-border/30 hover:bg-strategize-border/20 transition-colors"
                    onClick={() => setShowMavenChat(true)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    title="Expand chat"
                  >
                    <MessageSquare className="w-4 h-4 text-strategize-blue" />
                  </motion.button>
                </div>

                <div className="mt-3 flex gap-2">
                  {["Market Research", "Competitive Analysis", "Feature Strategy"].map((prompt, index) => (
                    <motion.button
                      key={index}
                      className="px-2 py-1 bg-strategize-panel/30 border border-strategize-border/20 rounded-lg hover:bg-strategize-border/20 transition-all text-xs text-strategize-muted hover:text-white"
                      onClick={() => setInputValue(prompt)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {prompt}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Meeting Queue Cards */}
              <div className="flex-1 min-h-0 p-4 overflow-y-auto custom-scrollbar">
                <div
                  className={`space-y-4 min-h-[200px] p-2 rounded-xl border-2 border-dashed transition-all duration-300 ${
                    draggedCard ? 'border-strategize-blue/50 bg-strategize-blue/5' : 'border-transparent'
                  }`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    e.currentTarget.classList.add('bg-strategize-blue/20', 'border-strategize-blue/60', 'shadow-lg');
                  }}
                  onDragLeave={(e) => {
                    // Only remove classes if we're actually leaving this element, not a child
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                      e.currentTarget.classList.remove('bg-strategize-blue/20', 'border-strategize-blue/60', 'shadow-lg');
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.currentTarget.classList.remove('bg-strategize-blue/20', 'border-strategize-blue/60', 'shadow-lg');
                    const cardId = e.dataTransfer.getData('text/plain');
                    if (cardId && draggedCard) {
                      console.log('Dropping card', cardId, 'in maven-chat column');
                      moveCardToColumn(cardId, 'maven-chat');
                      setDraggedCard(null);
                    }
                  }}
                >
                  <AnimatePresence>
                    {cards.filter(card => card.column === 'maven-chat').map((card) => (
                      <motion.div
                        key={card.id}
                        className={`p-4 bg-gradient-to-br ${getCardColor(card.type)} backdrop-blur-xl border rounded-xl cursor-grab hover:scale-[1.02] transition-transform ${draggedCard === card.id ? 'opacity-50 scale-105' : ''}`}
                        layout
                        whileHover={{ scale: 1.02 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (card.type === 'meeting') reopenChat(card);
                        }}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        draggable={true}
                        onDragStart={(e) => {
                          e.stopPropagation();
                          setDraggedCard(card.id);
                          e.currentTarget.style.cursor = 'grabbing';
                          e.dataTransfer.setData('text/plain', card.id);
                          e.dataTransfer.setData('application/json', JSON.stringify({ cardId: card.id, cardType: card.type }));
                          e.dataTransfer.effectAllowed = 'move';
                          // Add visual feedback
                          requestAnimationFrame(() => {
                            e.currentTarget.style.transform = 'rotate(2deg)';
                          });
                        }}
                        onDragEnd={(e) => {
                          e.stopPropagation();
                          setDraggedCard(null);
                          e.currentTarget.style.cursor = 'grab';
                          e.currentTarget.style.transform = '';
                        }}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          {getCardIcon(card.type)}
                          <h5 className="font-medium text-white text-sm">{card.title}</h5>
                        </div>
                        <p className="text-xs text-strategize-muted line-clamp-2 mb-3">
                          {card.content || (card.messages && card.messages.length > 1
                            ? `${card.messages.length} messages in conversation`
                            : 'Click to start meeting...'
                          )}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-strategize-muted">
                            {card.created_at.toLocaleDateString()}
                          </span>
                          <div className="flex gap-1">
                            <motion.button
                              onClick={(e) => {
                                e.stopPropagation();
                                // Edit functionality (to be implemented)
                              }}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              title="Edit"
                            >
                              <Edit className="w-3 h-3 text-strategize-muted hover:text-strategize-blue" />
                            </motion.button>
                            <motion.button
                              onClick={(e) => {
                                e.stopPropagation();
                                moveCardToColumn(card.id, 'resolved');
                              }}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              title="Mark Resolved"
                            >
                              <CheckCircle className="w-3 h-3 text-strategize-muted hover:text-strategize-green" />
                            </motion.button>
                            <motion.button
                              onClick={(e) => {
                                e.stopPropagation();
                                // Archive functionality (to be implemented)
                              }}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              title="Archive"
                            >
                              <BarChart3 className="w-3 h-3 text-strategize-muted hover:text-strategize-orange" />
                            </motion.button>
                            <motion.button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteCard(card.id);
                              }}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              title="Delete"
                            >
                              <Trash2 className="w-3 h-3 text-strategize-muted hover:text-red-400" />
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>

              {/* Create New Meeting Button */}
              <div className="p-4 border-t border-strategize-border/30">
                <motion.button
                  className="w-full p-3 bg-gradient-to-r from-blue-500/20 to-blue-600/20 border border-blue-500/30 rounded-xl hover:from-blue-500/30 hover:to-blue-600/30 transition-all duration-300 flex items-center justify-center gap-2 text-white font-medium"
                  onClick={() => createCard('meeting', 'New Strategic Meeting')}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Plus className="w-4 h-4" />
                  <span>Create New Meeting</span>
                </motion.button>
              </div>
            </motion.div>

            {/* Center Panel - Kanban Board */}
            <motion.div
              className={`flex-1 bg-gradient-to-br from-strategize-panel/20 to-strategize-navy/40 backdrop-blur-xl border border-strategize-border/30 rounded-2xl overflow-hidden transition-all duration-300 ${
                draggedCard ? 'ring-2 ring-strategize-blue/50 shadow-glow-blue' : ''
              }`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              {/* Board Header */}
              <div className="p-4 border-b border-strategize-border/30 bg-gradient-to-r from-strategize-navy/40 to-strategize-panel/30">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-white">Strategy Board</h3>
                  <div className="flex gap-2">
                    {[
                      { type: 'task', label: 'Task', icon: CheckCircle },
                      { type: 'note', label: 'Note', icon: FileText },
                      { type: 'decision', label: 'Decision', icon: Target }
                    ].map(({ type, label, icon: Icon }) => (
                      <motion.button
                        key={type}
                        className="px-3 py-1.5 bg-strategize-panel/30 border border-strategize-border/20 rounded-lg hover:bg-strategize-border/20 transition-all text-xs text-strategize-muted hover:text-white flex items-center gap-1"
                        onClick={() => createCard(type as Card['type'], `New ${label}`)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Icon className="w-3 h-3" />
                        {label}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Kanban Columns */}
              <div className="p-4 flex-1 min-h-0 flex gap-4">
                {/* In Progress Column */}
                <div className="flex-1">
                  <div className={`flex items-center gap-2 mb-4 transition-all duration-300 ${
                    draggedCard ? 'scale-105' : ''
                  }`}>
                    <div className={`w-3 h-3 bg-strategize-orange rounded-full transition-all duration-300 ${
                      draggedCard ? 'animate-pulse shadow-lg shadow-orange-500/50' : ''
                    }`}></div>
                    <h4 className="font-medium text-white">In Progress</h4>
                    <span className="text-xs text-strategize-muted bg-strategize-panel/30 px-2 py-1 rounded-full">
                      {cards.filter(card => card.column === 'in-progress').length}
                    </span>
                  </div>

                  <div
                    className={`space-y-4 flex-1 min-h-0 overflow-y-auto custom-scrollbar rounded-xl border-2 border-dashed transition-all duration-300 p-2 ${
                      draggedCard ? 'border-blue-500/50 bg-blue-500/5' : 'border-transparent'
                    }`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                      e.currentTarget.classList.add('bg-blue-500/20', 'border-blue-500/60', 'shadow-lg');
                    }}
                    onDragLeave={(e) => {
                      // Only remove classes if we're actually leaving this element, not a child
                      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                        e.currentTarget.classList.remove('bg-blue-500/20', 'border-blue-500/60', 'shadow-lg');
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.currentTarget.classList.remove('bg-blue-500/20', 'border-blue-500/60', 'shadow-lg');
                      const cardId = e.dataTransfer.getData('text/plain');
                      if (cardId && draggedCard) {
                        console.log('Dropping card', cardId, 'in in-progress column');
                        moveCardToColumn(cardId, 'in-progress');
                        setDraggedCard(null);
                      }
                    }}
                  >
                    {cards.filter(card => card.column === 'in-progress').map((card) => (
                      <motion.div
                        key={card.id}
                        className={`p-4 bg-gradient-to-br ${getCardColor(card.type)} backdrop-blur-xl border rounded-2xl cursor-grab hover:scale-[1.02] transition-transform shadow-sm ${draggedCard === card.id ? 'opacity-50 scale-105' : ''}`}
                        layout
                        whileHover={{ scale: 1.02 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (card.type === 'meeting') reopenChat(card);
                        }}
                        draggable={true}
                        onDragStart={(e) => {
                          e.stopPropagation();
                          setDraggedCard(card.id);
                          e.currentTarget.style.cursor = 'grabbing';
                          e.dataTransfer.setData('text/plain', card.id);
                          e.dataTransfer.setData('application/json', JSON.stringify({ cardId: card.id, cardType: card.type }));
                          e.dataTransfer.effectAllowed = 'move';
                          // Add visual feedback
                          requestAnimationFrame(() => {
                            e.currentTarget.style.transform = 'rotate(2deg)';
                          });
                        }}
                        onDragEnd={(e) => {
                          e.stopPropagation();
                          setDraggedCard(null);
                          e.currentTarget.style.cursor = 'grab';
                          e.currentTarget.style.transform = '';
                        }}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          {getCardIcon(card.type)}
                          <h5 className="font-medium text-white text-sm">{card.title}</h5>
                        </div>
                        <p className="text-xs text-strategize-muted line-clamp-2">
                          {card.content || (card.messages && card.messages.length > 1
                            ? `${card.messages.length} messages in conversation`
                            : 'Click to add content...'
                          )}
                        </p>
                        <div className="flex items-center justify-between mt-3">
                          <span className="text-xs text-strategize-muted">
                            {card.created_at.toLocaleDateString()}
                          </span>
                          <div className="flex gap-1">
                            {card.type === 'meeting' && (
                              <MessageSquare className="w-3 h-3 text-strategize-blue" />
                            )}
                            <motion.button
                              onClick={(e) => {
                                e.stopPropagation();
                                moveCardToColumn(card.id, 'resolved');
                              }}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              title="Mark as resolved"
                            >
                              <CheckCircle className="w-3 h-3 text-strategize-muted hover:text-strategize-green" />
                            </motion.button>
                            <motion.button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteCard(card.id);
                              }}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              <Trash2 className="w-3 h-3 text-strategize-muted hover:text-red-400" />
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Resolved Column */}
                <div className="flex-1">
                  <div className={`flex items-center gap-2 mb-4 transition-all duration-300 ${
                    draggedCard ? 'scale-105' : ''
                  }`}>
                    <div className={`w-3 h-3 bg-strategize-green rounded-full transition-all duration-300 ${
                      draggedCard ? 'animate-pulse shadow-lg shadow-green-500/50' : ''
                    }`}></div>
                    <h4 className="font-medium text-white">Resolved</h4>
                    <span className="text-xs text-strategize-muted bg-strategize-panel/30 px-2 py-1 rounded-full">
                      {cards.filter(card => card.column === 'resolved').length}
                    </span>
                  </div>

                  <div
                    className={`space-y-4 flex-1 min-h-0 overflow-y-auto custom-scrollbar rounded-xl border-2 border-dashed transition-all duration-300 p-2 ${
                      draggedCard ? 'border-green-500/50 bg-green-500/5' : 'border-transparent'
                    }`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                      e.currentTarget.classList.add('bg-green-500/20', 'border-green-500/60', 'shadow-lg');
                    }}
                    onDragLeave={(e) => {
                      // Only remove classes if we're actually leaving this element, not a child
                      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                        e.currentTarget.classList.remove('bg-green-500/20', 'border-green-500/60', 'shadow-lg');
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.currentTarget.classList.remove('bg-green-500/20', 'border-green-500/60', 'shadow-lg');
                      const cardId = e.dataTransfer.getData('text/plain');
                      if (cardId && draggedCard) {
                        console.log('Dropping card', cardId, 'in resolved column');
                        moveCardToColumn(cardId, 'resolved');
                        setDraggedCard(null);
                      }
                    }}
                  >
                    {cards.filter(card => card.column === 'resolved').map((card) => (
                      <motion.div
                        key={card.id}
                        className={`p-4 bg-gradient-to-br ${getCardColor(card.type)} backdrop-blur-xl border rounded-2xl cursor-grab hover:scale-[1.02] transition-transform shadow-sm ${draggedCard === card.id ? 'opacity-50 scale-105' : ''}`}
                        layout
                        whileHover={{ scale: 1.02 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (card.type === 'meeting') reopenChat(card);
                        }}
                        draggable={true}
                        onDragStart={(e) => {
                          e.stopPropagation();
                          setDraggedCard(card.id);
                          e.currentTarget.style.cursor = 'grabbing';
                          e.dataTransfer.setData('text/plain', card.id);
                          e.dataTransfer.setData('application/json', JSON.stringify({ cardId: card.id, cardType: card.type }));
                          e.dataTransfer.effectAllowed = 'move';
                          // Add visual feedback
                          requestAnimationFrame(() => {
                            e.currentTarget.style.transform = 'rotate(2deg)';
                          });
                        }}
                        onDragEnd={(e) => {
                          e.stopPropagation();
                          setDraggedCard(null);
                          e.currentTarget.style.cursor = 'grab';
                          e.currentTarget.style.transform = '';
                        }}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          {getCardIcon(card.type)}
                          <h5 className="font-medium text-white text-sm">{card.title}</h5>
                        </div>
                        <p className="text-xs text-strategize-muted line-clamp-2">
                          {card.content || (card.messages && card.messages.length > 1
                            ? `${card.messages.length} messages in conversation`
                            : 'Click to add content...'
                          )}
                        </p>
                        <div className="flex items-center justify-between mt-3">
                          <span className="text-xs text-strategize-muted">
                            {card.created_at.toLocaleDateString()}
                          </span>
                          <div className="flex gap-1">
                            <CheckCircle className="w-3 h-3 text-strategize-green" />
                            {card.type === 'meeting' && (
                              <MessageSquare className="w-3 h-3 text-strategize-blue" />
                            )}
                            <motion.button
                              onClick={(e) => {
                                e.stopPropagation();
                                moveCardToColumn(card.id, 'in-progress');
                              }}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              title="Move back to in-progress"
                            >
                              <Circle className="w-3 h-3 text-strategize-muted hover:text-strategize-orange" />
                            </motion.button>
                            <motion.button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteCard(card.id);
                              }}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              <Trash2 className="w-3 h-3 text-strategize-muted hover:text-red-400" />
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Panel - Project Folders */}
            <motion.div
              className="w-80 bg-gradient-to-br from-strategize-panel/40 to-strategize-navy/60 backdrop-blur-xl border border-strategize-border/30 rounded-2xl overflow-hidden"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              {/* Folders Header */}
              <div className="p-4 border-b border-strategize-border/30 bg-gradient-to-r from-strategize-navy/60 to-strategize-panel/40">
                <h3 className="font-bold text-white">Project Folders</h3>
                <p className="text-xs text-strategize-muted mt-1">Organize your strategy documents</p>
              </div>

              {/* Folders List */}
              <div className="p-4 space-y-3">
                {projectFolders.map((folder) => (
                  <motion.div
                    key={folder.id}
                    className="border border-strategize-border/20 rounded-xl p-3 bg-strategize-panel/20 hover:bg-strategize-panel/30 transition-colors cursor-pointer"
                    whileHover={{ scale: 1.02 }}
                    onClick={() => setProjectFolders(prev => prev.map(f =>
                      f.id === folder.id ? { ...f, isExpanded: !f.isExpanded } : f
                    ))}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-strategize-blue/20 border border-strategize-blue/30 flex items-center justify-center">
                          <FileText className="w-4 h-4 text-strategize-blue" />
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-white">{folder.name}</h4>
                          <p className="text-xs text-strategize-muted">{folder.itemCount} items</p>
                        </div>
                      </div>
                      <ChevronDown className={`w-4 h-4 text-strategize-muted transition-transform ${
                        folder.isExpanded ? 'rotate-180' : ''
                      }`} />
                    </div>

                    {folder.isExpanded && (
                      <motion.div
                        className="mt-3 pl-11 space-y-2"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                      >
                        {folder.itemCount > 0 ? (
                          <div className="text-xs text-strategize-muted p-2 bg-strategize-panel/20 rounded-lg">
                            Sample document item
                          </div>
                        ) : (
                          <div className="text-xs text-strategize-muted italic">
                            No items yet
                          </div>
                        )}
                      </motion.div>
                    )}
                  </motion.div>
                ))}

                {/* Add New Folder */}
                <motion.button
                  className="w-full border-2 border-dashed border-strategize-border/30 rounded-xl p-3 text-strategize-muted hover:text-white hover:border-strategize-border/50 transition-colors flex items-center justify-center gap-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    const newFolder = {
                      id: `folder_${Date.now()}`,
                      name: 'New Folder',
                      itemCount: 0,
                      isExpanded: false
                    };
                    setProjectFolders(prev => [...prev, newFolder]);
                  }}
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-sm">Add Folder</span>
                </motion.button>
              </div>
            </motion.div>

                    </div>
                  ) : (
                    /* Meeting View */
                    <MavenChat />
                  )}

                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Maven Chat Modal */}
      <AnimatePresence>
        {showMavenChat && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xl flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className="w-full max-w-5xl h-[85vh] bg-gradient-to-br from-strategize-dark/95 via-strategize-navy/90 to-strategize-panel/85 backdrop-blur-3xl rounded-3xl border-2 border-strategize-blue/30 shadow-2xl overflow-hidden relative flex flex-col"
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              style={{
                boxShadow: '0 25px 50px -12px rgba(78, 139, 237, 0.25), 0 0 40px rgba(78, 139, 237, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.05)'
              }}
            >
              {/* Header */}
              <motion.div
                className="px-8 py-6 border-b border-strategize-border/30 bg-gradient-to-r from-strategize-navy/60 via-strategize-panel/40 to-strategize-navy/60 backdrop-blur-sm flex-shrink-0"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <motion.button
                      className="p-2 rounded-xl bg-strategize-panel/40 border border-strategize-border/30 hover:bg-strategize-border/20 transition-all duration-300 group"
                      onClick={() => setShowMavenChat(false)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <ArrowLeft className="w-5 h-5 text-strategize-muted group-hover:text-white transition-colors" />
                    </motion.button>
                    
                    <div className="flex items-center gap-3">
                      <motion.div
                        className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-strategize-blue to-strategize-blue-light flex items-center justify-center shadow-lg"
                        animate={{
                          boxShadow: [
                            '0 0 20px rgba(78, 139, 237, 0.3)',
                            '0 0 30px rgba(78, 139, 237, 0.5)',
                            '0 0 20px rgba(78, 139, 237, 0.3)'
                          ]
                        }}
                        transition={{ duration: 3, repeat: Infinity }}
                      >
                        <img 
                          src="/Profecta_Logo Icon - White copy copy.png" 
                          alt="Maven AI" 
                          className="w-7 h-7 object-contain"
                        />
                        <motion.div
                          className="absolute -top-1 -right-1 w-4 h-4 bg-strategize-green rounded-full border-2 border-strategize-navy shadow-lg"
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        />
                      </motion.div>
                      
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-xl font-bold text-white">Maven</h3>
                          <motion.div
                            className="flex items-center gap-1 px-2 py-1 bg-strategize-green/20 border border-strategize-green/30 rounded-full"
                            animate={{ opacity: [0.7, 1, 0.7] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          >
                            <Circle className="w-2 h-2 text-strategize-green fill-current" />
                            <span className="text-xs text-strategize-green font-medium">Connected</span>
                          </motion.div>
                        </div>
                        <p className="text-sm text-strategize-muted">Strategic AI Co-pilot</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <motion.button
                      className="p-2 rounded-xl bg-strategize-panel/40 border border-strategize-border/30 hover:bg-strategize-border/20 transition-all duration-300 group relative"
                      onClick={() => setSoundEnabled(!soundEnabled)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {soundEnabled ? (
                        <Volume2 className="w-5 h-5 text-strategize-muted group-hover:text-white transition-colors" />
                      ) : (
                        <VolumeX className="w-5 h-5 text-strategize-muted group-hover:text-white transition-colors" />
                      )}
                    </motion.button>

                    <motion.button
                      className="px-4 py-2 bg-gradient-to-r from-strategize-blue/20 to-strategize-blue-light/20 border border-strategize-blue/30 rounded-xl hover:from-strategize-blue/30 hover:to-strategize-blue-light/30 transition-all duration-300 group"
                      onClick={handleCollapseChat}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-center gap-2">
                        <Minimize2 className="w-4 h-4 text-strategize-blue group-hover:text-strategize-blue-light transition-colors" />
                        <span className="text-sm font-medium text-strategize-blue group-hover:text-strategize-blue-light transition-colors">
                          Collapse
                        </span>
                      </div>
                    </motion.button>

                    <motion.button
                      className="p-2 rounded-xl bg-strategize-panel/40 border border-strategize-border/30 hover:bg-red-500/20 hover:border-red-500/30 transition-all duration-300 group"
                      onClick={() => setShowMavenChat(false)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <X className="w-5 h-5 text-strategize-muted group-hover:text-red-400 transition-colors" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>

              {/* Messages Area - FIX: Proper flex layout for visibility */}
              <div className="flex-1 overflow-hidden flex flex-col min-h-0">
                <div 
                  ref={chatContainerRef}
                  className="flex-1 p-6 overflow-y-auto custom-scrollbar"
                >
                  <div className="space-y-6">
                    <AnimatePresence>
                      {mavenMessages.map((message, index) => (
                        <motion.div
                          key={index}
                          className={`flex items-start gap-4 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                          initial={{ opacity: 0, y: 20, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -20, scale: 0.95 }}
                          transition={{ duration: 0.4, delay: index * 0.05 }}
                        >
                          {message.role === 'bot' && (
                            <motion.div
                              className="w-10 h-10 rounded-2xl bg-gradient-to-br from-strategize-blue to-strategize-blue-light flex items-center justify-center shadow-lg shrink-0 mt-1"
                              whileHover={{ scale: 1.05 }}
                              animate={message.isTyping ? {
                                boxShadow: [
                                  '0 0 20px rgba(78, 139, 237, 0.3)',
                                  '0 0 30px rgba(78, 139, 237, 0.6)',
                                  '0 0 20px rgba(78, 139, 237, 0.3)'
                                ]
                              } : {}}
                              transition={{ duration: 1.5, repeat: message.isTyping ? Infinity : 0 }}
                            >
                              <img 
                                src="/Profecta_Logo Icon - White copy copy.png" 
                                alt="Maven" 
                                className="w-5 h-5 object-contain"
                              />
                            </motion.div>
                          )}

                          <motion.div
                            className={`max-w-[70%] relative ${
                              message.role === 'user' 
                                ? 'order-1' 
                                : 'order-2'
                            }`}
                            whileHover={{ scale: 1.01 }}
                            transition={{ duration: 0.2 }}
                          >
                            <motion.div
                              className={`px-6 py-4 rounded-2xl relative overflow-hidden ${
                                message.role === 'user'
                                  ? 'bg-gradient-to-br from-strategize-blue/20 to-strategize-blue-light/20 border border-strategize-blue/30 ml-4'
                                  : message.isTyping
                                  ? 'bg-gradient-to-br from-strategize-panel/40 to-strategize-navy/60 border border-strategize-border/30 mr-4'
                                  : 'bg-gradient-to-br from-strategize-panel/60 to-strategize-navy/80 border border-strategize-border/30 mr-4'
                              }`}
                              style={{
                                backdropFilter: 'blur(20px)',
                                boxShadow: message.role === 'user' 
                                  ? '0 8px 32px rgba(78, 139, 237, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.05)'
                                  : '0 8px 32px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.05)'
                              }}
                              initial={{ scale: 0.95, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ duration: 0.3 }}
                            >
                              <div className="relative z-10">
                                <MessageRenderer message={message} />
                              </div>
                            </motion.div>

                            <motion.div
                              className={`mt-2 text-xs text-strategize-muted flex items-center gap-2 ${
                                message.role === 'user' ? 'justify-end' : 'justify-start'
                              }`}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: 0.2 }}
                            >
                              {message.role === 'bot' && (
                                <div className="flex items-center gap-1">
                                  <Bot className="w-3 h-3" />
                                  <span>Maven</span>
                                  <span>•</span>
                                </div>
                              )}
                              <span>{formatTimestamp(message.timestamp)}</span>
                              {message.role === 'user' && (
                                <div className="flex items-center gap-1">
                                  <span>•</span>
                                  <span>You</span>
                                  <User className="w-3 h-3" />
                                </div>
                              )}
                            </motion.div>
                          </motion.div>

                          {message.role === 'user' && (
                            <motion.div
                              className="w-10 h-10 rounded-2xl bg-gradient-to-br from-strategize-muted/20 to-strategize-border/40 border border-strategize-border/30 flex items-center justify-center shadow-lg shrink-0 mt-1"
                              whileHover={{ scale: 1.05 }}
                            >
                              <User className="w-5 h-5 text-strategize-muted" />
                            </motion.div>
                          )}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* Input Area - FIX: Fixed position at bottom with proper spacing */}
              <motion.div
                className="flex-shrink-0 p-6 border-t border-strategize-border/30 bg-gradient-to-r from-strategize-navy/80 via-strategize-panel/60 to-strategize-navy/80 backdrop-blur-xl"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <div className="relative">
                  <motion.div
                    className="relative rounded-2xl bg-gradient-to-br from-strategize-panel/40 to-strategize-navy/60 border-2 border-strategize-border/30 shadow-xl overflow-hidden"
                    style={{
                      backdropFilter: 'blur(20px)',
                      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05)'
                    }}
                    whileFocus={{
                      borderColor: 'rgba(78, 139, 237, 0.6)',
                      boxShadow: '0 0 30px rgba(78, 139, 237, 0.3), 0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05)'
                    }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="relative z-10 flex items-end gap-4 p-4">
                      <div className="flex-1">
                        <textarea
                          ref={inputRef}
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          onKeyDown={handleKeyDown}
                          placeholder="Ask Maven about your strategic challenges..."
                          className="w-full bg-transparent text-white placeholder-strategize-muted resize-none focus:outline-none font-medium text-lg leading-relaxed min-h-[60px] max-h-32"
                          disabled={isLoading}
                          rows={1}
                          style={{ 
                            scrollbarWidth: 'none',
                            msOverflowStyle: 'none'
                          }}
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <motion.button
                          className={`p-3 rounded-xl border border-strategize-border/30 transition-all duration-300 group ${
                            isListening 
                              ? 'bg-red-500 text-white shadow-lg animate-pulse' 
                              : 'bg-strategize-panel/40 hover:bg-strategize-border/20'
                          }`}
                          whileHover={{ scale: isListening ? 1.02 : 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          disabled={isLoading}
                          onClick={toggleSpeechRecognition}
                        >
                          <Mic className="w-5 h-5 text-strategize-muted group-hover:text-white transition-colors" />
                        </motion.button>

                        <motion.button
                          className={`p-3 rounded-xl transition-all duration-300 group relative overflow-hidden ${
                            inputValue.trim() && !isLoading
                              ? 'bg-gradient-to-r from-strategize-blue to-strategize-blue-light shadow-lg hover:shadow-glow-blue'
                              : 'bg-strategize-panel/40 border border-strategize-border/30'
                          }`}
                          onClick={sendMavenMessage}
                          disabled={!inputValue.trim() || isLoading}
                          whileHover={inputValue.trim() && !isLoading ? { scale: 1.05 } : {}}
                          whileTap={inputValue.trim() && !isLoading ? { scale: 0.95 } : {}}
                          animate={inputValue.trim() && !isLoading ? {
                            boxShadow: [
                              '0 0 20px rgba(78, 139, 237, 0.3)',
                              '0 0 30px rgba(78, 139, 237, 0.5)',
                              '0 0 20px rgba(78, 139, 237, 0.3)'
                            ]
                          } : {}}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          {isLoading ? (
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            >
                              <Activity className="w-5 h-5 text-strategize-blue" />
                            </motion.div>
                          ) : (
                            <Send className={`w-5 h-5 transition-colors ${
                              inputValue.trim() ? 'text-white' : 'text-strategize-muted'
                            }`} />
                          )}
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>

                  {/* Quick Actions */}
                  <motion.div
                    className="mt-4 flex items-center gap-3"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <div className="flex items-center gap-2 text-xs text-strategize-muted">
                      <Sparkles className="w-3 h-3" />
                      <span>Quick prompts:</span>
                    </div>
                    
                    {[
                      "Help me prioritize features",
                      "Review our product strategy",
                      "Analyze user feedback"
                    ].map((prompt, index) => (
                      <motion.button
                        key={index}
                        className="px-3 py-1.5 bg-strategize-panel/30 border border-strategize-border/20 rounded-lg hover:bg-strategize-border/20 transition-all duration-300 text-xs text-strategize-muted hover:text-white group"
                        onClick={() => setInputValue(prompt)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 + index * 0.1 }}
                      >
                        {prompt}
                      </motion.button>
                    ))}
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Strategize;