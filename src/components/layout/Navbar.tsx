import { useState, useEffect, useRef } from 'react';
import { Menu, X, ShoppingBag, Search, User, Heart, LogOut, ShieldCheck, ChevronDown } from 'lucide-react';
import Logo from '../common/Logo';
import { useAuth } from '../../context/AuthContext';

import type { ViewType } from '../../types';

const links = [
  { id: 'home', label: 'Home' },
  { id: 'pickles', label: 'Pickles' },
  { id: 'snacks', label: 'Snacks' },
  { id: 'karampodis', label: 'Karam Podis' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

type NavbarProps = {
  cartCount: number;
  onCartClick: () => void;
  wishlistCount: number;
  onWishlistClick: () => void;
  onLoginClick: () => void;
  onSearch?: (q: string) => void;
  currentView: ViewType;
  onNavigate: (view: 'home' | 'pickles' | 'snacks' | 'karampodis' | 'about' | 'contact') => void;
};

export default function Navbar({
  cartCount,
  onCartClick,
  wishlistCount,
  onWishlistClick,
  onLoginClick,
  onSearch,
  currentView,
  onNavigate,
}: NavbarProps) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();

  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close user dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavigate = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    if (id === 'about' || id === 'contact' || id === 'pickles' || id === 'snacks' || id === 'karampodis') {
      onNavigate(id as any);
      window.scrollTo(0, 0);
    } else {
      if (currentView !== 'home') {
        onNavigate('home');
        setTimeout(() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 100);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
    setOpen(false);
  };

  const userDisplayName = user?.full_name || (user?.email ? user.email.split('@')[0] : 'Account');
  const userInitials = (user?.full_name || user?.email || 'U').slice(0, 2).toUpperCase();

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || currentView !== 'home' ? 'nav-scrolled' : 'bg-transparent'
      }`}
    >
      <div className="max-w-[1400px] mx-auto">
        <div className="flex items-center h-[72px] px-4 sm:px-6 lg:px-8 gap-6 xl:gap-10">
          <a
            href="#home"
            onClick={(e) => handleNavigate('home', e)}
            className="flex items-center h-full px-4 sm:px-8 -ml-4 sm:-ml-6 lg:-ml-8 flex-shrink-0"
          >
            <div className={scrolled || currentView !== 'home' ? '' : 'opacity-90'}>
              <Logo size="sm" theme="light" />
            </div>
          </a>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-6">
            {links.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                onClick={(e) => handleNavigate(l.id, e)}
                className="text-[13px] font-semibold tracking-wide transition-colors duration-200"
                style={{ color: currentView === l.id ? 'var(--gold)' : 'var(--soft-cream)' }}
                onMouseEnter={(e) => ((e.target as HTMLElement).style.color = 'var(--gold)')}
                onMouseLeave={(e) =>
                  ((e.target as HTMLElement).style.color =
                    currentView === l.id ? 'var(--gold)' : 'var(--soft-cream)')
                }
              >
                {l.label}
              </a>
            ))}
          </div>

          <div className="flex-grow"></div>

          {/* Search Bar */}
          <div className="hidden xl:flex items-center bg-white/10 backdrop-blur-sm rounded px-4 py-2 w-[280px] border border-white/10 shadow-sm">
            <input
              type="text"
              placeholder="Search for pickles, snacks..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && onSearch) onSearch(searchValue);
              }}
              className="bg-transparent border-none outline-none text-[13px] w-full text-white placeholder-gray-300"
            />
            <Search
              size={16}
              className="text-gray-300 cursor-pointer hover:text-white transition-colors"
              onClick={() => onSearch && onSearch(searchValue)}
            />
          </div>

          {/* Actions & User Icons */}
          <div className="flex items-center gap-3 flex-shrink-0">
            {/* User Account / Profile Dropdown */}
            <div className="relative" ref={userMenuRef}>
              {isAuthenticated ? (
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all border border-white/10 shadow-sm"
                  aria-label="User Account"
                >
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px]"
                    style={{ background: 'var(--gold)', color: 'var(--dark)' }}
                  >
                    {userInitials}
                  </div>
                  <span className="text-xs font-semibold max-w-[100px] truncate">{userDisplayName}</span>
                  <ChevronDown size={12} className="opacity-70" />
                </button>
              ) : (
                <button
                  onClick={onLoginClick}
                  className="hidden sm:flex w-10 h-10 rounded-full bg-white/10 items-center justify-center text-white hover:bg-white/20 transition-colors shadow-sm border border-white/10"
                  aria-label="Login"
                >
                  <User size={18} />
                </button>
              )}

              {/* User Dropdown Menu */}
              {showUserMenu && isAuthenticated && user && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-50 text-neutral-800 animate-fadeIn">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-xs font-bold text-gray-900 truncate">
                      {user.full_name || 'Customer Account'}
                    </p>
                    <p className="text-[11px] text-gray-400 font-mono truncate">{user.email}</p>
                    <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      {user.role === 'admin' ? 'Administrator' : 'Customer'}
                    </span>
                  </div>

                  <div className="py-1">
                    {isAdmin && (
                      <a
                        href="#admin"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-purple-700 hover:bg-purple-50 transition-colors"
                      >
                        <ShieldCheck size={14} /> Admin Portal
                      </a>
                    )}

                    <button
                      onClick={() => {
                        logout();
                        setShowUserMenu(false);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors text-left"
                    >
                      <LogOut size={14} /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Wishlist Button */}
            <button
              onClick={onWishlistClick}
              className="hidden sm:flex relative w-10 h-10 rounded-full bg-white/10 items-center justify-center text-white hover:bg-white/20 transition-colors shadow-sm border border-white/10"
              aria-label="Wishlist"
            >
              <Heart size={18} />
              <span
                className="absolute -top-1 -right-1 w-[18px] h-[18px] rounded-full text-[10px] font-bold flex items-center justify-center shadow-sm"
                style={{ background: 'var(--gold)', color: 'var(--dark)' }}
              >
                {wishlistCount}
              </span>
            </button>

            {/* Cart Button */}
            <button
              onClick={onCartClick}
              className="relative w-10 h-10 rounded-full flex items-center justify-center transition-colors hover:opacity-90 shadow-sm border border-white/10"
              style={{ background: 'var(--gold)' }}
              aria-label="Cart"
            >
              <ShoppingBag size={18} style={{ color: 'var(--dark)' }} />
              <span
                className="absolute -top-1 -right-1 w-[18px] h-[18px] rounded-full text-[10px] font-bold flex items-center justify-center shadow-sm"
                style={{ background: 'var(--warm-white)', color: 'var(--dark)' }}
              >
                {cartCount}
              </span>
            </button>

            {/* Mobile Hamburger Toggle */}
            <button className="lg:hidden p-2 text-white" onClick={() => setOpen(!open)}>
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div
          className="lg:hidden px-4 pb-6 pt-2 border-t shadow-lg"
          style={{ background: 'var(--dark)', borderColor: 'var(--border-gold)' }}
        >
          {links.map((l) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              onClick={(e) => handleNavigate(l.id, e)}
              className="block py-3 text-sm font-semibold border-b"
              style={{
                color: currentView === l.id ? 'var(--gold)' : 'var(--soft-cream)',
                borderColor: 'rgba(255,255,255,0.05)',
              }}
            >
              {l.label}
            </a>
          ))}

          {/* Mobile Login / User Profile Item */}
          <div className="py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
            {isAuthenticated ? (
              <div className="flex items-center justify-between text-xs text-white">
                <div>
                  <p className="font-bold">{userDisplayName}</p>
                  <p className="text-[11px] text-gray-400">{user?.email}</p>
                  {isAdmin && (
                    <a
                      href="#admin"
                      onClick={() => setOpen(false)}
                      className="inline-block mt-1 text-[11px] font-bold text-amber-300 underline"
                    >
                      Admin Portal →
                    </a>
                  )}
                </div>
                <button
                  onClick={logout}
                  className="px-2.5 py-1 rounded bg-red-900/40 text-red-200 text-xs font-semibold"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  onLoginClick();
                  setOpen(false);
                }}
                className="text-xs font-bold text-amber-300"
              >
                Sign In / Register
              </button>
            )}
          </div>

          {/* Mobile search bar */}
          <div className="flex items-center bg-white/10 border border-white/10 rounded px-4 py-2 mt-4 shadow-inner">
            <input
              type="text"
              placeholder="Search for products"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && onSearch) {
                  onSearch(searchValue);
                  setOpen(false);
                }
              }}
              className="bg-transparent border-none outline-none text-[13px] w-full text-white placeholder-gray-300"
            />
            <Search
              size={16}
              className="text-gray-300 cursor-pointer hover:text-white"
              onClick={() => {
                if (onSearch) {
                  onSearch(searchValue);
                  setOpen(false);
                }
              }}
            />
          </div>
        </div>
      )}
    </nav>
  );
}
