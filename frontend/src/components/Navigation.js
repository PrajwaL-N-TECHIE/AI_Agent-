import { Link, useLocation } from 'react-router-dom';
import { Radio, Activity, Mountain, Lightbulb } from 'lucide-react';

export const Navigation = () => {
  const location = useLocation();
  
  const links = [
    { path: '/', icon: Radio, label: 'DASHBOARD' },
    { path: '/drone', icon: Activity, label: 'DRONE' },
    { path: '/terrain', icon: Mountain, label: 'TERRAIN' },
    { path: '/recommendations', icon: Lightbulb, label: 'AI INSIGHTS' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-black/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-cyan-500/10 border border-cyan-500/50 flex items-center justify-center">
              <Radio className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h1 className="font-['Orbitron'] text-lg font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-green-400">
                TERRA-PRIME
              </h1>
              <p className="font-mono text-[10px] text-cyan-500/60 uppercase tracking-wider">
                Agriculture System
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="flex items-center space-x-1">
            {links.map(({ path, icon: Icon, label }) => {
              const isActive = location.pathname === path;
              return (
                <Link
                  key={path}
                  to={path}
                  data-testid={`nav-${label.toLowerCase().replace(' ', '-')}`}
                  className={`
                    flex items-center space-x-2 px-4 py-2 font-mono text-xs uppercase tracking-widest
                    border transition-all
                    ${
                      isActive
                        ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/50 shadow-[0_0_15px_rgba(0,240,255,0.3)]'
                        : 'bg-transparent text-cyan-500/60 border-white/5 hover:bg-cyan-500/10 hover:text-cyan-400 hover:border-cyan-500/30'
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </div>

          {/* Status Indicator */}
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="font-mono text-xs text-green-400">ONLINE</span>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
