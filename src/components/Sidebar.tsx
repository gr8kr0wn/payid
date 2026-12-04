import React from 'react';
import { 
  Home, 
  Coins, 
  Gift, 
  Gamepad2, 
  Calendar, 
  HelpCircle, 
  SlidersHorizontal, 
  Crown, 
  ArrowRight,
  Send,
  MessageSquare
} from 'lucide-react';

interface SidebarProps {
  activeSection: string;
  onSelectSection: (section: string) => void;
  onOpenAdmin: () => void;
  onOpenCommunity: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  onOpenAdmin,
  onOpenCommunity
}) => {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'vbucks', label: 'V-Bucks', icon: Coins },
    { id: 'giftcards', label: 'Gift Cards', icon: Gift },
    { id: 'games', label: 'Games', icon: Gamepad2 },
    { id: 'subscriptions', label: 'Subscriptions', icon: Calendar },
    { id: 'support', label: 'Support', icon: HelpCircle },
  ];

  return (
    <aside className="w-64 bg-[#0a0d18] border-r border-[#1a2138] flex flex-col justify-between shrink-0 h-screen sticky top-0 p-5 overflow-y-auto hidden lg:flex">
      
      {/* Top Section */}
      <div className="space-y-6">
        
        {/* Brand Logo */}
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/25">
            <Crown className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-black text-white tracking-wide font-heading">
                GameVault
              </span>
            </div>
            <p className="text-[10px] tracking-wider text-slate-400 font-bold uppercase">
              Play More. Pay Less.
            </p>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectSection(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-xs font-bold transition-all text-left ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-600/30 font-extrabold'
                    : 'text-slate-400 hover:text-white hover:bg-[#13192e]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}

          {/* Admin Dashboard shortcut in nav */}
          <button
            onClick={onOpenAdmin}
            className="w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-xs font-bold text-purple-400 hover:text-purple-300 hover:bg-purple-950/30 transition-all text-left mt-2 border border-purple-500/20"
          >
            <SlidersHorizontal className="w-4 h-4 text-purple-400" />
            <span>Admin Panel</span>
          </button>
        </nav>

      </div>

      {/* Bottom Section */}
      <div className="space-y-5 pt-4">
        
        {/* Join Our Community Card */}
        <div className="relative rounded-2xl p-4 bg-gradient-to-br from-[#12182d] to-[#0e1324] border border-[#222c4d] overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-xl pointer-events-none" />
          
          <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 mb-2.5">
            <Crown className="w-4 h-4" />
          </div>

          <h4 className="text-sm font-bold text-white mb-1">
            Join Our Community
          </h4>
          <p className="text-[11px] text-slate-400 mb-3 leading-relaxed">
            Get exclusive deals, updates and more!
          </p>

          <button
            onClick={onOpenCommunity}
            className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-600/30"
          >
            <span>Join Now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Social media icons */}
        <div className="flex items-center justify-around px-2 text-slate-400">
          <a href="#" className="hover:text-blue-400 transition-colors text-xs font-bold" title="X (Twitter)">𝕏</a>
          <a href="#" className="hover:text-red-500 transition-colors" title="YouTube">
            <span className="text-xs font-black">▶</span>
          </a>
          <a href="#" className="hover:text-indigo-400 transition-colors" title="Discord">
            <MessageSquare className="w-3.5 h-3.5" />
          </a>
          <a href="#" className="hover:text-sky-400 transition-colors" title="Telegram">
            <Send className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Payment badges */}
        <div className="px-2 pt-2 border-t border-[#1a2138]">
          <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-2">
            We Accept
          </span>
          <div className="flex items-center gap-3">
            <span className="text-xs font-black text-slate-300 tracking-tighter">VISA</span>
            <div className="flex -space-x-1.5">
              <span className="w-3.5 h-3.5 rounded-full bg-red-500 inline-block opacity-90" />
              <span className="w-3.5 h-3.5 rounded-full bg-amber-400 inline-block opacity-90" />
            </div>
            <span className="text-xs font-bold text-blue-400">PayPal</span>
            <span className="text-xs font-bold text-amber-500">₿itcoin</span>
          </div>
        </div>

      </div>

    </aside>
  );
};
