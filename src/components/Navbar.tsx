import React from 'react';
import { Home, UserPlus, QrCode, Lock } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  isAdminLoggedIn: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab, isAdminLoggedIn }) => {
  const navigate = (tab: string) => {
    setCurrentTab(tab);
  };

  return (
    <>
      {/* Desktop Header */}
      <header className="sticky top-0 z-50 bg-[#07142b]/95 text-[#fbf8f1] border-b border-amber-400/20 backdrop-blur-md hidden md:block">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-8 h-20">
            {/* Brand Wordmark */}
            <button
              type="button"
              onClick={() => navigate('home')}
              className="font-serif text-xl font-semibold tracking-wide text-[#f3d37a] whitespace-nowrap shrink-0 hover:text-amber-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
            >
              Mum E. O. Dada
            </button>

            {/* Desktop Navigation Links */}
            <nav className="flex items-center gap-8 text-sm font-medium">
              <button
                type="button"
                onClick={() => navigate('home')}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  currentTab === 'home'
                    ? 'text-[#f3d37a]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Home
                {currentTab === 'home' && (
                  <span className="absolute inset-x-0 -bottom-1 h-0.5 bg-[#d4af37]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate('register')}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  currentTab === 'register'
                    ? 'text-[#f3d37a]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Register
                {currentTab === 'register' && (
                  <span className="absolute inset-x-0 -bottom-1 h-0.5 bg-[#d4af37]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate('my-invitation')}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  currentTab === 'my-invitation'
                    ? 'text-[#f3d37a]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                My Invitation
                {currentTab === 'my-invitation' && (
                  <span className="absolute inset-x-0 -bottom-1 h-0.5 bg-[#d4af37]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate(isAdminLoggedIn ? 'admin-dashboard' : 'admin-login')}
                className="flex items-center gap-1.5 py-1 text-slate-400 hover:text-[#f3d37a] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{isAdminLoggedIn ? 'Admin Portal' : 'Admin'}</span>
              </button>
            </nav>

            {/* Desktop Primary Action */}
            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={() => navigate('register')}
                className="px-5 py-2.5 rounded-lg bg-[#d4af37] hover:bg-[#e2be4a] text-[#07142b] text-xs font-bold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Get Invitation
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Top Minimal Header */}
      <header className="sticky top-0 z-50 bg-[#07142b]/95 text-[#fbf8f1] border-b border-amber-400/20 backdrop-blur-md flex md:hidden items-center justify-between px-4 h-14">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="font-serif text-base font-semibold text-[#f3d37a] truncate"
        >
          Mum E. O. Dada 80th
        </button>
        <button
          type="button"
          onClick={() => navigate(isAdminLoggedIn ? 'admin-dashboard' : 'admin-login')}
          className="flex items-center gap-1 text-xs text-slate-300 bg-white/10 px-2.5 py-1 rounded-md border border-amber-400/20"
        >
          <Lock className="w-3 h-3 text-[#f3d37a]" />
          <span>{isAdminLoggedIn ? 'Admin' : 'Login'}</span>
        </button>
      </header>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#07142b]/95 backdrop-blur-md border-t border-amber-400/30 flex md:hidden items-center justify-around py-2 px-1 shadow-2xl">
        <button
          type="button"
          onClick={() => navigate('home')}
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-lg transition-colors cursor-pointer ${
            currentTab === 'home' ? 'text-[#f3d37a]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Home className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-medium tracking-tight">Home</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('register')}
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-lg transition-colors cursor-pointer ${
            currentTab === 'register' ? 'text-[#f3d37a]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <UserPlus className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-medium tracking-tight">Register</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('my-invitation')}
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-lg transition-colors cursor-pointer ${
            currentTab === 'my-invitation' ? 'text-[#f3d37a]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <QrCode className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-medium tracking-tight">My Pass</span>
        </button>
      </nav>
    </>
  );
};
