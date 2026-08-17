import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { checkIsAdmin } from '../../lib/adminService';
import { useNetworkStatus } from '../../lib/offlineService';
import { NotificationCenter } from '../common/NotificationCenter';
import { TripFeedbackModal } from '../trip/TripFeedbackModal';
import { TravelWiseLogo } from '../common/TravelWiseLogo';
import {
  Compass,
  Sparkles,
  Bookmark,
  BarChart3,
  User,
  LogOut,
  Menu,
  X,
  Luggage,
  FolderLock,
  Shield,
  Wifi,
  WifiOff,
  MessageSquareHeart,
  Globe,
  Users,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { language, setLanguage, supportedLanguages, translate } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);

  const { isOnline, isSyncing } = useNetworkStatus();
  const isAdmin = checkIsAdmin(user);

  const navLinks = [
    { name: translate('nav_discover') || 'Discover', path: '/' },
    { name: translate('nav_explore') || 'Explore', path: '/explore', icon: Compass },
    { name: 'Community', path: '/community', icon: Users },
    ...(isAuthenticated
      ? [
          {
            name: translate('nav_my_trips') || 'My Trips',
            path: '/dashboard',
            icon: Luggage,
          },
          { name: translate('nav_saved') || 'Saved', path: '/saved', icon: Bookmark },
          { name: 'My Vault', path: '/files', icon: FolderLock },
        ]
      : []),
    { name: 'Insights', path: '/analytics', icon: BarChart3 },
    ...(isAdmin
      ? [
          {
            name: 'Admin',
            path: '/admin',
            icon: Shield,
          },
        ]
      : []),
  ];

  const isActive = (path: string) => {
    if (path === '/' && location.pathname !== '/') return false;
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    setIsProfileOpen(false);
    navigate('/');
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#F7F5EF]/90 backdrop-blur-md border-b border-[#E3E7E2] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Official TravelWise Brand Logo */}
            <Link to="/" className="flex items-center gap-3 group focus:outline-none">
              <TravelWiseLogo variant="horizontal" size="md" className="group-hover:opacity-95 transition-opacity" />
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1.5">
              {navLinks.map((link) => {
                const active = isActive(link.path);
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                      active
                        ? 'text-[#0B3D2E] bg-[#0B3D2E]/8 font-semibold'
                        : 'text-[#66736C] hover:text-[#0B3D2E] hover:bg-[#0B3D2E]/5'
                    }`}
                  >
                    {link.icon && <link.icon className={`w-4 h-4 ${active ? 'text-[#0B3D2E]' : 'text-[#66736C]'}`} />}
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            {/* Right Action Area */}
            <div className="hidden md:flex items-center gap-3">
              {/* Online/Offline & Sync Status Pill */}
              <div
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                  !isOnline
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : isSyncing
                    ? 'bg-sky-50 text-sky-800 border-sky-200'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                }`}
                title={!isOnline ? 'Offline Mode - Viewing cached vault' : 'Cloud Sync Active'}
              >
                {!isOnline ? (
                  <>
                    <WifiOff className="w-3 h-3 text-amber-600" />
                    <span>Offline</span>
                  </>
                ) : isSyncing ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-sky-500 animate-ping" />
                    <span>Syncing...</span>
                  </>
                ) : (
                  <>
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Live Vault</span>
                  </>
                )}
              </div>

              {/* Notification Center */}
              <NotificationCenter />

              {/* Language Selector Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsLangOpen(!isLangOpen)}
                  className="p-2 rounded-xl text-[#66736C] hover:text-[#0B3D2E] hover:bg-[#E3E7E2]/50 transition-colors flex items-center gap-1 text-xs font-semibold"
                  title="Switch Application Language"
                >
                  <Globe className="w-4 h-4 text-[#0B3D2E]" />
                  <span className="uppercase">{language}</span>
                </button>

                {isLangOpen && (
                  <div
                    className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-[#E3E7E2] py-2 z-50 max-h-64 overflow-y-auto"
                    onMouseLeave={() => setIsLangOpen(false)}
                  >
                    <div className="px-3 py-1.5 border-b border-slate-100 text-[10px] uppercase font-bold text-slate-400">
                      Select Indian Language
                    </div>
                    {supportedLanguages.map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          setLanguage(lang.code as any);
                          setIsLangOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between transition-colors ${
                          language === lang.code
                            ? 'bg-[#0B3D2E]/10 text-[#0B3D2E] font-bold'
                            : 'text-slate-700 hover:bg-[#F7F5EF]'
                        }`}
                      >
                        <span>{lang.nativeName}</span>
                        <span className="text-[10px] text-slate-400">({lang.name})</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Feedback Button */}
              <button
                type="button"
                onClick={() => setIsFeedbackOpen(true)}
                className="p-2 rounded-full text-[#66736C] hover:text-[#0B3D2E] hover:bg-[#E3E7E2]/50 transition-colors"
                title="Rate Experience / Send Feedback"
              >
                <MessageSquareHeart className="w-5 h-5" />
              </button>

              {/* Plan My Journey CTA */}
              <Link
                to="/create-trip"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B3D2E] hover:bg-[#176B50] text-[#F7F5EF] text-sm font-medium shadow-xs hover:shadow-md transition-all active:scale-98 border border-[#0B3D2E]"
              >
                <Sparkles className="w-4 h-4 text-[#C8A96B]" />
                <span>Plan My Journey</span>
              </Link>

              {isAuthenticated && user ? (
                /* User Profile Menu */
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-2.5 p-1.5 rounded-full hover:bg-[#E3E7E2]/50 transition-colors focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]/20"
                  >
                    <img
                      src={user.profile_image || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                      alt={user.name}
                      className="w-8 h-8 rounded-full object-cover ring-2 ring-[#C8A96B]/50"
                    />
                    <span className="text-sm font-medium text-[#18221E] max-w-[120px] truncate">
                      {user.name.split(' ')[0]}
                    </span>
                  </button>

                  {/* Dropdown Menu */}
                  {isProfileOpen && (
                    <div
                      className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-[#E3E7E2] py-2 z-50"
                      onMouseLeave={() => setIsProfileOpen(false)}
                    >
                      <div className="px-4 py-3 border-b border-[#E3E7E2]/60">
                        <p className="text-sm font-semibold text-[#18221E] truncate">{user.name}</p>
                        <p className="text-xs text-[#66736C] truncate">{user.email}</p>
                      </div>

                      <Link
                        to="/dashboard"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#18221E] hover:bg-[#F7F5EF] hover:text-[#0B3D2E] transition-colors font-medium"
                      >
                        <Luggage className="w-4 h-4 text-[#66736C]" />
                        My Journeys
                      </Link>

                      <Link
                        to="/saved"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#18221E] hover:bg-[#F7F5EF] hover:text-[#0B3D2E] transition-colors"
                      >
                        <Bookmark className="w-4 h-4 text-[#66736C]" />
                        Curated Bookmarks
                      </Link>

                      <Link
                        to="/files"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#18221E] hover:bg-[#F7F5EF] hover:text-[#0B3D2E] transition-colors"
                      >
                        <FolderLock className="w-4 h-4 text-[#66736C]" />
                        My Documents & Vault
                      </Link>

                      <Link
                        to="/profile"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#18221E] hover:bg-[#F7F5EF] hover:text-[#0B3D2E] transition-colors"
                      >
                        <User className="w-4 h-4 text-[#66736C]" />
                        Travel Preferences
                      </Link>

                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#0B3D2E] bg-[#0B3D2E]/5 hover:bg-[#0B3D2E]/10 font-semibold transition-colors"
                        >
                          <Shield className="w-4 h-4 text-[#C8A96B]" />
                          Admin Console
                        </Link>
                      )}

                      <div className="border-t border-[#E3E7E2]/60 my-1"></div>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-rose-700 hover:bg-rose-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* Unauthenticated Actions */
                <div className="flex items-center gap-2.5">
                  <Link
                    to="/login"
                    className="px-3.5 py-2 text-sm font-medium text-[#66736C] hover:text-[#0B3D2E] transition-colors"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/signup"
                    className="px-4 py-2 text-sm font-medium text-[#F7F5EF] bg-[#0B3D2E] hover:bg-[#176B50] rounded-xl shadow-xs transition-colors"
                  >
                    Join
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="flex md:hidden items-center gap-2">
              <NotificationCenter />
              <Link
                to="/create-trip"
                className="p-2 rounded-xl bg-[#0B3D2E] text-[#F7F5EF] shadow-xs"
              >
                <Sparkles className="w-4 h-4 text-[#C8A96B]" />
              </Link>
              <button
                type="button"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 rounded-xl text-[#0B3D2E] hover:bg-[#0B3D2E]/5"
                aria-label="Toggle Navigation Menu"
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-[#E3E7E2] bg-[#F7F5EF] px-4 pt-3 pb-6 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMenuOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-base font-medium ${
                  isActive(link.path)
                    ? 'text-[#0B3D2E] bg-white font-semibold shadow-xs'
                    : 'text-[#66736C] hover:bg-white/60'
                }`}
              >
                {link.icon && <link.icon className="w-5 h-5 text-[#0B3D2E]" />}
                {link.name}
              </Link>
            ))}

            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(false);
                setIsFeedbackOpen(true);
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-base font-medium text-[#0B3D2E] hover:bg-white"
            >
              <MessageSquareHeart className="w-5 h-5 text-[#C8A96B]" />
              Rate Experience / Feedback
            </button>

            <div className="pt-3 border-t border-[#E3E7E2] space-y-2">
              {isAuthenticated && user ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-base font-medium text-[#18221E] hover:bg-white"
                  >
                    <User className="w-5 h-5 text-[#66736C]" />
                    Travel Preferences
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-base font-medium text-rose-700 hover:bg-rose-50"
                  >
                    <LogOut className="w-5 h-5" />
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Link
                    to="/login"
                    onClick={() => setIsMenuOpen(false)}
                    className="w-full text-center py-2.5 rounded-xl text-sm font-medium border border-[#E3E7E2] bg-white text-[#18221E]"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setIsMenuOpen(false)}
                    className="w-full text-center py-2.5 rounded-xl text-sm font-medium bg-[#0B3D2E] text-[#F7F5EF]"
                  >
                    Join Travel Wise
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Global Feedback Modal */}
      <TripFeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
      />
    </>
  );
};
