import React, { useState, useEffect, useRef } from 'react';
import { Moon, Sun, LogOut, User as UserIcon, ChevronDown } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { AppLanguage, NavigationTab } from '../types';
import { useTranslation } from '../utils/i18n';
import { getSafeAvatarUrl } from '../utils/cloudProgress';

interface HeaderProps {
  currentTab: NavigationTab;
  setCurrentTab: (tab: NavigationTab) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  lang: AppLanguage;
  onToggleLanguage: () => void;
  user: User | null;
  authLoading: boolean;
  onSignInWithGoogle: () => void;
  onSignOut: () => void;
}

const GoogleIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.29v3.1A12 12 0 0 0 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.29a12 12 0 0 0 0 10.78l3.99-3.1z"
    />
    <path
      fill="#EA4335"
      d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l3.99 3.1C6.23 6.87 8.88 4.76 12 4.76z"
    />
  </svg>
);

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  setCurrentTab,
  darkMode,
  toggleDarkMode,
  lang,
  onToggleLanguage,
  user,
  authLoading,
  onSignInWithGoogle,
  onSignOut,
}) => {
  const { t } = useTranslation(lang);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const rawAvatar =
    user?.user_metadata?.avatar_url ?? user?.user_metadata?.picture ?? null;
  const safeAvatarUrl = getSafeAvatarUrl(rawAvatar);

  useEffect(() => {
    setAvatarFailed(false);
  }, [safeAvatarUrl]);

  useEffect(() => {
    if (!user) {
      setIsProfileMenuOpen(false);
    }
  }, [user]);

  useEffect(() => {
    if (!isProfileMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setIsProfileMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsProfileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isProfileMenuOpen]);

  const displayName =
    (typeof user?.user_metadata?.full_name === 'string' && user.user_metadata.full_name.trim()) ||
    (typeof user?.user_metadata?.name === 'string' && user.user_metadata.name.trim()) ||
    user?.email?.split('@')[0] ||
    t('authUserFallback');

  const initials = displayName.charAt(0).toUpperCase();

  const handleSignOutClick = () => {
    setIsProfileMenuOpen(false);
    onSignOut();
  };

  const isStudyActive =
    currentTab === 'dashboard' || currentTab === 'decks' || currentTab === 'cards';

  const navItems: { id: NavigationTab; label: string; active: boolean }[] = [
    { id: 'dashboard', label: t('navStudy'), active: isStudyActive },
    { id: 'kana', label: t('navKana'), active: currentTab === 'kana' },
    { id: 'manual', label: t('navManual'), active: currentTab === 'manual' },
    { id: 'kanji', label: t('navKanji'), active: currentTab === 'kanji' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-stone-50/90 dark:bg-stone-950/90 backdrop-blur-md border-b border-stone-200/70 dark:border-stone-800/80 transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Clean single-line brand wordmark */}
        <button
          type="button"
          onClick={() => setCurrentTab('dashboard')}
          className="flex items-center gap-2.5 text-left group shrink-0 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40 rounded-lg"
        >
          <span className="w-7 h-7 rounded-md bg-rose-600 text-white flex items-center justify-center font-bold text-sm font-jp">
            木
          </span>
          <span className="text-base font-semibold tracking-tight text-stone-900 dark:text-stone-100 font-jp">
            Komorebi
          </span>
        </button>

        {/* Zone 2: 4 Clean Typographic Navigation Links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCurrentTab(item.id)}
              className={`relative py-5 text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none ${
                item.active
                  ? 'text-stone-900 dark:text-stone-100 font-semibold'
                  : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 font-normal'
              }`}
            >
              {item.label}
              {item.active && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-rose-600 dark:bg-rose-500 rounded-full" />
              )}
            </button>
          ))}
        </nav>

        {/* Zone 3: Minimal Utility & Auth Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            title={lang === 'uk' ? 'Перемкнути на English' : 'Switch to Ukrainian'}
            className="px-2 py-1.5 rounded-lg text-xs font-medium text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-900 transition-colors whitespace-nowrap cursor-pointer"
          >
            {lang === 'uk' ? 'УКР' : 'ENG'}
          </button>

          <button
            type="button"
            onClick={toggleDarkMode}
            title={t('toggleTheme')}
            className="p-2 text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-900 transition-colors cursor-pointer"
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Supabase Google Auth Controls */}
          {user ? (
            <div className="flex items-center gap-1.5 pl-1" ref={profileMenuRef}>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsProfileMenuOpen(prev => !prev)}
                  aria-expanded={isProfileMenuOpen}
                  aria-haspopup="menu"
                  title={displayName}
                  className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-900 transition-colors cursor-pointer"
                >
                  {safeAvatarUrl && !avatarFailed ? (
                    <img
                      src={safeAvatarUrl}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarFailed(true)}
                      className="w-6 h-6 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 flex items-center justify-center text-xs font-semibold shrink-0">
                      {initials || <UserIcon className="w-3.5 h-3.5" />}
                    </div>
                  )}
                  <span className="text-xs font-medium text-stone-700 dark:text-stone-200 max-w-[96px] truncate hidden sm:inline">
                    {displayName}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-stone-400 transition-transform ${
                      isProfileMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isProfileMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-lg py-1.5 z-50"
                  >
                    <div className="px-3.5 py-2 border-b border-stone-100 dark:border-stone-800">
                      <p className="text-xs font-semibold text-stone-900 dark:text-stone-100 truncate">
                        {displayName}
                      </p>
                      {user.email && (
                        <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate mt-0.5">
                          {user.email}
                        </p>
                      )}
                    </div>
                    <div className="p-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleSignOutClick}
                        disabled={authLoading}
                        className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>{t('btnSignOut')}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleSignOutClick}
                disabled={authLoading}
                title={t('btnSignOut')}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-stone-500 dark:text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-stone-100 dark:hover:bg-stone-900 rounded-lg transition-colors whitespace-nowrap disabled:opacity-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t('btnSignOut')}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignInWithGoogle}
              disabled={authLoading}
              className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-stone-800 dark:text-stone-100 bg-white dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-800 rounded-lg transition-colors whitespace-nowrap disabled:opacity-50 cursor-pointer"
            >
              <GoogleIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{t('btnSignInGoogle')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Clean Mobile 4-Tab Bar (below md) */}
      <nav
        className="md:hidden flex items-center justify-around border-t border-stone-200/70 dark:border-stone-800/80 bg-stone-50 dark:bg-stone-950 px-2 py-2"
        aria-label="Mobile navigation"
      >
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setCurrentTab(item.id)}
            className={`px-2.5 py-1 text-xs transition-colors whitespace-nowrap ${
              item.active
                ? 'text-rose-600 dark:text-rose-400 font-semibold'
                : 'text-stone-500 dark:text-stone-400 font-normal'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </header>
  );
};
