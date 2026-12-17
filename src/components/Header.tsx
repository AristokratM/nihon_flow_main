import React, { useState, useEffect, useRef } from 'react';
import { Moon, Sun, Plus, Volume2, BookOpen, LogOut, User as UserIcon, ChevronDown } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { AppLanguage, NavigationTab } from '../types';
import { useTranslation } from '../utils/i18n';
import { getSafeAvatarUrl } from '../utils/cloudProgress';

interface HeaderProps {
  currentTab: NavigationTab;
  setCurrentTab: (tab: NavigationTab) => void;
  onOpenCardCreator: () => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  onQuickAudioTest: () => void;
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
  onOpenCardCreator,
  darkMode,
  toggleDarkMode,
  onQuickAudioTest,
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

  return (
    <header className="sticky top-0 z-30 bg-stone-50/90 dark:bg-stone-950/90 backdrop-blur-md border-b border-stone-200 dark:border-stone-800 transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Zone 1: Wordmark */}
        <div 
          onClick={() => setCurrentTab('dashboard')} 
          className="flex items-center gap-2 cursor-pointer group shrink-0"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-rose-600 dark:bg-rose-500 text-white flex items-center justify-center font-bold text-base sm:text-lg font-jp shadow-sm group-hover:scale-105 transition-transform">
            木
          </div>
          <div className="flex flex-col">
            <span className="text-sm sm:text-base font-bold tracking-tight text-stone-900 dark:text-stone-100 font-jp leading-tight">
              木漏れ日 <span className="font-normal font-sans text-stone-600 dark:text-stone-400 text-xs sm:text-sm hidden sm:inline">Komorebi</span>
            </span>
            <span className="text-[10px] text-stone-500 dark:text-stone-400 font-medium hidden 2xl:block">
              {t('brandSubtitle')}
            </span>
          </div>
        </div>

        {/* Zone 2: Navigation Links (Desktop xl+) */}
        <nav className="hidden xl:flex items-center gap-0.5 min-w-0">
          <button
            onClick={() => setCurrentTab('dashboard')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              currentTab === 'dashboard'
                ? 'bg-stone-200/80 dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-semibold shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-900'
            }`}
          >
            {t('navDashboard')}
          </button>
          <button
            onClick={() => setCurrentTab('manual')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap flex items-center gap-1 ${
              currentTab === 'manual'
                ? 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-200 font-semibold shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <span>{t('navManual')}</span>
          </button>
          <button
            onClick={() => setCurrentTab('kana')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap flex items-center gap-1 ${
              currentTab === 'kana'
                ? 'bg-stone-200/80 dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-semibold shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-900'
            }`}
          >
            <span className="font-jp text-xs">あ</span>
            <span>{t('navKana')}</span>
          </button>
          <button
            onClick={() => setCurrentTab('decks')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              currentTab === 'decks'
                ? 'bg-stone-200/80 dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-semibold shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-900'
            }`}
          >
            {t('navDecks')}
          </button>
          <button
            onClick={() => setCurrentTab('kanji')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              currentTab === 'kanji'
                ? 'bg-stone-200/80 dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-semibold shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-900'
            }`}
          >
            {t('navKanji')}
          </button>
          <button
            onClick={() => setCurrentTab('cards')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              currentTab === 'cards'
                ? 'bg-stone-200/80 dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-semibold shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-900'
            }`}
          >
            {t('navCards')}
          </button>
        </nav>

        {/* Zone 3: Actions & Auth */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Language Switcher */}
          <button
            onClick={onToggleLanguage}
            title={lang === 'uk' ? 'Перемкнути на English' : 'Switch to Ukrainian'}
            className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold text-stone-800 dark:text-stone-200 shadow-2xs transition-colors"
          >
            <span className="text-sm leading-none">{lang === 'uk' ? '🇺🇦' : '🇬🇧'}</span>
            <span className="font-mono hidden 2xl:inline">{lang === 'uk' ? 'УКР' : 'ENG'}</span>
          </button>

          <button
            onClick={onQuickAudioTest}
            title={t('audioTestTitle')}
            className="hidden md:inline-flex p-2 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            aria-label="Test Japanese voice"
          >
            <Volume2 className="w-4 h-4" />
          </button>

          <button
            onClick={toggleDarkMode}
            title={t('toggleTheme')}
            className="p-2 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={onOpenCardCreator}
            title={t('btnAddCard')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 dark:bg-rose-600 dark:hover:bg-rose-500 rounded-lg shadow-sm hover:shadow transition-all active:scale-95 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden 2xl:inline">{t('btnAddCard')}</span>
          </button>

          {/* Divider */}
          <div className="h-5 w-px bg-stone-200 dark:bg-stone-800 mx-0.5 hidden sm:block" />

          {/* Supabase Google Auth Controls */}
          {user ? (
            <div className="flex items-center gap-1.5" ref={profileMenuRef}>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsProfileMenuOpen(prev => !prev)}
                  aria-expanded={isProfileMenuOpen}
                  aria-haspopup="menu"
                  title={displayName}
                  className="flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-lg bg-white dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-800 transition-colors cursor-pointer"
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
                    <div className="w-6 h-6 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 flex items-center justify-center text-xs font-bold shrink-0">
                      {initials || <UserIcon className="w-3.5 h-3.5" />}
                    </div>
                  )}
                  <span className="text-xs font-medium text-stone-800 dark:text-stone-200 max-w-[90px] truncate hidden sm:inline">
                    {displayName}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-stone-400 transition-transform ${
                      isProfileMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* Dropdown Menu */}
                {isProfileMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-lg py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150"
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

              {/* Direct Sign-Out Button beside profile */}
              <button
                type="button"
                onClick={handleSignOutClick}
                disabled={authLoading}
                title={t('btnSignOut')}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-stone-700 dark:text-stone-300 bg-white dark:bg-stone-900 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-stone-200 dark:border-stone-800 rounded-lg transition-colors whitespace-nowrap disabled:opacity-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t('btnSignOut')}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignInWithGoogle}
              disabled={authLoading}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-stone-800 dark:text-stone-100 bg-white dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg shadow-2xs transition-colors whitespace-nowrap disabled:opacity-50 cursor-pointer"
            >
              <GoogleIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{t('btnSignInGoogle')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Tablet & Mobile Tab Bar (below xl) */}
      <div className="xl:hidden flex items-center justify-around border-t border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 px-2 py-1.5 overflow-x-auto">
        <button
          onClick={() => setCurrentTab('dashboard')}
          className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            currentTab === 'dashboard'
              ? 'text-rose-600 dark:text-rose-400 font-bold'
              : 'text-stone-600 dark:text-stone-400'
          }`}
        >
          {t('navDashboard')}
        </button>
        <button
          onClick={() => setCurrentTab('manual')}
          className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            currentTab === 'manual'
              ? 'text-rose-600 dark:text-rose-400 font-bold'
              : 'text-stone-600 dark:text-stone-400'
          }`}
        >
          {t('navManual')}
        </button>
        <button
          onClick={() => setCurrentTab('kana')}
          className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            currentTab === 'kana'
              ? 'text-rose-600 dark:text-rose-400 font-bold'
              : 'text-stone-600 dark:text-stone-400'
          }`}
        >
          {t('navKana')}
        </button>
        <button
          onClick={() => setCurrentTab('decks')}
          className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            currentTab === 'decks'
              ? 'text-rose-600 dark:text-rose-400 font-bold'
              : 'text-stone-600 dark:text-stone-400'
          }`}
        >
          {t('navDecks')}
        </button>
        <button
          onClick={() => setCurrentTab('kanji')}
          className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            currentTab === 'kanji'
              ? 'text-rose-600 dark:text-rose-400 font-bold'
              : 'text-stone-600 dark:text-stone-400'
          }`}
        >
          {t('navKanji')}
        </button>
        <button
          onClick={() => setCurrentTab('cards')}
          className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            currentTab === 'cards'
              ? 'text-rose-600 dark:text-rose-400 font-bold'
              : 'text-stone-600 dark:text-stone-400'
          }`}
        >
          {t('navCards')}
        </button>
      </div>
    </header>
  );
};
