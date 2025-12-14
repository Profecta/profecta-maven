import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Plus,
  Clock, 
  Send, 
  Download, 
  Share2, 
  MoreHorizontal,
  ChevronRight,
  Brain,
  Settings,
  Search,
  Calendar,
  Users,
  BarChart3,
  FileText,
  Zap,
  Lightbulb,
  Target,
  ArrowRight,
  Loader,
  CheckCircle,
  Trash2,
  Edit3,
  Archive,
  Menu,
  X,
  Filter,
  FolderPlus,
  PanelRight,
  PanelLeft,
  Folder,
  Palette,
  Inbox,
  CheckSquare,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Sparkles,
  MoreVertical
} from 'lucide-react';
import Navigation from '../components/Navigation';

const colorOptions = [
  {id: 'blue', bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-500', name: 'Blue'},
  {id: 'green', bg: 'bg-green-500/10', border: 'border-green-500/30', text: 'text-green-500', name: 'Green'},
  {id: 'purple', bg: 'bg-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-500', name: 'Purple'},
  {id: 'orange', bg: 'bg-orange-500/10', border: 'border-orange-500/30', text: 'text-orange-500', name: 'Orange'},
  {id: 'cyan', bg: 'bg-cyan-500/10', border: 'border-cyan-500/30', text: 'text-cyan-500', name: 'Cyan'},
  {id: 'pink', bg: 'bg-pink-500/10', border: 'border-pink-500/30', text: 'text-pink-500', name: 'Pink'},
];

interface Project {
  id: number;
  name: string;
  description: string;
  cardCount: number;
  createdAt: string;
}

interface Card {
  id: number;
  title: string;
  content: string;
  status: 'explore' | 'in-discussion' | 'resolved';
  tags: string[];
  lastUpdated: string;
  color: string;
  project?: number;
}

interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isLoading?: boolean;
}

interface Meeting {
  id: number;
  title: string;
  messages: number;
  tags: string[];
  time: string;
}

const Strategize = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeView, setActiveView] = useState('board'); // 'board' or 'meeting'
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSidebar, setShowSidebar] = useState(true);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showCardModal, setShowCardModal] = useState(false);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [activeProject, setActiveProject] = useState<number | null>(null);
  const [contextMenu, setContextMenu] = useState<{visible: boolean, x: number, y: number, type: string, id: number} | null>(null);
  
  // New state for card form
  const [newCardForm, setNewCardForm] = useState({
    title: '',
    content: '',
    status: 'explore',
    tags: [] as string[],
    color: 'blue'
  });
  
  // New state for project form
  const [newProjectForm, setNewProjectForm] = useState({
    name: '',
    description: ''
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const dragAreaRef = useRef<HTMLDivElement>(null);
  
  // Sample cards data
  const [cards, setCards] = useState<Card[]>([
    {
      id: 1,
      title: 'Product Vision Statement',
      content: 'Define the long-term vision and direction for the product',
      status: 'explore',
      tags: ['Strategy', 'Vision'],
      lastUpdated: '2 days ago',
      color: 'blue'
    },
    {
      id: 2,
      title: 'Competitive Analysis',
      content: 'Evaluate strengths and weaknesses relative to competitors',
      status: 'explore',
      tags: ['Research', 'Strategy'],
      lastUpdated: '5 days ago',
      color: 'green'
    },
    {
      id: 3,
      title: 'Q3 Roadmap',
      content: 'Prioritized features and initiatives for the quarter',
      status: 'in-discussion',
      tags: ['Planning', 'Roadmap'],
      lastUpdated: '1 day ago',
      color: 'purple',
      project: 1
    },
    {
      id: 4,
      title: 'Sprint Planning',
      content: 'Upcoming sprint goals and task assignments',
      status: 'in-discussion',
      tags: ['Sprint', 'Planning'],
      lastUpdated: '3 days ago',
      color: 'orange',
      project: 1
    },
    {
      id: 5,
      title: 'User Metrics Dashboard',
      content: 'Key performance indicators and user analytics',
      status: 'resolved',
      tags: ['Analytics', 'Metrics'],
      lastUpdated: '4 hours ago',
      color: 'cyan',
      project: 2
    },
    {
      id: 6,
      title: 'Customer Feedback Analysis',
      content: 'Synthesis of recent user interviews and feedback',
      status: 'resolved',
      tags: ['Research', 'Feedback'],
      lastUpdated: '2 days ago',
      color: 'pink',
      project: 2
    }
  ]);

  // Sample projects data
  const [projects, setProjects] = useState<Project[]>([
    {
      id: 1,
      name: 'Q3 Planning',
      description: 'Strategic planning for Q3 initiatives',
      cardCount: 2,
      createdAt: '2023-06-15'
    },
    {
      id: 2,
      name: 'User Research',
      description: 'User feedback and data analysis',
      cardCount: 2,
      createdAt: '2023-06-10'
    }
  ]);

  // Sample meetings data
  const meetings = [
    {
      id: 1,
      title: 'Q3 Feature Prioritization',
      messages: 8,
      tags: ['Strategy', 'Prioritization'],
      time: '2 hours ago'
    },
    {
      id: 2,
      title: 'User Research Insights',
      messages: 12,
      tags: ['Research', 'Users'],
      time: 'Yesterday'
    },
    {
      id: 3,
      title: 'Metrics Dashboard Design',
      messages: 5,
      tags: ['Analytics', 'Metrics'],
      time: '3 days ago'
    }
  ];

  // Sample chat messages for selected meeting
  const meetingMessages = {
    1: [
      { id: 1, role: 'user', content: 'We need to prioritize features for Q3. What framework should we use?', timestamp: '10:15 AM' },
      { id: 2, role: 'assistant', content: 'For feature prioritization, I recommend using the RICE framework (Reach, Impact, Confidence, Effort). It provides a quantitative approach to prioritization that can help align stakeholders.\n\nWould you like me to guide you through applying this framework to your Q3 features?', timestamp: '10:16 AM' },
      { id: 3, role: 'user', content: 'Yes, that would be helpful. We have 5 features we\'re considering.', timestamp: '10:18 AM' },
      { id: 4, role: 'assistant', content: 'Great! Let\'s apply the RICE framework to your 5 features. For each feature, we\'ll need to score:\n\n1. **Reach**: How many users will this impact per quarter?\n2. **Impact**: How much will it affect those users? (Score: 0.25, 0.5, 1, 2, 3)\n3. **Confidence**: How confident are you in your estimates? (10-100%)\n4. **Effort**: How many person-months will this take? (0.5, 1, 2, etc.)\n\nThen we\'ll calculate the RICE score: (Reach × Impact × Confidence) ÷ Effort\n\nCan you list your 5 features so we can score them?', timestamp: '10:20 AM' }
    ],
    2: [
      { id: 1, role: 'user', content: 'We just completed user interviews with 12 customers. How should we synthesize the findings?', timestamp: '3:45 PM' },
      { id: 2, role: 'assistant', content: 'For synthesizing user research from 12 interviews, I recommend this approach:\n\n1. **Transcribe and organize** all interviews by customer segment\n2. **Identify patterns** using affinity mapping - group similar observations\n3. **Extract key insights** - look for recurring themes and pain points\n4. **Prioritize findings** based on frequency and severity\n5. **Create user journey maps** to visualize pain points\n\nWould you like me to create a template for this synthesis process?', timestamp: '3:47 PM' }
    ],
    3: [
      { id: 1, role: 'user', content: 'We need to design a metrics dashboard for our product team. What metrics should we include?', timestamp: '9:30 AM' },
      { id: 2, role: 'assistant', content: 'For a comprehensive product metrics dashboard, I recommend organizing it in three layers:\n\n**1. North Star Metric**\n- The single measure of product success (e.g., Weekly Active Users)\n\n**2. Driver Metrics (4-5)**\n- Acquisition: New user signups\n- Activation: % completing key actions\n- Retention: 30-day return rate\n- Engagement: Actions per active user\n- Revenue: ARPU or conversion rate\n\n**3. Operational Metrics**\n- Feature adoption rates\n- Performance metrics\n- Support tickets\n- NPS/CSAT scores\n\nThis structure creates clear visibility from day-to-day operations to overall success. Would you like me to suggest visualization types for each metric?', timestamp: '9:33 AM' }
    ]
  };

  // Load messages when a meeting is selected
  useEffect(() => {
    if (selectedMeeting) {
      const meetingId = selectedMeeting.id;
      setMessages(meetingMessages[meetingId as keyof typeof meetingMessages] || []);
    } else {
      setMessages([]);
    }
  }, [selectedMeeting]);

  // Scroll to bottom of messages when new messages are added
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when meeting is selected
  useEffect(() => {
    if (selectedMeeting && activeView === 'meeting') {
      inputRef.current?.focus();
    }
  }, [selectedMeeting, activeView]);

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedMeeting) return;

    // Add user message
    const newUserMessage: ChatMessage = {
      id: messages.length + 1,
      role: 'user',
      content: messageInput,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages([...messages, newUserMessage]);
    setMessageInput('');
    setIsLoading(true);

    // Add loading message
    const loadingMessage: ChatMessage = {
      id: messages.length + 2,
      role: 'assistant',
      content: '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isLoading: true
    };
    
    setMessages(prev => [...prev, loadingMessage]);

    // Simulate AI response after a delay
    setTimeout(() => {
      setMessages(prev => {
        const filtered = prev.filter(msg => !msg.isLoading);
        const aiResponse: ChatMessage = {
          id: filtered.length + 1,
          role: 'assistant',
          content: `I understand your question about ${messageInput.substring(0, 20)}... Let me help you think through this strategically. Based on product management best practices, I would recommend considering the following approach...\n\n1. Start by gathering more context about your specific goals\n2. Consider the impact on different user segments\n3. Evaluate potential trade-offs and opportunity costs`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        return [...filtered, aiResponse];
      });
      setIsLoading(false);
    }, 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const selectMeeting = (meeting: Meeting) => {
    setSelectedMeeting(meeting);
    setActiveView('meeting');
  };

  const createNewMeeting = () => {
    const newMeeting: Meeting = {
      id: meetings.length + 1,
      title: 'New Strategy Discussion',
      messages: 0,
      tags: ['Strategy'],
      time: 'Just now'
    };
    
    setSelectedMeeting(newMeeting);
    setActiveView('meeting');
    setMessages([]);
  };

  const handleDragStart = (e: React.DragEvent, card: Card) => {
    e.dataTransfer.setData('text/plain', JSON.stringify(card));
    
    // Add a class to the drag area for visual feedback
    if (dragAreaRef.current) {
      dragAreaRef.current.classList.add('drag-active');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    
    // Change cursor to show the drag is valid
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetStatus: 'explore' | 'in-discussion' | 'resolved') => {
    e.preventDefault();
    
    // Remove the active class from drag area
    if (dragAreaRef.current) {
      dragAreaRef.current.classList.remove('drag-active');
    }
    
    try {
      const cardData = JSON.parse(e.dataTransfer.getData('text/plain')) as Card;
      
      if (cardData.status !== targetStatus) {
        // Update the card status
        const updatedCards = cards.map(card => 
          card.id === cardData.id ? { ...card, status: targetStatus } : card
        );
        
        setCards(updatedCards);
      }
    } catch (error) {
      console.error('Error parsing drag data:', error);
    }
  };

  const handleDragEnd = () => {
    // Remove the active class from drag area
    if (dragAreaRef.current) {
      dragAreaRef.current.classList.remove('drag-active');
    }
  };

  const openCardModal = (card?: Card) => {
    if (card) {
      setSelectedCard(card);
      setNewCardForm({
        title: card.title,
        content: card.content,
        status: card.status,
        tags: [...card.tags],
        color: card.color
      });
    } else {
      setSelectedCard(null);
      setNewCardForm({
        title: '',
        content: '',
        status: 'explore',
        tags: [],
        color: 'blue'
      });
    }
    setShowCardModal(true);
  };

  const handleCardSubmit = () => {
    if (newCardForm.title.trim() === '') return;
    
    if (selectedCard) {
      // Update existing card
      const updatedCards = cards.map(card => 
        card.id === selectedCard.id 
          ? { 
              ...card,
              title: newCardForm.title,
              content: newCardForm.content,
              status: newCardForm.status as 'explore' | 'in-discussion' | 'resolved',
              tags: newCardForm.tags,
              color: newCardForm.color,
              lastUpdated: 'Just now'
            } 
          : card
      );
      setCards(updatedCards);
    } else {
      // Create new card
      const newCard: Card = {
        id: Math.max(0, ...cards.map(c => c.id)) + 1,
        title: newCardForm.title,
        content: newCardForm.content,
        status: newCardForm.status as 'explore' | 'in-discussion' | 'resolved',
        tags: newCardForm.tags,
        lastUpdated: 'Just now',
        color: newCardForm.color,
        project: activeProject
      };
      setCards([newCard, ...cards]);
    }
    
    setShowCardModal(false);
  };

  const openProjectModal = () => {
    setNewProjectForm({
      name: '',
      description: ''
    });
    setShowProjectModal(true);
  };

  const handleProjectSubmit = () => {
    if (newProjectForm.name.trim() === '') return;
    
    const newProject: Project = {
      id: Math.max(0, ...projects.map(p => p.id)) + 1,
      name: newProjectForm.name,
      description: newProjectForm.description,
      cardCount: 0,
      createdAt: new Date().toISOString()
    };
    
    setProjects([...projects, newProject]);
    setShowProjectModal(false);
  };

  const filterCardsByProject = (cards: Card[]) => {
    if (!activeProject) return cards;
    return cards.filter(card => card.project === activeProject);
  };

  const getColumnCards = (status: 'explore' | 'in-discussion' | 'resolved') => {
    const filteredCards = filterCardsByProject(cards);
    return filteredCards.filter(card => card.status === status);
  };

  const deleteCard = (cardId: number) => {
    setCards(cards.filter(card => card.id !== cardId));
    setContextMenu(null);
  };

  const deleteProject = (projectId: number) => {
    setProjects(projects.filter(project => project.id !== projectId));
    if (activeProject === projectId) {
      setActiveProject(null);
    }
    setContextMenu(null);
  };

  const handleContextMenu = (e: React.MouseEvent, type: string, id: number) => {
    e.preventDefault();
    setContextMenu({
      visible: true,
      x: e.clientX,
      y: e.clientY,
      type,
      id
    });
  };

  // Close context menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      if (contextMenu) {
        setContextMenu(null);
      }
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [contextMenu]);

  // Function to get color classes for a card
  const getCardColorClasses = (colorId: string) => {
    const colorOption = colorOptions.find(color => color.id === colorId);
    if (!colorOption) return { bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-500' };
    return { bg: colorOption.bg, border: colorOption.border, text: colorOption.text };
  };

  return (
    <div className="min-h-screen bg-[#0A0F1E] text-[#E6EAF2] overflow-hidden">
      <Navigation currentPath={location.pathname} />
      
      {/* Main Content */}
      <div className="container mx-auto px-4 pt-24 pb-16">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
          <div>
            <motion.h1 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-4xl font-bold text-white mb-2 flex items-center gap-3"
            >
              <div className="bg-gradient-to-r from-[#4E8BED] to-[#60A5FA] p-2 rounded-lg">
                <Brain className="w-6 h-6 text-white" />
              </div>
              Strategy Board
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-[#A0AEC0]"
            >
              Collaborate with Maven to organize and develop your product strategy
            </motion.p>
          </div>
          
          {/* View Toggle */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-4 md:mt-0 flex items-center bg-[#111827]/80 rounded-xl p-1 border border-[#2D3748]/80 backdrop-blur-xl shadow-lg"
          >
            <button
              className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-300 ${
                activeView === 'board' 
                  ? 'bg-gradient-to-r from-[#4E8BED]/90 to-[#60A5FA]/90 text-white shadow-md backdrop-blur-xl' 
                  : 'text-[#A0AEC0] hover:text-white hover:bg-[#1E293B]/50'
              }`}
              onClick={() => setActiveView('board')}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="font-medium">Board View</span>
            </button>
            <button
              className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-300 ${
                activeView === 'meeting' 
                  ? 'bg-gradient-to-r from-[#4E8BED]/90 to-[#60A5FA]/90 text-white shadow-md backdrop-blur-xl' 
                  : 'text-[#A0AEC0] hover:text-white hover:bg-[#1E293B]/50'
              }`}
              onClick={() => activeView === 'meeting' ? null : createNewMeeting()}
            >
              <MessageSquare className="w-4 h-4" />
              <span className="font-medium">Meeting View</span>
            </button>
          </motion.div>
        </div>
        
        {/* Board View */}
        {activeView === 'board' && (
          <div className="flex flex-col h-[calc(100vh-12rem)]">
            {/* Board Header with Search and Actions */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
              <div className="flex items-center gap-3 w-full lg:w-auto">
                <div className="relative flex-grow lg:w-80">
                  <input
                    type="text"
                    placeholder="Search cards..."
                    className="w-full bg-[#111827]/80 border border-[#2D3748]/80 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4E8BED] focus:border-transparent"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <Search className="w-4 h-4 text-[#A0AEC0] absolute left-3 top-1/2 transform -translate-y-1/2" />
                </div>
                <button 
                  className="p-2.5 rounded-xl bg-[#111827]/80 border border-[#2D3748]/80 hover:bg-[#1E293B]/50 transition-colors"
                  onClick={() => openProjectModal()}
                >
                  <FolderPlus className="w-4 h-4 text-[#A0AEC0]" />
                </button>
                <button 
                  className="p-2.5 rounded-xl bg-[#111827]/80 border border-[#2D3748]/80 hover:bg-[#1E293B]/50 transition-colors"
                  onClick={() => setShowSidebar(!showSidebar)}
                >
                  {showSidebar ? (
                    <PanelRight className="w-4 h-4 text-[#A0AEC0]" />
                  ) : (
                    <PanelLeft className="w-4 h-4 text-[#A0AEC0]" />
                  )}
                </button>
              </div>

              <div className="flex items-center gap-3 w-full lg:w-auto">
                {/* Project dropdown if a project is active */}
                {activeProject && (
                  <div className="flex-grow">
                    <div className="relative inline-block text-left">
                      <motion.div 
                        whileHover={{ y: -1 }}
                        whileTap={{ y: 1 }}
                        className="flex items-center gap-2 bg-[#4E8BED]/20 text-[#4E8BED] px-3 py-2 rounded-xl border border-[#4E8BED]/30"
                      >
                        <Folder className="w-4 h-4" />
                        <span className="text-sm font-medium truncate max-w-[150px]">
                          {projects.find(p => p.id === activeProject)?.name || 'Project'}
                        </span>
                        <button
                          onClick={() => setActiveProject(null)}
                          className="ml-2 p-1 rounded-full hover:bg-[#111827]/50"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </motion.div>
                    </div>
                  </div>
                )}

                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="px-4 py-2.5 bg-gradient-to-r from-[#4E8BED] to-[#60A5FA] text-white rounded-xl font-medium flex items-center gap-2 shadow-lg shadow-[#4E8BED]/20"
                  onClick={() => openCardModal()}
                >
                  <Plus className="w-4 h-4" />
                  <span>New Card</span>
                </motion.button>
                <button className="p-2.5 rounded-xl bg-[#111827]/80 border border-[#2D3748]/80 hover:bg-[#1E293B]/50 transition-colors">
                  <Filter className="w-4 h-4 text-[#A0AEC0]" />
                </button>
              </div>
            </div>
            
            <div className="flex flex-1 gap-6 overflow-hidden h-full">
              {/* Sidebar - Project List */}
              {showSidebar && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="w-64 flex-shrink-0 overflow-hidden hidden lg:block"
                >
                  <div className="h-full bg-[#0F1629]/80 rounded-xl border border-[#2D3748]/50 backdrop-blur-xl overflow-hidden">
                    <div className="p-4 border-b border-[#2D3748]/70">
                      <h2 className="font-medium text-white flex items-center gap-2">
                        <Folder className="w-4 h-4 text-[#4E8BED]" />
                        Projects
                      </h2>
                    </div>
                    
                    <div className="p-3 h-[calc(100%-53px)] overflow-y-auto custom-scrollbar space-y-2">
                      {/* All Cards option */}
                      <motion.div
                        whileHover={{ x: 3, backgroundColor: 'rgba(30, 41, 59, 0.5)' }}
                        className={`p-3 rounded-lg cursor-pointer transition-all ${
                          activeProject === null ? 'bg-[#1E293B]/80 border border-[#4E8BED]/30' : 'border border-transparent'
                        }`}
                        onClick={() => setActiveProject(null)}
                      >
                        <div className="flex items-center gap-2">
                          <Inbox className="w-4 h-4 text-[#A0AEC0]" />
                          <div>
                            <div className="font-medium text-sm">All Cards</div>
                            <div className="text-xs text-[#A0AEC0]">{cards.length} cards</div>
                          </div>
                        </div>
                      </motion.div>

                      {/* Projects list */}
                      {projects.map(project => (
                        <motion.div
                          key={project.id}
                          whileHover={{ x: 3, backgroundColor: 'rgba(30, 41, 59, 0.5)' }}
                          className={`p-3 rounded-lg cursor-pointer transition-all relative ${
                            activeProject === project.id ? 'bg-[#1E293B]/80 border border-[#4E8BED]/30' : 'border border-transparent'
                          }`}
                          onClick={() => setActiveProject(project.id)}
                          onContextMenu={(e) => handleContextMenu(e, 'project', project.id)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Folder className="w-4 h-4 text-[#4E8BED]" />
                              <div>
                                <div className="font-medium text-sm">{project.name}</div>
                                <div className="text-xs text-[#A0AEC0]">
                                  {cards.filter(card => card.project === project.id).length} cards
                                </div>
                              </div>
                            </div>
                            <button 
                              className="p-1 rounded-full hover:bg-[#111827]/50 opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleContextMenu(e, 'project', project.id);
                              }}
                            >
                              <MoreVertical className="w-3 h-3 text-[#A0AEC0]" />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                      
                      <motion.button
                        whileHover={{ x: 3, backgroundColor: 'rgba(30, 41, 59, 0.5)' }}
                        className="w-full p-3 rounded-lg text-left flex items-center gap-2 text-[#A0AEC0] text-sm"
                        onClick={() => openProjectModal()}
                      >
                        <Plus className="w-4 h-4" />
                        <span>New Project</span>
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              )}
              
              {/* Main Board Content */}
              <motion.div
                ref={dragAreaRef}
                className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-grow overflow-hidden"
                layout
                transition={{ duration: 0.3 }}
              >
                {/* To Explore Column */}
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#4E8BED]/20 flex items-center justify-center">
                        <Target className="w-4 h-4 text-[#4E8BED]" />
                      </div>
                      <h2 className="text-lg font-bold text-white">Explore</h2>
                      <div className="px-2 py-1 rounded-full bg-[#111827]/80 text-[#A0AEC0] text-xs">
                        {getColumnCards('explore').length}
                      </div>
                    </div>
                    <button 
                      className="p-1.5 rounded-full hover:bg-[#111827]/80 transition-colors"
                      onClick={() => openCardModal({ ...newCardForm, status: 'explore' } as any)}
                    >
                      <Plus className="w-4 h-4 text-[#A0AEC0]" />
                    </button>
                  </div>
                  
                  <div 
                    className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar pb-4"
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, 'explore')}
                  >
                    <AnimatePresence>
                      {getColumnCards('explore').map((card, index) => (
                        <motion.div 
                          key={card.id}
                          className={`${getCardColorClasses(card.color).bg} rounded-xl border ${getCardColorClasses(card.color).border} hover:shadow-lg transition-all duration-200 cursor-pointer group relative`}
                          initial={{ opacity: 0, y: 20, scale: 0.95 }}
                          animate={{ 
                            opacity: 1, 
                            y: 0, 
                            scale: 1, 
                            transition: { delay: index * 0.05, duration: 0.2 } 
                          }}
                          exit={{ opacity: 0, y: -20, transition: { duration: 0.2 } }}
                          whileHover={{ y: -3, boxShadow: '0 10px 25px rgba(30, 41, 59, 0.25)' }}
                          style={{ marginTop: index > 0 ? '-5px' : '0' }}
                          onClick={() => openCardModal(card)}
                          draggable
                          onDragStart={(e) => handleDragStart(e, card)}
                          onDragEnd={handleDragEnd}
                          onContextMenu={(e) => handleContextMenu(e, 'card', card.id)}
                        >
                          <div className="p-4">
                            <h3 className={`font-medium mb-2 ${getCardColorClasses(card.color).text}`}>{card.title}</h3>
                            <p className="text-sm text-[#A0AEC0] mb-3 line-clamp-2">{card.content}</p>
                            <div className="flex flex-wrap gap-1.5 mb-3">
                              {card.tags.slice(0, 3).map((tag, tagIndex) => (
                                <span 
                                  key={tagIndex}
                                  className="text-xs px-2 py-0.5 rounded-full bg-[#1E293B]/80 text-[#CBD5E1]"
                                >
                                  {tag}
                                </span>
                              ))}
                              {card.tags.length > 3 && (
                                <span className="text-xs px-2 py-0.5 rounded-full bg-[#1E293B]/80 text-[#CBD5E1]">
                                  +{card.tags.length - 3}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1 text-xs text-[#A0AEC0]">
                                <Clock className="w-3 h-3" />
                                <span>{card.lastUpdated}</span>
                              </div>
                              <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                  className="p-1 rounded-full hover:bg-[#111827]/50"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleContextMenu(e, 'card', card.id);
                                  }}
                                >
                                  <MoreVertical className="w-4 h-4 text-[#A0AEC0]" />
                                </button>
                              </div>
                            </div>
                          </div>
                          
                          {/* Project badge if assigned */}
                          {card.project && (
                            <div className="absolute -top-2 -left-2 px-2 py-0.5 rounded-lg bg-[#4E8BED]/30 text-[#4E8BED] text-xs backdrop-blur-sm">
                              {projects.find(p => p.id === card.project)?.name}
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
                
                {/* In Discussion Column */}
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#FF7642]/20 flex items-center justify-center">
                        <MessageSquare className="w-4 h-4 text-[#FF7642]" />
                      </div>
                      <h2 className="text-lg font-bold text-white">In Discussion</h2>
                      <div className="px-2 py-1 rounded-full bg-[#111827]/80 text-[#A0AEC0] text-xs">
                        {getColumnCards('in-discussion').length}
                      </div>
                    </div>
                    <button 
                      className="p-1.5 rounded-full hover:bg-[#111827]/80 transition-colors"
                      onClick={() => openCardModal({ ...newCardForm, status: 'in-discussion' } as any)}
                    >
                      <Plus className="w-4 h-4 text-[#A0AEC0]" />
                    </button>
                  </div>
                  
                  <div 
                    className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar pb-4"
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, 'in-discussion')}
                  >
                    <AnimatePresence>
                      {getColumnCards('in-discussion').map((card, index) => (
                        <motion.div 
                          key={card.id}
                          className={`${getCardColorClasses(card.color).bg} rounded-xl border ${getCardColorClasses(card.color).border} hover:shadow-lg transition-all duration-200 cursor-pointer group relative`}
                          initial={{ opacity: 0, y: 20, scale: 0.95 }}
                          animate={{ 
                            opacity: 1, 
                            y: 0, 
                            scale: 1, 
                            transition: { delay: index * 0.05 + 0.1, duration: 0.2 } 
                          }}
                          exit={{ opacity: 0, y: -20, transition: { duration: 0.2 } }}
                          whileHover={{ y: -3, boxShadow: '0 10px 25px rgba(30, 41, 59, 0.25)' }}
                          style={{ marginTop: index > 0 ? '-5px' : '0' }}
                          onClick={() => openCardModal(card)}
                          draggable
                          onDragStart={(e) => handleDragStart(e, card)}
                          onDragEnd={handleDragEnd}
                          onContextMenu={(e) => handleContextMenu(e, 'card', card.id)}
                        >
                          <div className="p-4">
                            <h3 className={`font-medium mb-2 ${getCardColorClasses(card.color).text}`}>{card.title}</h3>
                            <p className="text-sm text-[#A0AEC0] mb-3 line-clamp-2">{card.content}</p>
                            <div className="flex flex-wrap gap-1.5 mb-3">
                              {card.tags.slice(0, 3).map((tag, tagIndex) => (
                                <span 
                                  key={tagIndex}
                                  className="text-xs px-2 py-0.5 rounded-full bg-[#1E293B]/80 text-[#CBD5E1]"
                                >
                                  {tag}
                                </span>
                              ))}
                              {card.tags.length > 3 && (
                                <span className="text-xs px-2 py-0.5 rounded-full bg-[#1E293B]/80 text-[#CBD5E1]">
                                  +{card.tags.length - 3}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1 text-xs text-[#A0AEC0]">
                                <Clock className="w-3 h-3" />
                                <span>{card.lastUpdated}</span>
                              </div>
                              <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                  className="p-1 rounded-full hover:bg-[#111827]/50"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleContextMenu(e, 'card', card.id);
                                  }}
                                >
                                  <MoreVertical className="w-4 h-4 text-[#A0AEC0]" />
                                </button>
                              </div>
                            </div>
                          </div>
                          
                          {/* Project badge if assigned */}
                          {card.project && (
                            <div className="absolute -top-2 -left-2 px-2 py-0.5 rounded-lg bg-[#4E8BED]/30 text-[#4E8BED] text-xs backdrop-blur-sm">
                              {projects.find(p => p.id === card.project)?.name}
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
                
                {/* Resolved Column */}
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#10B981]/20 flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 text-[#10B981]" />
                      </div>
                      <h2 className="text-lg font-bold text-white">Resolved</h2>
                      <div className="px-2 py-1 rounded-full bg-[#111827]/80 text-[#A0AEC0] text-xs">
                        {getColumnCards('resolved').length}
                      </div>
                    </div>
                    <button 
                      className="p-1.5 rounded-full hover:bg-[#111827]/80 transition-colors"
                      onClick={() => openCardModal({ ...newCardForm, status: 'resolved' } as any)}
                    >
                      <Plus className="w-4 h-4 text-[#A0AEC0]" />
                    </button>
                  </div>
                  
                  <div 
                    className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar pb-4"
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, 'resolved')}
                  >
                    <AnimatePresence>
                      {getColumnCards('resolved').map((card, index) => (
                        <motion.div 
                          key={card.id}
                          className={`${getCardColorClasses(card.color).bg} rounded-xl border ${getCardColorClasses(card.color).border} hover:shadow-lg transition-all duration-200 cursor-pointer group relative`}
                          initial={{ opacity: 0, y: 20, scale: 0.95 }}
                          animate={{ 
                            opacity: 1, 
                            y: 0, 
                            scale: 1, 
                            transition: { delay: index * 0.05 + 0.2, duration: 0.2 } 
                          }}
                          exit={{ opacity: 0, y: -20, transition: { duration: 0.2 } }}
                          whileHover={{ y: -3, boxShadow: '0 10px 25px rgba(30, 41, 59, 0.25)' }}
                          style={{ marginTop: index > 0 ? '-5px' : '0' }}
                          onClick={() => openCardModal(card)}
                          draggable
                          onDragStart={(e) => handleDragStart(e, card)}
                          onDragEnd={handleDragEnd}
                          onContextMenu={(e) => handleContextMenu(e, 'card', card.id)}
                        >
                          <div className="p-4">
                            <h3 className={`font-medium mb-2 ${getCardColorClasses(card.color).text}`}>{card.title}</h3>
                            <p className="text-sm text-[#A0AEC0] mb-3 line-clamp-2">{card.content}</p>
                            <div className="flex flex-wrap gap-1.5 mb-3">
                              {card.tags.slice(0, 3).map((tag, tagIndex) => (
                                <span 
                                  key={tagIndex}
                                  className="text-xs px-2 py-0.5 rounded-full bg-[#1E293B]/80 text-[#CBD5E1]"
                                >
                                  {tag}
                                </span>
                              ))}
                              {card.tags.length > 3 && (
                                <span className="text-xs px-2 py-0.5 rounded-full bg-[#1E293B]/80 text-[#CBD5E1]">
                                  +{card.tags.length - 3}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1 text-xs text-[#A0AEC0]">
                                <Clock className="w-3 h-3" />
                                <span>{card.lastUpdated}</span>
                              </div>
                              <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                  className="p-1 rounded-full hover:bg-[#111827]/50"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleContextMenu(e, 'card', card.id);
                                  }}
                                >
                                  <MoreVertical className="w-4 h-4 text-[#A0AEC0]" />
                                </button>
                              </div>
                            </div>
                          </div>
                          
                          {/* Project badge if assigned */}
                          {card.project && (
                            <div className="absolute -top-2 -left-2 px-2 py-0.5 rounded-lg bg-[#4E8BED]/30 text-[#4E8BED] text-xs backdrop-blur-sm">
                              {projects.find(p => p.id === card.project)?.name}
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        )}
        
        {/* Meeting View (Chat Interface) */}
        {activeView === 'meeting' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-12rem)]"
          >
            {/* Sidebar - Meeting List */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="lg:col-span-1 h-full"
            >
              <div className="bg-[#111827]/95 backdrop-blur-xl rounded-2xl border border-[#2D3748]/50 shadow-lg overflow-hidden h-full">
                <div className="p-4 border-b border-[#2D3748]/70 bg-[#0F1629]/95 backdrop-blur-xl">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#4E8BED] to-[#60A5FA] flex items-center justify-center shadow-lg shadow-[#4E8BED]/20">
                        <MessageSquare className="w-4 h-4 text-white" />
                      </div>
                      <h2 className="text-lg font-bold text-white">Strategy Meetings</h2>
                    </div>
                    <motion.button 
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      className="p-2 rounded-full bg-gradient-to-r from-[#4E8BED] to-[#60A5FA] shadow-lg shadow-[#4E8BED]/20"
                      onClick={createNewMeeting}
                    >
                      <Plus className="w-4 h-4 text-white" />
                    </motion.button>
                  </div>
                  
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search meetings..."
                      className="w-full bg-[#0A0F1E]/70 border border-[#2D3748]/80 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4E8BED] focus:border-transparent"
                    />
                    <Search className="w-4 h-4 text-[#A0AEC0] absolute left-3 top-1/2 transform -translate-y-1/2" />
                  </div>
                </div>
                
                <div className="p-3 overflow-y-auto h-[calc(100%-105px)] custom-scrollbar">
                  <AnimatePresence>
                    <div className="space-y-3">
                      {meetings.map((meeting, index) => (
                        <motion.div 
                          key={meeting.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: 0.1 + index * 0.05 }}
                          className={`p-4 rounded-xl cursor-pointer group transition-all duration-200 ${
                            selectedMeeting?.id === meeting.id 
                              ? 'bg-[#1E293B]/95 border-[#4E8BED]/30 shadow-lg shadow-[#4E8BED]/5 border' 
                              : 'bg-[#111827]/70 hover:bg-[#1E293B]/70 border border-[#2D3748]/50 hover:border-[#4E8BED]/20'
                          }`}
                          onClick={() => selectMeeting(meeting)}
                        >
                          <h3 className={`font-medium mb-2 text-sm ${selectedMeeting?.id === meeting.id ? 'text-[#4E8BED]' : 'text-white group-hover:text-[#4E8BED]'} transition-colors`}>
                            {meeting.title}
                          </h3>
                          <div className="flex items-center gap-3 mb-3">
                            <div className="flex items-center gap-1 text-xs text-[#A0AEC0]">
                              <MessageSquare className="w-3 h-3" />
                              <span>{meeting.messages} messages</span>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-[#A0AEC0]">
                              <Clock className="w-3 h-3" />
                              <span>{meeting.time}</span>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {meeting.tags.map((tag, tagIndex) => (
                              <span 
                                key={tagIndex}
                                className={`text-xs px-2 py-0.5 rounded-full ${
                                  selectedMeeting?.id === meeting.id 
                                    ? 'bg-[#4E8BED]/20 text-[#4E8BED]' 
                                    : 'bg-[#1E293B]/80 text-[#A0AEC0] group-hover:bg-[#4E8BED]/10 group-hover:text-[#4E8BED]/80'
                                } transition-colors`}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </motion.div>
                      ))}
                      
                      {meetings.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-8 text-center">
                          <MessageSquare className="w-12 h-12 text-[#2D3748] mb-4" />
                          <h3 className="text-lg font-medium text-[#A0AEC0] mb-2">No meetings yet</h3>
                          <p className="text-sm text-[#64748B]">Start a new meeting to chat with Maven</p>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="mt-4 px-4 py-2 bg-gradient-to-r from-[#4E8BED] to-[#60A5FA] text-white rounded-xl text-sm font-medium flex items-center gap-2 shadow-lg shadow-[#4E8BED]/20"
                            onClick={createNewMeeting}
                          >
                            <Plus className="w-4 h-4" />
                            <span>New Meeting</span>
                          </motion.button>
                        </div>
                      )}
                    </div>
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
            
            {/* Main Chat Area */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="lg:col-span-3 h-full"
            >
              <div className="bg-[#111827]/95 backdrop-blur-xl rounded-2xl border border-[#2D3748]/50 shadow-lg overflow-hidden h-full flex flex-col">
                {selectedMeeting ? (
                  <>
                    {/* Chat Header */}
                    <div className="p-4 border-b border-[#2D3748]/70 bg-[#0F1629]/95 backdrop-blur-xl">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#4E8BED] to-[#60A5FA] flex items-center justify-center shadow-lg shadow-[#4E8BED]/20">
                            <Brain className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h2 className="text-lg font-bold text-white">{selectedMeeting.title}</h2>
                            <div className="flex items-center gap-2 text-xs text-[#A0AEC0]">
                              <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                <span>{selectedMeeting.time}</span>
                              </div>
                              <span>•</span>
                              <div className="flex items-center gap-1">
                                <MessageSquare className="w-3 h-3" />
                                <span>{messages.length} messages</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button className="p-2 rounded-full hover:bg-[#1E293B]/70 transition-colors">
                            <Download className="w-4 h-4 text-[#A0AEC0]" />
                          </button>
                          <button className="p-2 rounded-full hover:bg-[#1E293B]/70 transition-colors">
                            <Share2 className="w-4 h-4 text-[#A0AEC0]" />
                          </button>
                          <button className="p-2 rounded-full hover:bg-[#1E293B]/70 transition-colors">
                            <MoreHorizontal className="w-4 h-4 text-[#A0AEC0]" />
                          </button>
                        </div>
                      </div>
                    </div>
                    
                    {/* Chat Messages */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar relative bg-[#0A0F1E]/70">
                      {/* Decorative elements */}
                      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-10">
                        <div className="absolute w-full h-full bg-[url('/circuit-board.svg')] opacity-5"></div>
                        <div className="absolute top-0 right-0 w-80 h-80 bg-[#4E8BED] rounded-full blur-[120px] opacity-10"></div>
                        <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#60A5FA] rounded-full blur-[120px] opacity-10"></div>
                      </div>
                      
                      <AnimatePresence>
                        {messages.map((message) => (
                          <motion.div 
                            key={message.id} 
                            className={`flex items-start gap-4 ${message.role === 'user' ? 'justify-end' : ''}`}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            {message.role === 'assistant' && (
                              <motion.div 
                                className="w-10 h-10 rounded-full bg-gradient-to-r from-[#4E8BED] to-[#60A5FA] flex items-center justify-center shadow-lg shadow-[#4E8BED]/10"
                                whileHover={{ scale: 1.05 }}
                                transition={{ duration: 0.2 }}
                              >
                                <Brain className="w-5 h-5 text-white" />
                              </motion.div>
                            )}
                            
                            <motion.div 
                              className={`max-w-[80%] p-4 rounded-xl backdrop-blur-sm ${
                                message.role === 'assistant' 
                                  ? 'bg-[#1E293B]/80 border border-[#4E8BED]/20' 
                                  : 'bg-gradient-to-r from-[#4E8BED] to-[#60A5FA] text-white'
                              }`}
                              whileHover={{ scale: 1.01 }}
                              transition={{ duration: 0.2 }}
                            >
                              {message.isLoading ? (
                                <div className="flex items-center gap-2">
                                  <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                  >
                                    <Loader className="w-4 h-4 text-[#4E8BED]" />
                                  </motion.div>
                                  <span className="text-[#A0AEC0]">Maven is thinking...</span>
                                </div>
                              ) : (
                                <>
                                  <div className="mb-1 flex items-center justify-between">
                                    <span className="text-xs font-medium text-[#CBD5E1]">
                                      {message.role === 'assistant' ? 'Maven AI' : 'You'}
                                    </span>
                                    <span className="text-xs text-[#A0AEC0]">{message.timestamp}</span>
                                  </div>
                                  <div className="whitespace-pre-line">
                                    {message.content.split('\n').map((paragraph, index) => (
                                      <p key={index} className={`${index > 0 ? 'mt-3' : ''} ${message.role === 'assistant' ? 'text-[#CBD5E1]' : ''} leading-relaxed`}>
                                        {paragraph}
                                      </p>
                                    ))}
                                  </div>
                                </>
                              )}
                            </motion.div>
                            
                            {message.role === 'user' && (
                              <motion.div 
                                className="w-10 h-10 rounded-full bg-[#1E293B] border border-[#4E8BED]/30 flex items-center justify-center shadow-md"
                                whileHover={{ scale: 1.05 }}
                                transition={{ duration: 0.2 }}
                              >
                                <span className="text-white font-bold">U</span>
                              </motion.div>
                            )}
                          </motion.div>
                        ))}
                      </AnimatePresence>
                      
                      {/* Empty state when no messages */}
                      {messages.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center text-center py-12">
                          <motion.div 
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5, type: "spring" }}
                            className="w-20 h-20 rounded-full bg-gradient-to-r from-[#4E8BED]/20 to-[#60A5FA]/20 flex items-center justify-center mb-4"
                          >
                            <Sparkles className="w-10 h-10 text-[#4E8BED]" />
                          </motion.div>
                          <motion.h3 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.2 }}
                            className="text-xl font-bold text-white mb-2"
                          >
                            New Strategy Session
                          </motion.h3>
                          <motion.p 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.3 }}
                            className="text-[#A0AEC0] max-w-md mb-8"
                          >
                            Start a conversation with Maven to discuss product strategy, prioritization, or user research
                          </motion.p>
                        </div>
                      )}
                      
                      <div ref={messagesEndRef} />
                    </div>
                    
                    {/* Input Area */}
                    <div className="p-4 border-t border-[#2D3748]/70 bg-[#0F1629]/95 backdrop-blur-xl">
                      <div className="relative">
                        <textarea
                          ref={inputRef}
                          className="w-full px-4 py-3 pr-12 bg-[#0A0F1E]/90 border border-[#2D3748]/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4E8BED] focus:border-transparent resize-none shadow-inner text-white"
                          placeholder="Ask Maven about your product strategy..."
                          rows={3}
                          value={messageInput}
                          onChange={(e) => setMessageInput(e.target.value)}
                          onKeyDown={handleKeyDown}
                          disabled={isLoading}
                        />
                        <motion.button 
                          className="absolute bottom-3 right-3 p-2 rounded-full bg-gradient-to-r from-[#4E8BED] to-[#60A5FA] text-white shadow-lg shadow-[#4E8BED]/20 disabled:opacity-50"
                          onClick={handleSendMessage}
                          disabled={messageInput.trim() === '' || isLoading}
                          whileHover={{ scale: 1.1, boxShadow: '0 0 15px rgba(78, 139, 237, 0.4)' }}
                          whileTap={{ scale: 0.9 }}
                        >
                          {isLoading ? (
                            <Loader className="w-5 h-5 animate-spin" />
                          ) : (
                            <Send className="w-5 h-5" />
                          )}
                        </motion.button>
                      </div>
                      
                      {/* Suggestion Chips */}
                      <div className="mt-4 flex flex-wrap gap-2">
                        <motion.button 
                          className="px-3 py-1.5 rounded-full bg-[#4E8BED]/10 text-[#4E8BED] text-sm hover:bg-[#4E8BED]/20 transition-colors flex items-center gap-1.5 border border-[#4E8BED]/20"
                          onClick={() => setMessageInput("How should we prioritize our Q3 features?")}
                          whileHover={{ scale: 1.02, y: -2 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Target className="w-3 h-3" />
                          <span>Prioritization help</span>
                        </motion.button>
                        <motion.button 
                          className="px-3 py-1.5 rounded-full bg-[#4E8BED]/10 text-[#4E8BED] text-sm hover:bg-[#4E8BED]/20 transition-colors flex items-center gap-1.5 border border-[#4E8BED]/20"
                          onClick={() => setMessageInput("What metrics should we track for our new feature?")}
                          whileHover={{ scale: 1.02, y: -2 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <BarChart3 className="w-3 h-3" />
                          <span>Metrics advice</span>
                        </motion.button>
                        <motion.button 
                          className="px-3 py-1.5 rounded-full bg-[#4E8BED]/10 text-[#4E8BED] text-sm hover:bg-[#4E8BED]/20 transition-colors flex items-center gap-1.5 border border-[#4E8BED]/20"
                          onClick={() => setMessageInput("Help me create a user research plan")}
                          whileHover={{ scale: 1.02, y: -2 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Users className="w-3 h-3" />
                          <span>Research plan</span>
                        </motion.button>
                      </div>
                    </div>
                  </>
                ) : (
                  // Empty state - No meeting selected
                  <div className="flex flex-col items-center justify-center h-full text-center p-8">
                    <motion.div
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.5, type: "spring" }}
                      className="w-24 h-24 rounded-full bg-gradient-to-r from-[#4E8BED]/20 to-[#60A5FA]/20 flex items-center justify-center mb-6"
                    >
                      <Brain className="w-12 h-12 text-[#4E8BED]" />
                    </motion.div>
                    
                    <motion.h2 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: 0.2 }}
                      className="text-3xl font-bold mb-3 bg-gradient-to-r from-[#4E8BED] to-[#60A5FA] text-transparent bg-clip-text"
                    >
                      Start a Strategy Meeting
                    </motion.h2>
                    
                    <motion.p 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: 0.3 }}
                      className="text-[#A0AEC0] max-w-md mb-8 text-lg"
                    >
                      Choose a meeting from the sidebar or create a new one to start collaborating with Maven on your product strategy
                    </motion.p>
                    
                    <motion.button
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: 0.4 }}
                      className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#4E8BED] to-[#60A5FA] text-white font-medium flex items-center gap-3 shadow-lg shadow-[#4E8BED]/20"
                      onClick={createNewMeeting}
                      whileHover={{ 
                        scale: 1.05, 
                        boxShadow: '0 0 25px rgba(78, 139, 237, 0.4)',
                        transition: { duration: 0.2 } 
                      }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <Plus className="w-5 h-5" />
                      Start New Meeting
                      <motion.div
                        className="absolute inset-0 rounded-xl bg-white opacity-0"
                        whileHover={{ opacity: 0.1 }}
                        transition={{ duration: 0.2 }}
                      />
                    </motion.button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
      
      {/* Settings Button */}
      <motion.div 
        className="fixed bottom-6 right-6"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1, duration: 0.3 }}
      >
        <motion.button
          className="w-14 h-14 rounded-full bg-gradient-to-r from-[#4E8BED] to-[#60A5FA] shadow-lg shadow-[#4E8BED]/20 flex items-center justify-center"
          whileHover={{ 
            scale: 1.1, 
            boxShadow: '0 0 25px rgba(78, 139, 237, 0.4)',
            rotate: 180,
            transition: { duration: 0.5 } 
          }}
          whileTap={{ scale: 0.95 }}
        >
          <Settings className="w-6 h-6 text-white" />
          <motion.div
            className="absolute inset-0 rounded-full bg-white opacity-0"
            whileHover={{ opacity: 0.1 }}
            transition={{ duration: 0.2 }}
          />
        </motion.button>
      </motion.div>
      
      {/* Context Menu */}
      {contextMenu && contextMenu.visible && (
        <motion.div
          className="fixed bg-[#111827]/95 backdrop-blur-xl border border-[#2D3748]/70 rounded-xl shadow-xl overflow-hidden z-50"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.1 }}
          style={{ 
            left: `${contextMenu.x}px`, 
            top: `${contextMenu.y}px`,
            transform: 'translate(-50%, -50%)'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {contextMenu.type === 'card' && (
            <div className="w-44">
              <button
                className="w-full text-left px-4 py-2.5 hover:bg-[#1E293B] transition-colors flex items-center gap-2 text-[#CBD5E1]"
                onClick={() => {
                  const card = cards.find(c => c.id === contextMenu.id);
                  if (card) openCardModal(card);
                  setContextMenu(null);
                }}
              >
                <Edit3 className="w-4 h-4 text-[#4E8BED]" />
                <span>Edit Card</span>
              </button>
              <button
                className="w-full text-left px-4 py-2.5 hover:bg-[#1E293B] transition-colors flex items-center gap-2 text-[#CBD5E1]"
                onClick={() => {
                  deleteCard(contextMenu.id);
                }}
              >
                <Trash2 className="w-4 h-4 text-red-500" />
                <span>Delete Card</span>
              </button>
              <button
                className="w-full text-left px-4 py-2.5 hover:bg-[#1E293B] transition-colors flex items-center gap-2 text-[#CBD5E1]"
                onClick={() => {
                  // Archive functionality would go here
                  setContextMenu(null);
                }}
              >
                <Archive className="w-4 h-4 text-[#A0AEC0]" />
                <span>Archive Card</span>
              </button>
            </div>
          )}
          
          {contextMenu.type === 'project' && (
            <div className="w-44">
              <button
                className="w-full text-left px-4 py-2.5 hover:bg-[#1E293B] transition-colors flex items-center gap-2 text-[#CBD5E1]"
                onClick={() => {
                  deleteProject(contextMenu.id);
                }}
              >
                <Trash2 className="w-4 h-4 text-red-500" />
                <span>Delete Project</span>
              </button>
              <button
                className="w-full text-left px-4 py-2.5 hover:bg-[#1E293B] transition-colors flex items-center gap-2 text-[#CBD5E1]"
                onClick={() => {
                  // Rename project functionality would go here
                  setContextMenu(null);
                }}
              >
                <Edit3 className="w-4 h-4 text-[#4E8BED]" />
                <span>Rename Project</span>
              </button>
            </div>
          )}
        </motion.div>
      )}

      {/* New Card Modal */}
      <AnimatePresence>
        {showCardModal && (
          <motion.div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCardModal(false)}
          >
            <motion.div
              className="bg-[#111827]/95 backdrop-blur-xl rounded-2xl w-full max-w-2xl border border-[#2D3748]/70 shadow-2xl"
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-[#2D3748]/50">
                <h2 className="text-xl font-bold text-white">
                  {selectedCard ? 'Edit Card' : 'Create New Card'}
                </h2>
              </div>
              
              <div className="p-6 space-y-6">
                <div>
                  <label htmlFor="card-title" className="block text-sm font-medium text-[#CBD5E1] mb-2">
                    Title
                  </label>
                  <input
                    type="text"
                    id="card-title"
                    className="w-full bg-[#0A0F1E]/80 border border-[#2D3748]/80 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-[#4E8BED] focus:border-transparent"
                    placeholder="Enter card title"
                    value={newCardForm.title}
                    onChange={(e) => setNewCardForm({...newCardForm, title: e.target.value})}
                    autoFocus
                  />
                </div>
                
                <div>
                  <label htmlFor="card-content" className="block text-sm font-medium text-[#CBD5E1] mb-2">
                    Content
                  </label>
                  <textarea
                    id="card-content"
                    className="w-full bg-[#0A0F1E]/80 border border-[#2D3748]/80 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-[#4E8BED] focus:border-transparent resize-none"
                    placeholder="Enter card content"
                    rows={4}
                    value={newCardForm.content}
                    onChange={(e) => setNewCardForm({...newCardForm, content: e.target.value})}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="card-status" className="block text-sm font-medium text-[#CBD5E1] mb-2">
                      Status
                    </label>
                    <select
                      id="card-status"
                      className="w-full bg-[#0A0F1E]/80 border border-[#2D3748]/80 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-[#4E8BED] focus:border-transparent"
                      value={newCardForm.status}
                      onChange={(e) => setNewCardForm({...newCardForm, status: e.target.value as any})}
                    >
                      <option value="explore">Explore</option>
                      <option value="in-discussion">In Discussion</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-[#CBD5E1] mb-2">
                      Card Color
                    </label>
                    <div className="relative">
                      <button
                        className={`w-full flex items-center justify-between bg-[#0A0F1E]/80 border border-[#2D3748]/80 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-[#4E8BED] focus:border-transparent`}
                        onClick={() => setShowColorPicker(!showColorPicker)}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-4 h-4 rounded-full ${getCardColorClasses(newCardForm.color).bg}`}></div>
                          <span>{colorOptions.find(c => c.id === newCardForm.color)?.name || 'Blue'}</span>
                        </div>
                        <ChevronDown className="w-4 h-4 text-[#A0AEC0]" />
                      </button>
                      
                      {/* Color picker dropdown */}
                      {showColorPicker && (
                        <div className="absolute top-full left-0 mt-2 w-full bg-[#111827]/95 backdrop-blur-xl rounded-xl border border-[#2D3748]/70 shadow-xl z-10 p-3">
                          <div className="grid grid-cols-3 gap-3">
                            {colorOptions.map((color) => (
                              <button
                                key={color.id}
                                className={`flex items-center gap-2 p-2 rounded-lg hover:bg-[#1E293B]/50 ${
                                  newCardForm.color === color.id ? 'bg-[#1E293B]/80 border border-[#4E8BED]/30' : ''
                                }`}
                                onClick={() => {
                                  setNewCardForm({...newCardForm, color: color.id});
                                  setShowColorPicker(false);
                                }}
                              >
                                <div className={`w-4 h-4 rounded-full ${color.bg}`}></div>
                                <span className="text-sm text-white">{color.name}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                <div>
                  <label htmlFor="card-tags" className="block text-sm font-medium text-[#CBD5E1] mb-2">
                    Tags
                  </label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {newCardForm.tags.map((tag, index) => (
                      <div key={index} className="flex items-center gap-1 bg-[#1E293B] px-2 py-1 rounded-lg text-[#CBD5E1] text-sm">
                        <span>{tag}</span>
                        <button 
                          className="p-0.5 rounded-full hover:bg-[#2D3748]/80"
                          onClick={() => setNewCardForm({
                            ...newCardForm, 
                            tags: newCardForm.tags.filter((_, i) => i !== index)
                          })}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                    
                    {newCardForm.tags.length === 0 && (
                      <span className="text-sm text-[#64748B]">No tags added yet</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="flex-grow bg-[#0A0F1E]/80 border border-[#2D3748]/80 rounded-xl px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-[#4E8BED] focus:border-transparent"
                      placeholder="Add a tag"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                          setNewCardForm({
                            ...newCardForm,
                            tags: [...newCardForm.tags, e.currentTarget.value.trim()]
                          });
                          e.currentTarget.value = '';
                        }
                      }}
                    />
                    <button
                      className="px-4 py-2 bg-[#1E293B] rounded-xl text-[#CBD5E1] hover:bg-[#2D3748] transition-colors"
                      onClick={(e) => {
                        const input = e.currentTarget.previousSibling as HTMLInputElement;
                        if (input.value.trim()) {
                          setNewCardForm({
                            ...newCardForm,
                            tags: [...newCardForm.tags, input.value.trim()]
                          });
                          input.value = '';
                        }
                      }}
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Project selection */}
                <div>
                  <label htmlFor="card-project" className="block text-sm font-medium text-[#CBD5E1] mb-2">
                    Project (Optional)
                  </label>
                  <select
                    id="card-project"
                    className="w-full bg-[#0A0F1E]/80 border border-[#2D3748]/80 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-[#4E8BED] focus:border-transparent"
                    value={selectedCard?.project || activeProject || ''}
                    onChange={(e) => {
                      const projectId = e.target.value ? parseInt(e.target.value) : null;
                      setNewCardForm({...newCardForm, project: projectId});
                    }}
                  >
                    <option value="">None</option>
                    {projects.map(project => (
                      <option key={project.id} value={project.id}>{project.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="p-6 border-t border-[#2D3748]/50 flex justify-end gap-3">
                <button
                  className="px-4 py-2 rounded-xl bg-[#1E293B] text-[#CBD5E1] hover:bg-[#2D3748] transition-colors"
                  onClick={() => setShowCardModal(false)}
                >
                  Cancel
                </button>
                <motion.button
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#4E8BED] to-[#60A5FA] text-white font-medium shadow-md shadow-[#4E8BED]/10 disabled:opacity-50"
                  onClick={handleCardSubmit}
                  disabled={newCardForm.title.trim() === ''}
                  whileHover={{ 
                    scale: 1.03, 
                    boxShadow: '0 0 15px rgba(78, 139, 237, 0.3)',
                    transition: { duration: 0.2 } 
                  }}
                  whileTap={{ scale: 0.97 }}
                >
                  {selectedCard ? 'Update Card' : 'Create Card'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* New Project Modal */}
      <AnimatePresence>
        {showProjectModal && (
          <motion.div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowProjectModal(false)}
          >
            <motion.div
              className="bg-[#111827]/95 backdrop-blur-xl rounded-2xl w-full max-w-md border border-[#2D3748]/70 shadow-2xl"
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-[#2D3748]/50">
                <h2 className="text-xl font-bold text-white">Create New Project</h2>
              </div>
              
              <div className="p-6 space-y-6">
                <div>
                  <label htmlFor="project-name" className="block text-sm font-medium text-[#CBD5E1] mb-2">
                    Project Name
                  </label>
                  <input
                    type="text"
                    id="project-name"
                    className="w-full bg-[#0A0F1E]/80 border border-[#2D3748]/80 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-[#4E8BED] focus:border-transparent"
                    placeholder="Enter project name"
                    value={newProjectForm.name}
                    onChange={(e) => setNewProjectForm({...newProjectForm, name: e.target.value})}
                    autoFocus
                  />
                </div>
                
                <div>
                  <label htmlFor="project-description" className="block text-sm font-medium text-[#CBD5E1] mb-2">
                    Description
                  </label>
                  <textarea
                    id="project-description"
                    className="w-full bg-[#0A0F1E]/80 border border-[#2D3748]/80 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-[#4E8BED] focus:border-transparent resize-none"
                    placeholder="Enter project description"
                    rows={3}
                    value={newProjectForm.description}
                    onChange={(e) => setNewProjectForm({...newProjectForm, description: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="p-6 border-t border-[#2D3748]/50 flex justify-end gap-3">
                <button
                  className="px-4 py-2 rounded-xl bg-[#1E293B] text-[#CBD5E1] hover:bg-[#2D3748] transition-colors"
                  onClick={() => setShowProjectModal(false)}
                >
                  Cancel
                </button>
                <motion.button
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#4E8BED] to-[#60A5FA] text-white font-medium shadow-md shadow-[#4E8BED]/10 disabled:opacity-50"
                  onClick={handleProjectSubmit}
                  disabled={newProjectForm.name.trim() === ''}
                  whileHover={{ 
                    scale: 1.03, 
                    boxShadow: '0 0 15px rgba(78, 139, 237, 0.3)',
                    transition: { duration: 0.2 } 
                  }}
                  whileTap={{ scale: 0.97 }}
                >
                  Create Project
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Strategize;