import React, { useState, useEffect, useRef } from 'react';

export interface MenuItem {
  label: string;
  href: string;
  badge?: string | number;
}

export interface UserProfile {
  name: string;
  email: string;
  avatar?: string;
}

export interface NavbarProps {
  brandName: string;
  logoUrl?: string;
  menuItems: MenuItem[];
  userProfile?: UserProfile;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onSearch?: (query: string) => void;
  onLogin?: () => void;
  onLogout?: () => void;
  onNavigate?: (path: string) => void;
  activePath?: string;
}

const Navbar: React.FC<NavbarProps> = ({
  brandName,
  logoUrl,
  menuItems,
  userProfile,
  onSearch,
  searchValue = '',
  onSearchChange,
  onLogin,
  onLogout,
  onNavigate,
  activePath = '/',
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [internalSearch, setInternalSearch] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchQuery = onSearchChange !== undefined ? searchValue : internalSearch;
  const handleSearchChange = (value: string) => {
    if (onSearchChange) onSearchChange(value);
    else setInternalSearch(value);
  };
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    onSearch?.(query);
  };

  const handleMenuKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') setIsMobileMenuOpen(false);
  };

  const handleProfileKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') setIsProfileOpen(false);
  };

  const isActive = (href: string) => {
    if (activePath === href) return true;
    if (href !== '/' && activePath.startsWith(href)) return true;
    return false;
  };

  return (
    <header
      className={`
        sticky top-0 z-50 w-full transition-all duration-300 ease-in-out
        ${isScrolled ? 'bg-white/95 backdrop-blur-md shadow-lg py-2' : 'bg-white/90 backdrop-blur-sm shadow-sm py-3'}
      `}
      role="banner"
    >
      <nav
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        aria-label="Main navigation"
      >
        <div className="flex items-center justify-between h-14 md:h-16">
          {/* Logo */}
          <a
            href="/"
            onClick={(e) => { if (onNavigate) { e.preventDefault(); onNavigate('/'); } }}
            className="flex items-center gap-2 shrink-0 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 rounded-lg transition-opacity hover:opacity-90"
            aria-label={`${brandName} - Home`}
          >
            {logoUrl ? (
              <img src={logoUrl} alt="" className="h-8 w-auto" aria-hidden="true" />
            ) : (
              <span className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-lg">
                {brandName.charAt(0)}
              </span>
            )}
            <span className="font-bold text-xl text-emerald-700 hidden sm:inline">
              {brandName}
            </span>
          </a>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center gap-1" role="menubar">
            {menuItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => { if (onNavigate) { e.preventDefault(); onNavigate(item.href); } }}
                className={`
                  relative px-4 py-2 rounded-lg font-medium transition-all duration-200
                  focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2
                  ${isActive(item.href)
                    ? 'text-emerald-700 bg-emerald-50'
                    : 'text-gray-600 hover:text-emerald-600 hover:bg-emerald-50/50'
                  }
                `}
                role="menuitem"
                aria-current={isActive(item.href) ? 'page' : undefined}
              >
                {item.label}
                {item.badge !== undefined && (
                  <span className="ml-1.5 inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700">
                    {item.badge}
                  </span>
                )}
              </a>
            ))}
          </div>

          {/* Search Bar */}
          {onSearch && (
            <form
              onSubmit={handleSearchSubmit}
              className={`
                hidden md:flex flex-1 max-w-md mx-4 lg:mx-6
                transition-all duration-300
                ${isSearchFocused ? 'scale-[1.02]' : ''}
              `}
              role="search"
              aria-label="Search"
            >
              <label htmlFor="navbar-search" className="sr-only">
                Search products
              </label>
              <div className="relative w-full">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400" aria-hidden="true">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </span>
                <input
                  id="navbar-search"
                  type="search"
                  data-testid="navbar-search"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                  placeholder="Search..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all duration-200"
                  aria-describedby="search-description"
                />
              </div>
              <span id="search-description" className="sr-only">
                Press Enter to search
              </span>
            </form>
          )}

          {/* User Profile / Actions */}
          <div className="flex items-center gap-2">
            {userProfile ? (
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  onKeyDown={handleProfileKeyDown}
                  className="flex items-center gap-2 p-1.5 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-colors"
                  aria-expanded={isProfileOpen}
                  aria-haspopup="true"
                  aria-label="User menu"
                  id="user-menu-button"
                >
                  {userProfile.avatar ? (
                    <img
                      src={userProfile.avatar}
                      alt=""
                      className="w-9 h-9 rounded-full object-cover"
                      aria-hidden="true"
                    />
                  ) : (
                    <span className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-semibold">
                      {userProfile.name.charAt(0)}
                    </span>
                  )}
                  <svg
                    className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Profile Dropdown */}
                <div
                  className={`
                    absolute right-0 mt-2 w-56 rounded-xl bg-white shadow-xl border border-gray-100 py-2
                    transition-all duration-200 origin-top-right
                    ${isProfileOpen ? 'opacity-100 scale-100 visible' : 'opacity-0 scale-95 invisible'}
                  `}
                  role="menu"
                  aria-orientation="vertical"
                  aria-labelledby="user-menu-button"
                  hidden={!isProfileOpen}
                >
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-900 truncate">{userProfile.name}</p>
                    <p className="text-xs text-gray-500 truncate">{userProfile.email}</p>
                  </div>
                  <a
                    href="/profile"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    role="menuitem"
                  >
                    My Account
                  </a>
                  <a
                    href="/orders"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    role="menuitem"
                  >
                    Orders
                  </a>
                  <a
                    href="/settings"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    role="menuitem"
                  >
                    Settings
                  </a>
                  <div className="border-t border-gray-100 mt-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsProfileOpen(false);
                        onLogout?.();
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      role="menuitem"
                    >
                      Sign out
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={onLogin}
                className="px-4 py-2 rounded-lg font-medium text-emerald-600 hover:bg-emerald-50 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                aria-label="Sign in"
              >
                Sign in
              </button>
            )}

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              onKeyDown={handleMenuKeyDown}
              className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              <span className="sr-only">{isMobileMenuOpen ? 'Close menu' : 'Open menu'}</span>
              <svg
                className="w-6 h-6 transition-transform duration-200"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div
          id="mobile-menu"
          className={`
            lg:hidden overflow-hidden transition-all duration-300 ease-in-out
            ${isMobileMenuOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}
          `}
          aria-hidden={!isMobileMenuOpen}
        >
          <div className="py-4 space-y-1 border-t border-gray-200">
            {/* Mobile Search */}
            {onSearch && (
              <form onSubmit={handleSearchSubmit} className="px-2 pb-4">
                <label htmlFor="mobile-search" className="sr-only">Search</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400" aria-hidden="true">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </span>
                  <input
                    id="mobile-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder="Search..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                  />
                </div>
              </form>
            )}

            {menuItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  if (onNavigate) { e.preventDefault(); onNavigate(item.href); }
                  setIsMobileMenuOpen(false);
                }}
                className={`
                  block px-4 py-3 rounded-lg font-medium transition-colors
                  ${isActive(item.href)
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-gray-600 hover:bg-gray-50'
                  }
                `}
                aria-current={isActive(item.href) ? 'page' : undefined}
              >
                {item.label}
                {item.badge !== undefined && (
                  <span className="ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                    {item.badge}
                  </span>
                )}
              </a>
            ))}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
