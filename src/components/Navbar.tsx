import React, { useState } from 'react';
import { Menu, X, Lock } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  isAdminLoggedIn: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab, isAdminLoggedIn }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = (tab: string) => {
    setCurrentTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#07142b]/95 text-[#fbf8f1] border-b border-amber-400/20 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-16 sm:h-20">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="font-serif text-lg sm:text-xl font-semibold tracking-wide text-[#f3d37a] whitespace-nowrap shrink-0 hover:text-amber-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
          >
            Mum E. O. Dada
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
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
          <div className="hidden md:flex items-center shrink-0">
            <button
              type="button"
              onClick={() => navigate('register')}
              className="px-5 py-2.5 rounded-lg bg-[#d4af37] hover:bg-[#e2be4a] text-[#07142b] text-xs font-bold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Get Invitation
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('register')}
              className="px-3.5 py-2 rounded-lg bg-[#d4af37] text-[#07142b] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="p-2 rounded-lg text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#07142b] px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={() => navigate('home')}
            className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
              currentTab === 'home' ? 'bg-white/10 text-[#f3d37a]' : 'text-slate-200'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => navigate('register')}
            className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
              currentTab === 'register' ? 'bg-white/10 text-[#f3d37a]' : 'text-slate-200'
            }`}
          >
            Register for Invitation
          </button>
          <button
            type="button"
            onClick={() => navigate('my-invitation')}
            className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
              currentTab === 'my-invitation' ? 'bg-white/10 text-[#f3d37a]' : 'text-slate-200'
            }`}
          >
            My Invitation
          </button>
          <button
            type="button"
            onClick={() => navigate(isAdminLoggedIn ? 'admin-dashboard' : 'admin-login')}
            className="flex items-center gap-2 w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 border-t border-white/10 pt-3 mt-2"
          >
            <Lock className="w-4 h-4" />
            <span>{isAdminLoggedIn ? 'Admin Portal' : 'Admin Login'}</span>
          </button>
        </div>
      )}
    </header>
  );
};
