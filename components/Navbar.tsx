
import React from 'react';
import { Menu, Search, User, Zap, Layout, Settings, ArrowDownToLine, ShieldCheck, PlayCircle, ShoppingBag } from 'lucide-react';
import { UserState, ViewMode } from '../types';

interface NavbarProps {
  user: UserState;
  onViewChange: (view: ViewMode) => void;
  currentView: ViewMode;
  onSidebarToggle: () => void;
}

const LogoIcon = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path 
      d="M30 20L75 50L30 80V20Z" 
      stroke="url(#blue_grad)" 
      strokeWidth="8" 
      strokeLinejoin="round" 
    />
    <path 
      d="M40 35L65 50L40 65V35Z" 
      fill="url(#blue_grad)" 
    />
    <path 
      d="M60 20L45 55H65L50 90" 
      stroke="url(#orange_grad)" 
      strokeWidth="8" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className="drop-shadow-[0_0_8px_rgba(255,77,0,0.5)]"
    />
    <defs>
      <linearGradient id="blue_grad" x1="30" y1="20" x2="75" y2="80" gradientUnits="userSpaceOnUse">
        <stop stopColor="#00B2FF" />
        <stop offset="1" stopColor="#0057FF" />
      </linearGradient>
      <linearGradient id="orange_grad" x1="60" y1="20" x2="50" y2="90" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FF9900" />
        <stop offset="1" stopColor="#FF3300" />
      </linearGradient>
    </defs>
  </svg>
);

const Navbar: React.FC<NavbarProps> = ({ user, onViewChange, currentView, onSidebarToggle }) => {
  return (
    <nav className="h-14 bg-[#18181b] border-b border-zinc-800 flex items-center justify-between px-4 z-50">
      <div className="flex items-center gap-4">
        <button 
          onClick={onSidebarToggle}
          className="p-2 hover:bg-zinc-800 rounded-lg transition-colors text-zinc-400"
        >
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-2 cursor-pointer group" onClick={() => onViewChange(ViewMode.EXPLORE)}>
          <div className="w-9 h-9 flex items-center justify-center transform group-hover:scale-110 transition-transform duration-300">
            <LogoIcon />
          </div>
          <span className="font-black text-xl tracking-tighter hidden md:block">
            <span className="text-[#00B2FF]">watch</span>
            <span className="text-zinc-400">2</span>
            <span className="text-[#FF4D00]">ganhe</span>
          </span>
        </div>

        <div className="hidden lg:flex items-center gap-1 ml-4 border-l border-zinc-700 pl-4">
          <button 
            onClick={() => onViewChange(ViewMode.EXPLORE)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-semibold transition-colors ${currentView === ViewMode.EXPLORE ? 'text-[#00B2FF] bg-blue-500/10' : 'text-zinc-400 hover:text-white'}`}
          >
            <Layout size={18} /> Explorar
          </button>
          
          <button 
            onClick={() => onViewChange(ViewMode.HOME)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-semibold transition-colors ${currentView === ViewMode.HOME ? 'text-[#00B2FF] bg-blue-500/10' : 'text-zinc-400 hover:text-white'}`}
          >
            <PlayCircle size={18} /> Assistindo
          </button>

          <button 
            onClick={() => onViewChange(ViewMode.SHOP)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-semibold transition-colors ${currentView === ViewMode.SHOP ? 'text-blue-400 bg-blue-500/10' : 'text-zinc-400 hover:text-white'}`}
          >
            <ShoppingBag size={18} /> Loja
          </button>

          <button 
            onClick={() => onViewChange(ViewMode.WITHDRAW)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-semibold transition-colors ${currentView === ViewMode.WITHDRAW ? 'text-[#00B2FF] bg-blue-500/10' : 'text-zinc-400 hover:text-white'}`}
          >
            <ArrowDownToLine size={18} /> Sacar
          </button>
          {user.isAdmin && (
            <button 
              onClick={() => onViewChange(ViewMode.ADMIN)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-semibold transition-colors ${currentView === ViewMode.ADMIN ? 'text-[#FF4D00] bg-red-500/10' : 'text-zinc-400 hover:text-white'}`}
            >
              <ShieldCheck size={18} /> Admin
            </button>
          )}
          <button 
            onClick={() => onViewChange(ViewMode.SETTINGS)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-semibold transition-colors ${currentView === ViewMode.SETTINGS ? 'text-[#00B2FF] bg-blue-500/10' : 'text-zinc-400 hover:text-white'}`}
          >
            <Settings size={18} /> Configurar
          </button>
        </div>
      </div>

      <div className="flex-1 max-w-sm mx-4 hidden sm:block">
        <div className="relative group">
          <input 
            type="text" 
            placeholder="Buscar no watch2ganhe..." 
            className="w-full bg-zinc-900 border border-zinc-700 rounded-md py-1 px-4 text-sm focus:outline-none focus:border-blue-600 transition-all"
          />
          <Search size={14} className="absolute right-3 top-2.5 text-zinc-500 group-focus-within:text-blue-500" />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="bg-zinc-800/50 px-3 py-1.5 rounded-lg flex items-center gap-2 border border-zinc-700/50 shadow-inner">
          <Zap size={14} className="text-yellow-500 fill-yellow-500" />
          <span className="text-sm font-black text-blue-100">{user.points.toFixed(0)}</span>
          {user.multiplier > 1 && (
            <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-1 rounded border border-emerald-500/20">
              x{user.multiplier.toFixed(1)}
            </span>
          )}
          <span className="text-[10px] font-bold text-zinc-500 bg-zinc-900 px-1 rounded">3x4x4</span>
        </div>

        <div className="w-8 h-8 bg-zinc-700 rounded-full flex items-center justify-center cursor-pointer border border-blue-500/30 hover:border-blue-500 transition-colors overflow-hidden">
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt="User" className="w-full h-full object-cover" />
          ) : (
            <User size={18} className="text-zinc-300" />
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
