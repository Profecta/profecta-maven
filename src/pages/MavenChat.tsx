import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Send, 
  Minimize2, 
  Bot, 
  User, 
  Sparkles, 
  Brain, 
  Zap, 
  MessageSquare,
  Activity,
  Circle,
  ArrowLeft,
  Mic,
  MoreHorizontal,
  Star,
  ChevronDown,
  Settings,
  Volume2,
  VolumeX
} from 'lucide-react';
import { MessageRenderer } from '../components/MessageRenderer';
import { SupabaseMavenAPI } from '../utils/supabase-maven-api';
import { useSupabase } from '../components/SupabaseProvider';

interface MavenChatProps {
  initialSessionId?: string;
  initialSessionType?: string;
  onCollapseChat?: (sessionData: {
    sessionId: string;
    title: string;
    type: string;
    messages: any[];
  }) => void;
  onCloseChat?: () => void;
  onNewChatCreated?: (sessionData: {
    sessionId: string;
    title: string;
    type: string;
    messages: any[];
  }) => void;
}

interface Message {
  role: 'user' | 'bot';
  content: string;
  timestamp: Date;
  isTyping?: boolean;
  isIntermediate?: boolean;
}

const MavenChat: React.FC<MavenChatProps> = ({
  initialSessionId,
  initialSessionType = 'strategic_meeting',
  onCollapseChat,
  onCloseChat,
  onNewChatCreated
}) => {
  const { user } = useSupabase();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'bot',
      content: initialSessionId 
        ? 'Welcome back to your strategic session. I have your previous conversation loaded. How can I continue helping you today?'
        : 'Welcome to your Strategic Meeting with Maven. I\'m here to help you think through complex product challenges, explore strategic options, and develop actionable plans. What would you like to discuss today?',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(initialSessionId || '');
  const [sessionTitle, setSessionTitle] = useState('Strategic Meeting');
  const [isConnected, setIsConnected] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechRecognition, setSpeechRecognition] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputValue(prev => prev + (prev ? ' ' : '') + transcript);
        // Auto-focus the input after speech input
        inputRef.current?.focus();
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };
      
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        // Show user-friendly error message
        if (event.error === 'not-allowed') {
          alert('Microphone access was denied. Please enable microphone permissions to use voice input.');
        } else if (event.error === 'no-speech') {
          console.log('No speech detected, please try again.');
        }
      };
      
      recognition.onspeechstart = () => {
        console.log('Speech started');
      };
      
      recognition.onspeechend = () => {
        console.log('Speech ended');
      };
      
      setSpeechRecognition(recognition);
    }
  }, []);

  // Initialize session
  useEffect(() => {
    const initializeSession = async () => {
      // Initialize user in Maven API if available
      if (user?.id) {
        console.log('🔧 [MAVEN CHAT] Initializing user in Maven API:', user.id);
        try {
          await SupabaseMavenAPI.initializeUser(user.id);
          console.log('✅ [MAVEN CHAT] User initialized successfully in Maven API');
        } catch (error) {
          console.error('❌ [MAVEN CHAT] Failed to initialize user in Maven API:', error);
        }
      } else {
        console.warn('⚠️ [MAVEN CHAT] No user available for Maven API initialization');
      }

      if (!sessionId) {
        // Create new session
        const newSessionId = `strategic_meeting_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        setSessionId(newSessionId);
        
        if (onNewChatCreated) {
          onNewChatCreated({
            sessionId: newSessionId,
            title: sessionTitle,
            type: initialSessionType,
            messages: messages
          });
        }
      } else {
        // Load existing session if provided
        try {
          console.log('📚 [MAVEN CHAT] Loading conversation history for session:', sessionId);
          const history = await SupabaseMavenAPI.getConversationHistory(sessionId);
          if (history.length > 0) {
            setMessages(history.map(msg => ({
              ...msg,
              timestamp: new Date()
            })));
            console.log('✅ [MAVEN CHAT] Loaded conversation history:', history.length, 'messages');
          } else {
            console.log('📝 [MAVEN CHAT] No previous conversation history found');
          }
        } catch (error) {
          console.error('❌ [MAVEN CHAT] Failed to load conversation history:', error);
          // Continue with default welcome message instead of failing
        }
      }
    };

    initializeSession();
  }, [initialSessionId, user]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: inputValue.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    // Add typing indicator
    const typingMessage: Message = {
      role: 'bot',
      content: 'Maven is thinking...',
      timestamp: new Date(),
      isTyping: true
    };
    setMessages(prev => [...prev, typingMessage]);

    try {
      console.log('🚀 [MAVEN CHAT] Sending message to Maven API:', userMessage.content);
      
      const response = await SupabaseMavenAPI.callRAGAgent(
        userMessage.content,
        sessionId,
        'strategic_meeting'
      );

      console.log('✅ [MAVEN CHAT] Received response from Maven API:', response);
      
      // Validate response
      if (!response || !response.reply) {
        console.error('❌ [MAVEN CHAT] Invalid response format:', response);
        throw new Error('Invalid response from Maven API');
      }

      // Remove typing indicator and add real response
      setMessages(prev => {
        const filtered = prev.filter(msg => !msg.isTyping);
        return [...filtered, {
          role: 'bot',
          content: response.reply || 'I apologize, but I received an empty response. Please try asking your question again.',
          timestamp: new Date()
        }];
      });

      // Update session title based on first user message
      if (messages.filter(m => !m.isTyping).length <= 2) { // Only user message and initial bot message
        const newTitle = userMessage.content.slice(0, 50) + (userMessage.content.length > 50 ? '...' : '');
        setSessionTitle(newTitle);
      }

    } catch (error) {
      console.error('💥 [MAVEN CHAT] Failed to send message:', error);
      
      // Remove typing indicator and show error message
      setMessages(prev => {
        const filtered = prev.filter(msg => !msg.isTyping);
        return [...filtered, {
          role: 'bot',
          content: `I'm experiencing technical difficulties right now. Please try asking your question again in a moment. If the issue persists, the system may be temporarily unavailable.`,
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
      alert('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari for voice input.');
      return;
    }

    if (isLoading) {
      console.log('Cannot start speech recognition while processing');
      return;
    }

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
        alert('Failed to start speech recognition. Please check your microphone permissions.');
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCollapseClick = () => {
    if (onCollapseChat) {
      onCollapseChat({
        sessionId,
        title: sessionTitle,
        type: initialSessionType,
        messages: messages
      });
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    return timestamp.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xl flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        className="w-full max-w-5xl h-[85vh] bg-gradient-to-br from-strategize-dark/95 via-strategize-navy/90 to-strategize-panel/85 backdrop-blur-3xl rounded-3xl border-2 border-strategize-blue/30 shadow-2xl overflow-hidden relative"
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        style={{
          boxShadow: '0 25px 50px -12px rgba(78, 139, 237, 0.25), 0 0 40px rgba(78, 139, 237, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.05)'
        }}
      >
        {/* Ambient Background Effects */}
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
          
          {/* Circuit-like decorative grid */}
          <div className="absolute inset-0 opacity-[0.02]">
            <div 
              className="w-full h-full"
              style={{
                backgroundImage: `
                  linear-gradient(to right, rgba(78, 139, 237, 0.5) 1px, transparent 1px),
                  linear-gradient(to bottom, rgba(78, 139, 237, 0.5) 1px, transparent 1px)
                `,
                backgroundSize: '30px 30px'
              }}
            />
          </div>
        </div>

        {/* Header */}
        <motion.div
          className="relative z-10 px-8 py-6 border-b border-strategize-border/30 bg-gradient-to-r from-strategize-navy/60 via-strategize-panel/40 to-strategize-navy/60 backdrop-blur-sm"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.button
                className="p-2 rounded-xl bg-strategize-panel/40 border border-strategize-border/30 hover:bg-strategize-border/20 transition-all duration-300 group"
                onClick={onCloseChat}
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
                className="p-2 rounded-xl bg-strategize-panel/40 border border-strategize-border/30 hover:bg-strategize-border/20 transition-all duration-300 group relative"
                onClick={() => setShowSettings(!showSettings)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Settings className="w-5 h-5 text-strategize-muted group-hover:text-white transition-colors" />
                {showSettings && (
                  <motion.div
                    className="absolute top-full right-0 mt-2 w-48 bg-strategize-navy/95 backdrop-blur-xl border border-strategize-border/50 rounded-xl shadow-xl p-3 z-20"
                    initial={{ opacity: 0, scale: 0.9, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: -10 }}
                  >
                    <div className="text-xs text-strategize-muted space-y-2">
                      <div className="flex items-center justify-between">
                        <span>Session ID:</span>
                        <span className="font-mono text-strategize-blue">{sessionId.slice(-8)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Messages:</span>
                        <span className="font-mono text-strategize-blue">{messages.length}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Type:</span>
                        <span className="font-mono text-strategize-blue">{initialSessionType}</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.button>

              <motion.button
                className="px-4 py-2 bg-gradient-to-r from-strategize-blue/20 to-strategize-blue-light/20 border border-strategize-blue/30 rounded-xl hover:from-strategize-blue/30 hover:to-strategize-blue-light/30 transition-all duration-300 group"
                onClick={handleCollapseClick}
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
                onClick={onCloseChat}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <X className="w-5 h-5 text-strategize-muted group-hover:text-red-400 transition-colors" />
              </motion.button>
            </div>
          </div>

          {/* Session Title */}
          <motion.div
            className="mt-4 px-4 py-3 bg-strategize-panel/20 border border-strategize-border/20 rounded-xl"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-strategize-blue" />
              <span className="text-sm font-medium text-white">{sessionTitle}</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Messages Area */}
        <div className="relative flex-1 overflow-hidden">
          <div className="absolute inset-0 p-6 overflow-y-auto custom-scrollbar">
            <div className="space-y-6">
              <AnimatePresence>
                {messages.map((message, index) => (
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
                        {/* Subtle gradient overlay */}
                        <div className={`absolute inset-0 bg-gradient-to-r opacity-10 ${
                          message.role === 'user' 
                            ? 'from-strategize-blue to-transparent' 
                            : 'from-transparent via-strategize-blue/20 to-transparent'
                        }`} />
                        
                        <div className="relative z-10">
                          <MessageRenderer message={message} />
                        </div>
                      </motion.div>

                      {/* Timestamp */}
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

          {/* Gradient fade at bottom */}
          <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-strategize-dark via-strategize-dark/80 to-transparent pointer-events-none" />
        </div>

        {/* Input Area */}
        <motion.div
          className="relative z-10 p-6 border-t border-strategize-border/30 bg-gradient-to-r from-strategize-navy/80 via-strategize-panel/60 to-strategize-navy/80 backdrop-blur-xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="relative">
            {/* Input field with glassmorphism */}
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
              {/* Ambient glow effect */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-strategize-blue/5 to-transparent"
                animate={{ x: ['-100%', '100%'] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              />
              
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
                    title={isListening ? 'Stop voice input' : 'Start voice input'}
                  >
                    {isListening ? (
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 0.5, repeat: Infinity }}
                      >
                        <Mic className="w-5 h-5" />
                      </motion.div>
                    ) : (
                      <Mic className="w-5 h-5 text-strategize-muted group-hover:text-white transition-colors" />
                    )}
                  </motion.button>

                  <motion.button
                    className={`p-3 rounded-xl transition-all duration-300 group relative overflow-hidden ${
                      inputValue.trim() && !isLoading
                        ? 'bg-gradient-to-r from-strategize-blue to-strategize-blue-light shadow-lg hover:shadow-glow-blue'
                        : 'bg-strategize-panel/40 border border-strategize-border/30'
                    }`}
                    onClick={handleSendMessage}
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
                    
                    {/* Shimmer effect for active state */}
                    {inputValue.trim() && !isLoading && (
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                        animate={{ x: ['-100%', '100%'] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      />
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

        {/* Corner accents for premium feel */}
        <div className="absolute top-0 left-0 w-8 h-8 border-l-2 border-t-2 border-strategize-blue/50 rounded-tl-3xl" />
        <div className="absolute top-0 right-0 w-8 h-8 border-r-2 border-t-2 border-strategize-blue/50 rounded-tr-3xl" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-l-2 border-b-2 border-strategize-blue/50 rounded-bl-3xl" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-r-2 border-b-2 border-strategize-blue/50 rounded-br-3xl" />
      </motion.div>
    </motion.div>
  );
};

export default MavenChat;