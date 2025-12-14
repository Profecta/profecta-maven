import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  Calendar, 
  User, 
  Clock, 
  ArrowRight, 
  BookOpen, 
  TrendingUp, 
  Star, 
  Share2, 
  Bookmark, 
  Eye, 
  MessageSquare, 
  ChevronRight, 
  Sparkles, 
  Brain, 
  Target, 
  Zap, 
  Mail, 
  X, 
  ExternalLink,
  Tag,
  Heart,
  ChevronLeft,
  ArrowUpRight,
  Bot,
  Lightbulb,
  BarChart3,
  Users,
  Rocket
} from 'lucide-react';
import Navigation from '../components/Navigation';

interface Article {
  id: string;
  title: string;
  excerpt: string;
  content?: string;
  author: {
    name: string;
    type: 'human' | 'ai';
    avatar?: string;
  };
  publishedDate: string;
  readTime: number;
  tags: string[];
  category: string;
  featured: boolean;
  thumbnail: string;
  views: number;
  likes: number;
  comments: number;
  bookmarked?: boolean;
}

interface Category {
  id: string;
  name: string;
  count: number;
  icon: React.ReactNode;
  color: string;
}

function Insights() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // State management
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [showNewsletter, setShowNewsletter] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [bookmarkedArticles, setBookmarkedArticles] = useState<Set<string>>(new Set());
  const [likedArticles, setLikedArticles] = useState<Set<string>>(new Set());

  // Mock data - will be replaced with API integration
  const categories: Category[] = [
    { id: 'all', name: 'All Articles', count: 47, icon: <BookOpen className="w-4 h-4" />, color: 'from-gray-400 to-gray-600' },
    { id: 'frameworks', name: 'Frameworks', count: 12, icon: <Target className="w-4 h-4" />, color: 'from-accent-blue to-blue-600' },
    { id: 'ai', name: 'AI & Product', count: 8, icon: <Brain className="w-4 h-4" />, color: 'from-purple-400 to-purple-600' },
    { id: 'strategy', name: 'Strategy', count: 15, icon: <Lightbulb className="w-4 h-4" />, color: 'from-yellow-400 to-orange-500' },
    { id: 'metrics', name: 'Metrics', count: 9, icon: <BarChart3 className="w-4 h-4" />, color: 'from-green-400 to-green-600' },
    { id: 'career', name: 'Career', count: 6, icon: <TrendingUp className="w-4 h-4" />, color: 'from-pink-400 to-red-500' },
    { id: 'profecta', name: 'Profecta Updates', count: 4, icon: <Rocket className="w-4 h-4" />, color: 'from-accent-blue to-green-400' }
  ];

  const articles: Article[] = [
    {
      id: 'article-001',
      title: 'How Top PMs Use the HEART Framework to Drive Product Success',
      excerpt: 'Unlock actionable strategies for driving engagement and retention using Google\'s HEART metrics framework. Learn how to measure Happiness, Engagement, Adoption, Retention, and Task success.',
      author: { name: 'Profecta Maven', type: 'ai' },
      publishedDate: '2024-01-15',
      readTime: 8,
      tags: ['Frameworks', 'Metrics', 'Google', 'Analytics'],
      category: 'frameworks',
      featured: true,
      thumbnail: 'https://images.pexels.com/photos/590022/pexels-photo-590022.jpeg?auto=compress&cs=tinysrgb&w=800',
      views: 2847,
      likes: 156,
      comments: 23,
      content: `# How Top PMs Use the HEART Framework to Drive Product Success

The HEART framework, developed by Google, provides a comprehensive approach to measuring user experience and product success. This framework helps product managers focus on what truly matters: creating products that users love and find valuable.

## What is the HEART Framework?

HEART stands for:
- **Happiness**: User satisfaction and perceived value
- **Engagement**: Level of user involvement with your product
- **Adoption**: New users embracing your product
- **Retention**: Users returning to your product
- **Task Success**: Efficiency and effectiveness of user actions

## Implementation Strategy

### 1. Define Your Goals
Start by identifying what success looks like for each dimension of HEART. This varies by product type and business model.

### 2. Choose the Right Signals
Select metrics that accurately reflect each dimension. For example:
- Happiness: NPS scores, user satisfaction surveys
- Engagement: Daily/monthly active users, session duration
- Adoption: Sign-up rates, feature adoption
- Retention: Churn rate, return user percentage
- Task Success: Completion rates, error rates

### 3. Set Up Measurement
Implement tracking and analytics to capture your chosen signals consistently and accurately.

## Real-World Applications

Top product teams use HEART to:
- Prioritize feature development
- Identify areas for improvement
- Communicate impact to stakeholders
- Make data-driven decisions

The framework's power lies in its holistic approach—it prevents teams from optimizing for one metric at the expense of overall user experience.`
    },
    {
      id: 'article-002',
      title: 'The Rise of AI Product Managers: Skills for the Future',
      excerpt: 'As AI transforms product development, PMs need new skills to stay relevant. Explore the evolving role of product managers in an AI-first world.',
      author: { name: 'Sarah Chen', type: 'human' },
      publishedDate: '2024-01-12',
      readTime: 6,
      tags: ['AI', 'Career', 'Future of Work', 'Skills'],
      category: 'ai',
      featured: false,
      thumbnail: 'https://images.pexels.com/photos/8386440/pexels-photo-8386440.jpeg?auto=compress&cs=tinysrgb&w=800',
      views: 1923,
      likes: 89,
      comments: 15
    },
    {
      id: 'article-003',
      title: 'Building Product Roadmaps That Actually Work',
      excerpt: 'Learn how to create roadmaps that balance stakeholder needs, technical constraints, and user value. Includes templates and real examples.',
      author: { name: 'Profecta Maven', type: 'ai' },
      publishedDate: '2024-01-10',
      readTime: 12,
      tags: ['Roadmaps', 'Strategy', 'Planning', 'Stakeholders'],
      category: 'strategy',
      featured: false,
      thumbnail: 'https://images.pexels.com/photos/7688336/pexels-photo-7688336.jpeg?auto=compress&cs=tinysrgb&w=800',
      views: 3156,
      likes: 201,
      comments: 34
    },
    {
      id: 'article-004',
      title: 'The Product Manager\'s Guide to A/B Testing',
      excerpt: 'Master the art and science of A/B testing. From hypothesis formation to statistical significance, learn how to run experiments that drive growth.',
      author: { name: 'Marcus Rodriguez', type: 'human' },
      publishedDate: '2024-01-08',
      readTime: 10,
      tags: ['A/B Testing', 'Experimentation', 'Growth', 'Data'],
      category: 'metrics',
      featured: false,
      thumbnail: 'https://images.pexels.com/photos/590016/pexels-photo-590016.jpeg?auto=compress&cs=tinysrgb&w=800',
      views: 2634,
      likes: 142,
      comments: 28
    },
    {
      id: 'article-005',
      title: 'From IC to Director: Scaling Your PM Career',
      excerpt: 'Navigate the transition from individual contributor to product leader. Learn the skills, mindset shifts, and strategies for advancing your PM career.',
      author: { name: 'Alex Kim', type: 'human' },
      publishedDate: '2024-01-05',
      readTime: 9,
      tags: ['Career Growth', 'Leadership', 'Management', 'Skills'],
      category: 'career',
      featured: false,
      thumbnail: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=800',
      views: 1876,
      likes: 98,
      comments: 19
    },
    {
      id: 'article-006',
      title: 'Introducing Profecta 2.0: Enhanced AI Capabilities',
      excerpt: 'Discover the latest updates to Profecta, including improved Maven AI responses, new skill sprint formats, and enhanced team collaboration features.',
      author: { name: 'Profecta Team', type: 'human' },
      publishedDate: '2024-01-03',
      readTime: 5,
      tags: ['Product Updates', 'AI', 'Features', 'Collaboration'],
      category: 'profecta',
      featured: false,
      thumbnail: 'https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg?auto=compress&cs=tinysrgb&w=800',
      views: 4521,
      likes: 287,
      comments: 56
    }
  ];

  // Filter articles based on category and search
  const filteredArticles = articles.filter(article => {
    const matchesCategory = selectedCategory === 'all' || article.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesCategory && matchesSearch;
  });

  const featuredArticle = articles.find(article => article.featured);
  const regularArticles = filteredArticles.filter(article => !article.featured);

  // Handle article interactions
  const toggleBookmark = (articleId: string) => {
    setBookmarkedArticles(prev => {
      const newSet = new Set(prev);
      if (newSet.has(articleId)) {
        newSet.delete(articleId);
      } else {
        newSet.add(articleId);
      }
      return newSet;
    });
  };

  const toggleLike = (articleId: string) => {
    setLikedArticles(prev => {
      const newSet = new Set(prev);
      if (newSet.has(articleId)) {
        newSet.delete(articleId);
      } else {
        newSet.add(articleId);
      }
      return newSet;
    });
  };

  const handleNewsletterSignup = () => {
    if (newsletterEmail.trim()) {
      // Handle newsletter signup
      alert('Thanks for subscribing! You\'ll receive our latest insights.');
      setNewsletterEmail('');
      setShowNewsletter(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getCategoryById = (id: string) => categories.find(cat => cat.id === id);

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
        <motion.div 
          className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gradient-primary opacity-5 rounded-full blur-[100px]"
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.05, 0.08, 0.05]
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

      {/* Hero Section */}
      <header className="container mx-auto px-4 pt-32 pb-16 relative z-10">
        <div className="max-w-6xl mx-auto text-center">
          <motion.h1 
            className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-primary text-transparent bg-clip-text"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            Insights
          </motion.h1>
          
          <motion.p 
            className="text-xl md:text-2xl text-secondary mb-12 max-w-4xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Product management wisdom, actionable frameworks, and stories from the edge of innovation - curated and created by Profecta's AI and expert community.
          </motion.p>

          {/* Search and Filter Bar */}
          <motion.div
            className="max-w-2xl mx-auto mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-secondary" />
              <input
                type="text"
                placeholder="Search insights, frameworks, and strategies..."
                className="w-full pl-12 pr-4 py-4 bg-background-light/60 backdrop-blur-xl border-2 border-secondary/20 rounded-2xl focus:outline-none focus:border-accent-blue transition-all duration-300 text-lg"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </motion.div>
        </div>
      </header>

      {/* Categories */}
      <section className="container mx-auto px-4 pb-8 relative z-10">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="flex flex-wrap gap-3 justify-center mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            {categories.map((category, index) => (
              <motion.button
                key={category.id}
                className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all duration-300 ${
                  selectedCategory === category.id
                    ? 'bg-gradient-primary text-background shadow-glow'
                    : 'bg-background-light/60 text-secondary hover:text-primary hover:bg-background-light border border-secondary/20 hover:border-accent-blue/50'
                }`}
                onClick={() => setSelectedCategory(category.id)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.5 + index * 0.05 }}
              >
                {category.icon}
                <span>{category.name}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  selectedCategory === category.id ? 'bg-background/20' : 'bg-secondary/20'
                }`}>
                  {category.count}
                </span>
              </motion.button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Featured Article */}
      {featuredArticle && selectedCategory === 'all' && (
        <section className="container mx-auto px-4 pb-16 relative z-10">
          <div className="max-w-6xl mx-auto">
            <motion.h2 
              className="text-2xl font-bold mb-8 flex items-center gap-2"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Star className="w-6 h-6 text-accent-blue" />
              Featured Article
            </motion.h2>
            
            <motion.div
              className="bg-background-light/60 backdrop-blur-xl rounded-3xl overflow-hidden border-2 border-accent-blue/30 shadow-2xl hover:border-accent-blue/50 transition-all duration-500 group cursor-pointer"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              whileHover={{ y: -10 }}
              onClick={() => setSelectedArticle(featuredArticle)}
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
                <div className="relative overflow-hidden">
                  <motion.img
                    src={featuredArticle.thumbnail}
                    alt={featuredArticle.title}
                    className="w-full h-64 lg:h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <div className="absolute top-4 left-4">
                    <span className="bg-gradient-primary text-background px-3 py-1 rounded-full text-sm font-bold">
                      Featured
                    </span>
                  </div>
                </div>
                
                <div className="p-8 lg:p-12 flex flex-col justify-center">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex items-center gap-2">
                      {featuredArticle.author.type === 'ai' ? (
                        <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
                          <Bot className="w-4 h-4 text-background" />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-accent-blue/20 flex items-center justify-center">
                          <User className="w-4 h-4 text-accent-blue" />
                        </div>
                      )}
                      <span className="text-sm font-medium">{featuredArticle.author.name}</span>
                      {featuredArticle.author.type === 'ai' && (
                        <span className="text-xs bg-accent-blue/10 text-accent-blue px-2 py-0.5 rounded-full">AI</span>
                      )}
                    </div>
                    <span className="text-secondary text-sm">•</span>
                    <span className="text-secondary text-sm">{formatDate(featuredArticle.publishedDate)}</span>
                  </div>
                  
                  <h3 className="text-3xl font-bold mb-4 group-hover:text-accent-blue transition-colors">
                    {featuredArticle.title}
                  </h3>
                  
                  <p className="text-secondary text-lg mb-6 leading-relaxed">
                    {featuredArticle.excerpt}
                  </p>
                  
                  <div className="flex flex-wrap gap-2 mb-6">
                    {featuredArticle.tags.slice(0, 3).map((tag, index) => (
                      <span key={index} className="bg-accent-blue/10 text-accent-blue px-3 py-1 rounded-full text-sm font-medium">
                        {tag}
                      </span>
                    ))}
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-secondary">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{featuredArticle.readTime} min read</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        <span>{featuredArticle.views.toLocaleString()}</span>
                      </div>
                    </div>
                    
                    <motion.div 
                      className="flex items-center gap-2 text-accent-blue font-medium group-hover:gap-3 transition-all duration-300"
                      whileHover={{ x: 5 }}
                    >
                      <span>Read Article</span>
                      <ArrowRight className="w-5 h-5" />
                    </motion.div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Articles Grid */}
      <section className="container mx-auto px-4 pb-20 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">
              {selectedCategory === 'all' ? 'Latest Articles' : `${getCategoryById(selectedCategory)?.name} Articles`}
            </h2>
            <span className="text-secondary">
              {regularArticles.length} article{regularArticles.length !== 1 ? 's' : ''}
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {regularArticles.map((article, index) => (
              <motion.div
                key={article.id}
                className="bg-background-light/60 backdrop-blur-xl rounded-2xl overflow-hidden border border-secondary/10 hover:border-accent-blue/50 transition-all duration-500 group cursor-pointer"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -10, boxShadow: '0 20px 40px rgba(0, 163, 255, 0.15)' }}
                onClick={() => setSelectedArticle(article)}
              >
                <div className="relative overflow-hidden">
                  <motion.img
                    src={article.thumbnail}
                    alt={article.title}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                  
                  {/* Article Actions */}
                  <div className="absolute top-3 right-3 flex gap-2">
                    <motion.button
                      className={`p-2 rounded-full backdrop-blur-sm transition-all duration-300 ${
                        bookmarkedArticles.has(article.id) 
                          ? 'bg-accent-blue text-background' 
                          : 'bg-black/20 text-white hover:bg-black/40'
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBookmark(article.id);
                      }}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Bookmark className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      {article.author.type === 'ai' ? (
                        <div className="w-6 h-6 rounded-full bg-gradient-primary flex items-center justify-center">
                          <Bot className="w-3 h-3 text-background" />
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-accent-blue/20 flex items-center justify-center">
                          <User className="w-3 h-3 text-accent-blue" />
                        </div>
                      )}
                      <span className="text-xs font-medium">{article.author.name}</span>
                      {article.author.type === 'ai' && (
                        <span className="text-xs bg-accent-blue/10 text-accent-blue px-2 py-0.5 rounded-full">AI</span>
                      )}
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-bold mb-3 group-hover:text-accent-blue transition-colors line-clamp-2">
                    {article.title}
                  </h3>
                  
                  <p className="text-secondary text-sm mb-4 line-clamp-3 leading-relaxed">
                    {article.excerpt}
                  </p>
                  
                  <div className="flex flex-wrap gap-1 mb-4">
                    {article.tags.slice(0, 2).map((tag, tagIndex) => (
                      <span key={tagIndex} className="bg-accent-blue/10 text-accent-blue px-2 py-1 rounded-full text-xs font-medium">
                        {tag}
                      </span>
                    ))}
                    {article.tags.length > 2 && (
                      <span className="text-xs text-secondary">+{article.tags.length - 2}</span>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-secondary">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{article.readTime}m</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        <span>{article.views}</span>
                      </div>
                    </div>
                    <span>{formatDate(article.publishedDate)}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          
          {regularArticles.length === 0 && (
            <motion.div
              className="text-center py-16"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
            >
              <BookOpen className="w-16 h-16 text-secondary/30 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">No articles found</h3>
              <p className="text-secondary">Try adjusting your search or category filter.</p>
            </motion.div>
          )}
        </div>
      </section>

      {/* Sidebar Content */}
      <aside className="fixed right-6 top-1/2 transform -translate-y-1/2 w-80 space-y-6 z-40 hidden xl:block">
        {/* Newsletter Signup */}
        <motion.div
          className="bg-background-light/80 backdrop-blur-xl rounded-2xl p-6 border border-secondary/10 shadow-xl"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center">
              <Mail className="w-5 h-5 text-background" />
            </div>
            <div>
              <h3 className="font-bold">Stay Ahead</h3>
              <p className="text-xs text-secondary">Join 2,000+ PMs</p>
            </div>
          </div>
          
          <p className="text-sm text-secondary mb-4">
            Get actionable product insights delivered to your inbox weekly.
          </p>
          
          <div className="space-y-3">
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full px-3 py-2 bg-background border border-secondary/20 rounded-lg focus:outline-none focus:border-accent-blue text-sm"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
            />
            <button
              className="w-full bg-gradient-primary text-background py-2 rounded-lg font-medium hover:opacity-90 transition-opacity text-sm"
              onClick={handleNewsletterSignup}
            >
              Subscribe
            </button>
          </div>
        </motion.div>

        {/* Maven Callout */}
        <motion.div
          className="bg-background-light/80 backdrop-blur-xl rounded-2xl p-6 border border-secondary/10 shadow-xl"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 1.0 }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-accent-blue/20 flex items-center justify-center">
              <img 
                src="/Profecta_Logo Icon - White copy copy.png" 
                alt="Maven AI" 
                className="w-6 h-6 object-contain opacity-80"
              />
            </div>
            <div>
              <h3 className="font-bold">Need Tailored Advice?</h3>
              <p className="text-xs text-secondary">Ask Maven AI</p>
            </div>
          </div>
          
          <p className="text-sm text-secondary mb-4">
            Get personalized product strategy guidance from your AI copilot.
          </p>
          
          <button
            className="w-full border border-accent-blue/30 text-accent-blue py-2 rounded-lg font-medium hover:bg-accent-blue/10 transition-colors text-sm"
            onClick={() => navigate('/maven')}
          >
            Chat with Maven
          </button>
        </motion.div>

        {/* Popular Articles */}
        <motion.div
          className="bg-background-light/80 backdrop-blur-xl rounded-2xl p-6 border border-secondary/10 shadow-xl"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 1.2 }}
        >
          <h3 className="font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-accent-blue" />
            Trending
          </h3>
          
          <div className="space-y-3">
            {articles.slice(0, 3).map((article, index) => (
              <div
                key={article.id}
                className="flex gap-3 cursor-pointer hover:bg-background/50 p-2 rounded-lg transition-colors"
                onClick={() => setSelectedArticle(article)}
              >
                <img
                  src={article.thumbnail}
                  alt={article.title}
                  className="w-12 h-12 rounded-lg object-cover"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm line-clamp-2 mb-1">{article.title}</h4>
                  <div className="flex items-center gap-2 text-xs text-secondary">
                    <Eye className="w-3 h-3" />
                    <span>{article.views}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </aside>

      {/* Article Detail Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedArticle(null)}
          >
            <motion.div
              className="bg-background rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden border border-secondary/20 relative"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Article Header */}
              <div className="relative">
                <img
                  src={selectedArticle.thumbnail}
                  alt={selectedArticle.title}
                  className="w-full h-64 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                
                <button
                  className="absolute top-4 right-4 p-2 rounded-full bg-black/20 backdrop-blur-sm text-white hover:bg-black/40 transition-colors"
                  onClick={() => setSelectedArticle(null)}
                >
                  <X className="w-5 h-5" />
                </button>
                
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex items-center gap-2">
                      {selectedArticle.author.type === 'ai' ? (
                        <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
                          <Bot className="w-4 h-4 text-background" />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-accent-blue/20 flex items-center justify-center">
                          <User className="w-4 h-4 text-accent-blue" />
                        </div>
                      )}
                      <span className="text-white font-medium">{selectedArticle.author.name}</span>
                      {selectedArticle.author.type === 'ai' && (
                        <span className="text-xs bg-accent-blue/20 text-accent-blue px-2 py-0.5 rounded-full">AI</span>
                      )}
                    </div>
                    <span className="text-white/60">•</span>
                    <span className="text-white/60">{formatDate(selectedArticle.publishedDate)}</span>
                    <span className="text-white/60">•</span>
                    <span className="text-white/60">{selectedArticle.readTime} min read</span>
                  </div>
                  
                  <h1 className="text-3xl font-bold text-white mb-4">{selectedArticle.title}</h1>
                  
                  <div className="flex flex-wrap gap-2">
                    {selectedArticle.tags.map((tag, index) => (
                      <span key={index} className="bg-white/20 text-white px-3 py-1 rounded-full text-sm font-medium">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Article Content */}
              <div className="p-8 overflow-y-auto max-h-[60vh] custom-scrollbar">
                {selectedArticle.content ? (
                  <div className="prose prose-invert max-w-none">
                    {selectedArticle.content.split('\n').map((paragraph, index) => {
                      if (paragraph.startsWith('# ')) {
                        return <h1 key={index} className="text-3xl font-bold mb-6 text-primary">{paragraph.slice(2)}</h1>;
                      } else if (paragraph.startsWith('## ')) {
                        return <h2 key={index} className="text-2xl font-bold mb-4 mt-8 text-primary">{paragraph.slice(3)}</h2>;
                      } else if (paragraph.startsWith('### ')) {
                        return <h3 key={index} className="text-xl font-bold mb-3 mt-6 text-primary">{paragraph.slice(4)}</h3>;
                      } else if (paragraph.startsWith('- ')) {
                        return <li key={index} className="text-secondary mb-2">{paragraph.slice(2)}</li>;
                      } else if (paragraph.trim()) {
                        return <p key={index} className="text-secondary mb-4 leading-relaxed">{paragraph}</p>;
                      }
                      return null;
                    })}
                  </div>
                ) : (
                  <div>
                    <p className="text-secondary text-lg leading-relaxed mb-6">{selectedArticle.excerpt}</p>
                    <div className="bg-background-light/60 rounded-xl p-6 border border-secondary/10">
                      <p className="text-center text-secondary">
                        Full article content would be loaded here from the API.
                      </p>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Article Actions */}
              <div className="p-6 border-t border-secondary/10 bg-background-light/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <button
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 ${
                        likedArticles.has(selectedArticle.id)
                          ? 'bg-red-500/20 text-red-400'
                          : 'bg-background-light hover:bg-background text-secondary hover:text-primary'
                      }`}
                      onClick={() => toggleLike(selectedArticle.id)}
                    >
                      <Heart className={`w-4 h-4 ${likedArticles.has(selectedArticle.id) ? 'fill-current' : ''}`} />
                      <span>{selectedArticle.likes + (likedArticles.has(selectedArticle.id) ? 1 : 0)}</span>
                    </button>
                    
                    <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-background-light hover:bg-background text-secondary hover:text-primary transition-colors">
                      <MessageSquare className="w-4 h-4" />
                      <span>{selectedArticle.comments}</span>
                    </button>
                    
                    <button
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 ${
                        bookmarkedArticles.has(selectedArticle.id)
                          ? 'bg-accent-blue/20 text-accent-blue'
                          : 'bg-background-light hover:bg-background text-secondary hover:text-primary'
                      }`}
                      onClick={() => toggleBookmark(selectedArticle.id)}
                    >
                      <Bookmark className={`w-4 h-4 ${bookmarkedArticles.has(selectedArticle.id) ? 'fill-current' : ''}`} />
                      <span>Save</span>
                    </button>
                  </div>
                  
                  <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-background-light hover:bg-background text-secondary hover:text-primary transition-colors">
                    <Share2 className="w-4 h-4" />
                    <span>Share</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CTA Section */}
      <section className="py-20 bg-background-light relative z-10">
        <div className="container mx-auto px-4">
          <motion.div
            className="max-w-4xl mx-auto bg-background rounded-3xl p-12 border-2 border-accent-blue/20 shadow-2xl relative overflow-hidden text-center"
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
                Ready to Uplevel Your Skills?
              </motion.h2>
              
              <motion.p 
                className="text-xl text-secondary mb-12 max-w-2xl mx-auto"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                viewport={{ once: true }}
              >
                Try Skill Sprints or Daily Challenges—start building better product thinking habits today.
              </motion.p>
              
              <div className="flex flex-col md:flex-row gap-6 justify-center">
                <motion.button 
                  className="bg-gradient-primary text-background px-8 py-4 rounded-xl font-medium hover:opacity-90 transition-all duration-300 hover:shadow-glow flex items-center justify-center gap-2 group"
                  whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(0, 163, 255, 0.3)' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/signup')}
                >
                  Start Free Trial <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </motion.button>
                
                <motion.button 
                  className="border-2 border-secondary/30 hover:border-accent-blue text-primary px-8 py-4 rounded-xl font-medium hover:bg-background/50 transition-all duration-300 flex items-center justify-center gap-2 group"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/sprints')}
                >
                  Explore Skill Sprints <ArrowUpRight className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

export default Insights;