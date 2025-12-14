import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';

interface NavLinkProps {
  to?: string;
  children: React.ReactNode;
  active?: boolean;
  hasDropdown?: boolean;
  hasTooltip?: boolean;
  tooltipText?: string;
  dropdownItems?: Array<{ label: string; to: string; description?: string }>;
}

function NavLink({ to, children, active, hasDropdown, hasTooltip, tooltipText, dropdownItems }: NavLinkProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  if (hasDropdown && dropdownItems) {
    return (
      <div 
        className="relative"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className={`relative flex items-center gap-1 cursor-pointer px-4 py-2 rounded-2xl transition-all duration-300 ${
          active ? 'text-white font-medium bg-white/10 shadow-lg' : 'text-white/80 hover:text-white hover:bg-white/5'
        }`}>
          <span className="font-medium">{children}</span>
          <motion.div
            animate={{ rotate: isHovered ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-4 h-4" />
          </motion.div>
        </div>

        <AnimatePresence>
          {isHovered && (
            <motion.div
              className="absolute top-full left-1/2 transform -translate-x-1/2 mt-4 w-80 bg-background/95 backdrop-blur-xl border-2 border-accent-blue/30 rounded-2xl shadow-2xl overflow-hidden"
              style={{ zIndex: 999999 }}
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              {/* Dropdown arrow */}
              <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-background rotate-45 border-l-2 border-t-2 border-accent-blue/30"></div>
              
              <div className="relative z-10 p-3">
                {dropdownItems.map((item, index) => (
                  <Link
                    key={index}
                    to={item.to}
                    className="block p-4 rounded-xl hover:bg-accent-blue/10 transition-all duration-200 group/item border border-transparent hover:border-accent-blue/20"
                  >
                    <div className="font-semibold text-primary group-hover/item:text-accent-blue transition-colors text-lg mb-1">
                      {item.label}
                    </div>
                    {item.description && (
                      <div className="text-sm text-secondary group-hover/item:text-primary transition-colors">
                        {item.description}
                      </div>
                    )}
                  </Link>
                ))}
              </div>
              
              {/* Glow effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-accent-blue/5 to-transparent pointer-events-none rounded-2xl"></div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  if (hasTooltip && tooltipText) {
    return (
      <div 
        className="relative flex justify-center"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        <Link 
          to={to!}
          className={`relative px-4 py-2 rounded-2xl font-medium transition-all duration-300 block ${
            active 
              ? 'text-white bg-white/10 shadow-lg' 
              : 'text-white/80 hover:text-white hover:bg-white/5'
          }`}
        >
          <span>{children}</span>
          {active && (
            <motion.div
              className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 h-0.5 w-8 bg-gradient-primary rounded-full"
              layoutId="activeIndicator"
            />
          )}
        </Link>

        <AnimatePresence>
          {showTooltip && (
            <motion.div
              className="absolute top-full left-1/2 transform -translate-x-1/2 mt-3 px-4 py-2 bg-background/95 backdrop-blur-xl border border-accent-blue/30 rounded-lg shadow-xl whitespace-nowrap pointer-events-none"
              style={{ zIndex: 999999 }}
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {/* Tooltip arrow - perfectly centered under the tab */}
              <div className="absolute -top-1.5 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-background rotate-45 border-l border-t border-accent-blue/30"></div>
              
              <div className="relative z-10 text-sm font-medium text-accent-blue">
                {tooltipText}
              </div>
              
              {/* Subtle glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-accent-blue/5 to-transparent pointer-events-none rounded-lg"></div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <Link 
      to={to!}
      className={`relative px-4 py-2 rounded-2xl font-medium transition-all duration-300 ${
        active 
          ? 'text-white bg-white/10 shadow-lg' 
          : 'text-white/80 hover:text-white hover:bg-white/5'
      }`}
    >
      <span>{children}</span>
      {active && (
        <motion.div
          className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 h-0.5 w-8 bg-gradient-primary rounded-full"
          layoutId="activeIndicator"
        />
      )}
    </Link>
  );
}

interface NavigationProps {
  currentPath?: string;
}

function Navigation({ currentPath }: NavigationProps) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const aboutDropdownItems = [
    {
      label: "About Us",
      to: "/about",
      description: "Learn about our mission and team"
    },
    {
      label: "How It Works",
      to: "/how-it-works",
      description: "Discover our proven system for product mastery"
    },
    {
      label: "Maven PM Copilot",
      to: "/maven",
      description: "Meet your AI product thinking partner"
    }
  ];

  const sharpenSkillsDropdownItems = [
    {
      label: "Skill Sprints",
      to: "/sprints",
      description: "Weekly deep-dives into specific PM skills and frameworks"
    },
    {
      label: "Daily PM Challenge",
      to: "/challenges",
      description: "15-minute daily scenarios to build product thinking habits"
    }
  ];

  return (
    <div className="fixed w-full top-4 px-4" style={{ zIndex: 50 }}>
      <motion.nav 
        className={`max-w-7xl mx-auto bg-black/70 backdrop-blur-3xl border border-white/15 rounded-3xl shadow-2xl overflow-visible transition-all duration-500 ${
          scrolled ? 'bg-black/80 shadow-3xl border-white/20' : ''
        }`}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        style={{ 
          background: scrolled ? 'rgba(0, 0, 0, 0.8)' : 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(40px)',
          WebkitBackdropFilter: 'blur(40px)',
          position: 'relative',
          zIndex: 50
        }}
      >
        {/* Enhanced animated gradient border */}
        <motion.div 
          className="absolute inset-0 bg-gradient-to-r from-accent-blue/25 via-transparent to-accent-blue/25 pointer-events-none rounded-3xl"
          animate={{ 
            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
          }}
          transition={{ 
            duration: 8, 
            repeat: Infinity,
            ease: "linear"
          }}
          style={{
            backgroundSize: '200% 100%'
          }}
        />
        
        {/* Enhanced top border glow */}
        <motion.div 
          className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-accent-blue/50 to-transparent rounded-3xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        />
        
        <div className="px-8 py-3 relative z-10">
          <div className="flex items-center justify-between">
            {/* Left Navigation Items */}
            <div className="hidden lg:flex items-center gap-2">
              <NavLink
                to="/strategize"
                active={currentPath?.startsWith('/strategize')}
                hasTooltip={true}
                tooltipText="Meet with Maven"
              >
                Strategize
              </NavLink>
              <NavLink 
                hasDropdown 
                dropdownItems={aboutDropdownItems}
                active={currentPath === '/about' || currentPath === '/how-it-works' || currentPath === '/maven'}
              >
                About
              </NavLink>
              <NavLink 
                hasDropdown 
                dropdownItems={sharpenSkillsDropdownItems}
                active={currentPath === '/sprints' || currentPath === '/challenges'}
              >
                Sharpen Skills
              </NavLink>
            </div>

            {/* Center Logo Cluster - Icon + Logotype Side by Side */}
            <div className="flex items-center justify-center flex-1 lg:flex-none">
              <Link to="/">
                <motion.div 
                  className="flex items-center gap-3 group cursor-pointer"
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  {/* Profecta Colored Icon with enhanced animation */}
                  <motion.div
                    className="relative"
                    whileHover={{ 
                      rotate: [0, 5, 0, -5, 0],
                      transition: { duration: 0.6 }
                    }}
                  >
                    <motion.img 
                      src="/Profecta Logo Icon copy copy copy.png" 
                      alt="Profecta Icon" 
                      className="profecta-logo-icon h-12 w-12 object-contain transition-all duration-300" 
                      style={{
                        filter: 'drop-shadow(0 4px 12px rgba(0, 163, 255, 0.4))',
                        imageRendering: 'crisp-edges'
                      }}
                      whileHover={{
                        filter: 'drop-shadow(0 6px 20px rgba(0, 163, 255, 0.6))',
                        transition: { duration: 0.3 }
                      }}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.5, delay: 0.2 }}
                    />
                    
                    {/* Enhanced glow effect for colored icon */}
                    <motion.div 
                      className="absolute inset-0 bg-gradient-primary opacity-0 rounded-xl blur-lg group-hover:opacity-40 transition-opacity duration-300"
                      animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0, 0.3, 0]
                      }}
                      transition={{
                        duration: 4,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                    />
                  </motion.div>
                  
                  {/* Profecta Logotype with enhanced hover effect */}
                  <motion.div
                    className="relative"
                    whileHover={{ 
                      scale: 1.02,
                      transition: { duration: 0.3 } 
                    }}
                  >
                    <motion.img 
                      src="/Profecta_Logotype - White copy.png" 
                      alt="Profecta Logotype" 
                      className="h-8 object-contain filter drop-shadow-lg group-hover:drop-shadow-xl transition-all duration-300" 
                      style={{
                        imageRendering: 'crisp-edges',
                        transform: 'translateZ(0)'
                      }}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, delay: 0.3 }}
                    />
                    {/* Enhanced glow effect for logotype */}
                    <motion.div 
                      className="absolute inset-0 bg-gradient-primary opacity-0 rounded blur-sm group-hover:opacity-20 transition-opacity duration-300"
                    />
                  </motion.div>
                </motion.div>
              </Link>
            </div>

            {/* Right Navigation Items */}
            <div className="hidden lg:flex items-center gap-2">
              <NavLink to="/pricing" active={currentPath === '/pricing'}>Pricing</NavLink>
              <NavLink to="/investors" active={currentPath === '/investors'}>Investors</NavLink>
              <NavLink to="/insights" active={currentPath === '/insights'}>Insights</NavLink>
              <NavLink to="/login">Login</NavLink>
              
              <motion.button 
                className="bg-gradient-primary text-black px-6 py-2.5 rounded-2xl font-medium transition-all duration-300 hover:shadow-glow ml-4 relative overflow-hidden group"
                whileHover={{ 
                  scale: 1.05,
                  boxShadow: '0 0 30px rgba(0, 163, 255, 0.4)'
                }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/signup')}
              >
                <motion.span
                  className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity rounded-2xl"
                  initial={{ scale: 0, opacity: 0 }}
                  whileHover={{
                    scale: 1.5,
                    opacity: 0.2,
                    transition: { duration: 0.5 }
                  }}
                />
                <span className="relative z-10 font-semibold">Get Started Free</span>
              </motion.button>
            </div>
            
            {/* Mobile menu button */}
            <motion.button 
              className="lg:hidden flex items-center justify-center w-10 h-10 rounded-2xl bg-white/10 hover:bg-white/20 transition-all duration-300" 
              onClick={() => setMenuOpen(!menuOpen)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <AnimatePresence mode="wait">
                {menuOpen ? (
                  <motion.div
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <X className="w-5 h-5 text-white" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Menu className="w-5 h-5 text-white" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
          
          {/* Mobile menu */}
          <AnimatePresence>
            {menuOpen && (
              <motion.div 
                className="lg:hidden mt-6 pb-4"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="space-y-2">
                  <div className="border-t border-white/10 pt-4">
                    <Link 
                      to="/strategize" 
                      className="block py-3 px-4 text-white/80 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-200"
                      onClick={() => setMenuOpen(false)}
                    >
                      Strategize
                    </Link>
                    <Link 
                      to="/about" 
                      className="block py-3 px-4 text-white/80 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-200"
                      onClick={() => setMenuOpen(false)}
                    >
                      About
                    </Link>
                    <Link 
                      to="/how-it-works" 
                      className="block py-3 px-4 text-white/80 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-200"
                      onClick={() => setMenuOpen(false)}
                    >
                      How It Works
                    </Link>
                    <Link 
                      to="/maven" 
                      className="block py-3 px-4 text-white/80 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-200"
                      onClick={() => setMenuOpen(false)}
                    >
                      Maven AI
                    </Link>
                    
                    {/* Sharpen Skills Section in Mobile */}
                    <div className="py-2">
                      <div className="text-white/60 text-sm font-medium px-4 py-2">Sharpen Skills</div>
                      <Link 
                        to="/sprints" 
                        className="block py-3 px-8 text-white/80 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-200"
                        onClick={() => setMenuOpen(false)}
                      >
                        Skill Sprints
                      </Link>
                      <Link 
                        to="/challenges" 
                        className="block py-3 px-8 text-white/80 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-200"
                        onClick={() => setMenuOpen(false)}
                      >
                        Daily PM Challenge
                      </Link>
                    </div>
                    
                    <Link 
                      to="/pricing" 
                      className="block py-3 px-4 text-white/80 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-200"
                      onClick={() => setMenuOpen(false)}
                    >
                      Pricing
                    </Link>
                    <Link 
                      to="/investors" 
                      className="block py-3 px-4 text-white/80 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-200"
                      onClick={() => setMenuOpen(false)}
                    >
                      Investors
                    </Link>
                    <Link 
                      to="/insights" 
                      className="block py-3 px-4 text-white/80 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-200"
                      onClick={() => setMenuOpen(false)}
                    >
                      Insights
                    </Link>
                    <Link 
                      to="/login" 
                      className="block py-3 px-4 text-white/80 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-200"
                      onClick={() => setMenuOpen(false)}
                    >
                      Login
                    </Link>
                  </div>
                  <motion.button 
                    className="w-full bg-gradient-primary text-black py-3 px-4 rounded-xl font-semibold mt-4 hover:shadow-lg transition-all duration-300"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      navigate('/signup');
                      setMenuOpen(false);
                    }}
                  >
                    Get Started Free
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.nav>
    </div>
  );
}

export default Navigation;