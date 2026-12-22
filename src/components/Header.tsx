import React, { useState, useEffect, useRef } from 'react';
import { LogOut, User as UserIcon, ChevronDown, MessageCircle, Smartphone } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { AppLanguage, NavigationTab } from '../types';
import { useTranslation } from '../utils/i18n';
import { getSafeAvatarUrl } from '../utils/cloudProgress';
import { SUPPORT_FEEDBACK_URL, isExternalSupportLink } from '../config/support';
import { BambooSprigIcon } from './BotanicalIcons';

interface HeaderProps {
  currentTab: NavigationTab;
  setCurrentTab: (tab: NavigationTab) => void;
  streakDays: number;
  lang: AppLanguage;
  onToggleLanguage: () => void;
  onOpenPricing: () => void;
  showInstallAction?: boolean;
  onInstallApp?: () => void;
  isPro: boolean;
  user: User | null;
  authLoading: boolean;
  onSignInWithGoogle: () => void;
  onSignOut: () => void;
}

function formatUkDays(days: number): string {
  const mod100 = days % 100;
  const mod10 = days % 10;
  if (mod100 >= 11 && mod100 <= 14) return `${days} днів`;
  if (mod10 === 1) return `${days} день`;
  if (mod10 >= 2 && mod10 <= 4) return `${days} дні`;
  return `${days} днів`;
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
  streakDays,
  lang,
  onToggleLanguage,
  onOpenPricing,
  showInstallAction = false,
  onInstallApp,
  isPro,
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
    { id: 'topics', label: t('navTopics'), active: currentTab === 'topics' },
    { id: 'kana', label: t('navKana'), active: currentTab === 'kana' },
    { id: 'manual', label: t('navManual'), active: currentTab === 'manual' },
    { id: 'kanji', label: t('navKanji'), active: currentTab === 'kanji' },
  ];

  const streakLabel =
    lang === 'uk'
      ? formatUkDays(streakDays)
      : `${streakDays} ${streakDays === 1 ? 'day' : 'days'}`;

  return (
    <header className="sticky top-0 z-30 w-full max-w-[100vw] bg-white/95 backdrop-blur-md border-b border-[#E2E8E4] transition-all duration-200">
      <div className="max-w-5xl w-full mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-6">
        {/* Zone 1: Clean single-line brand wordmark */}
        <button
          type="button"
          onClick={() => setCurrentTab('dashboard')}
          className="flex items-center gap-2 sm:gap-2.5 text-left group shrink-0 whitespace-nowrap cursor-pointer active:scale-[0.98] transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D7A4E]/40 rounded-lg"
        >
          <span className="w-7 h-7 rounded-lg bg-[#2D7A4E] text-white flex items-center justify-center font-bold text-sm font-jp shadow-xs transition-transform duration-200 group-hover:scale-[1.03] shrink-0">
            木
          </span>
          <span className="hidden min-[360px]:inline text-[15px] sm:text-base font-semibold tracking-tight text-[#1F2924] font-jp">
            Komorebi
          </span>
        </button>

        {/* Zone 2: Clean Typographic Navigation Links with Matcha Underline */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Primary">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCurrentTab(item.id)}
              className={`relative py-5 text-sm transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] focus-visible:outline-none ${
                item.active
                  ? 'text-[#2D7A4E] font-semibold'
                  : 'text-[#5C6B63] hover:text-[#1F2924] font-normal'
              }`}
            >
              {item.label}
              {item.active && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#2D7A4E] rounded-full" />
              )}
            </button>
          ))}
        </nav>

        {/* Zone 3: Compact Streak Badge, Pricing, Language & Auth Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 min-w-0">
          {/* Warm Amber / Olive Streak Indicator with Botanical Bamboo Accent */}
          <div
            title={`${t('statStreak')}: ${streakLabel}`}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 rounded-xl bg-[#F5E6C4]/85 text-[#92620A] border border-[#E8D4A4] text-xs font-semibold tabular-nums whitespace-nowrap shrink-0"
          >
            <BambooSprigIcon className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">{streakDays}</span>
            <span className="hidden sm:inline">{streakLabel}</span>
          </div>

          <button
            type="button"
            onClick={onOpenPricing}
            className={`px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-medium active:scale-[0.98] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
              isPro
                ? 'bg-[#E8F3EC] text-[#2D7A4E] border border-[#C5DFD0]'
                : 'text-[#2D7A4E] hover:bg-[#E8F3EC]/80'
            }`}
          >
            {isPro ? 'Pro' : t('navPricing')}
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            title={lang === 'uk' ? 'Перемкнути на English' : 'Switch to Ukrainian'}
            className="px-1.5 sm:px-2 py-1.5 rounded-lg text-xs font-medium text-[#5C6B63] hover:text-[#1F2924] hover:bg-[#F4F7F5] active:scale-[0.98] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {lang === 'uk' ? 'УКР' : 'ENG'}
          </button>

          {/* Supabase Google Auth Controls */}
          {user ? (
            <div className="flex items-center gap-1 pl-0.5" ref={profileMenuRef}>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsProfileMenuOpen(prev => !prev)}
                  aria-expanded={isProfileMenuOpen}
                  aria-haspopup="menu"
                  title={displayName}
                  className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-[#F4F7F5] active:scale-[0.98] transition-all duration-200 cursor-pointer"
                >
                  {safeAvatarUrl && !avatarFailed ? (
                    <img
                      src={safeAvatarUrl}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarFailed(true)}
                      className="w-6 h-6 rounded-full object-cover shrink-0 ring-1 ring-[#E2E8E4]"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-[#E8F3EC] text-[#2D7A4E] flex items-center justify-center text-xs font-semibold shrink-0">
                      {initials || <UserIcon className="w-3.5 h-3.5" />}
                    </div>
                  )}
                  <span className="text-xs font-medium text-[#1F2924] max-w-[96px] truncate hidden sm:inline">
                    {displayName}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#5C6B63] transition-transform duration-200 ${
                      isProfileMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isProfileMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-[#E2E8E4] shadow-md py-1.5 z-50 animate-fade-up-fast"
                  >
                    <div className="px-3.5 py-2 border-b border-[#E2E8E4]">
                      <p className="text-xs font-semibold text-[#1F2924] truncate">
                        {displayName}
                      </p>
                      {user.email && (
                        <p className="text-[11px] text-[#5C6B63] truncate mt-0.5">
                          {user.email}
                        </p>
                      )}
                    </div>
                    <div className="p-1 space-y-0.5">
                      {showInstallAction && onInstallApp && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setIsProfileMenuOpen(false);
                            onInstallApp();
                          }}
                          className="w-full min-h-[40px] flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-[#2D7A4E] hover:bg-[#E8F3EC]/70 active:scale-[0.98] rounded-xl transition-all duration-150 cursor-pointer"
                        >
                          <Smartphone className="w-3.5 h-3.5 shrink-0" />
                          <span>{t('pwaInstallLabel')}</span>
                        </button>
                      )}
                      <a
                        href={SUPPORT_FEEDBACK_URL}
                        target={isExternalSupportLink ? '_blank' : undefined}
                        rel={isExternalSupportLink ? 'noopener noreferrer' : undefined}
                        role="menuitem"
                        onClick={() => setIsProfileMenuOpen(false)}
                        className="w-full min-h-[40px] flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-[#5C6B63] hover:text-[#2D7A4E] hover:bg-[#F4F7F5] active:scale-[0.98] rounded-xl transition-all duration-150 cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>{t('supportFeedbackLabel')}</span>
                      </a>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleSignOutClick}
                        disabled={authLoading}
                        className="w-full min-h-[40px] flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-[#D94B3D] hover:bg-[#FDF2F0] active:scale-[0.98] rounded-xl transition-all duration-150 disabled:opacity-50 cursor-pointer"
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
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#5C6B63] hover:text-[#D94B3D] hover:bg-[#FDF2F0] active:scale-[0.98] rounded-lg transition-all duration-200 whitespace-nowrap disabled:opacity-50 cursor-pointer"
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
              aria-label={t('btnSignInGoogle')}
              title={t('btnSignInGoogle')}
              className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-[#1F2924] bg-white hover:bg-[#F4F7F5] border border-[#E2E8E4] active:scale-[0.98] rounded-xl transition-all duration-200 whitespace-nowrap shrink-0 disabled:opacity-50 shadow-xs cursor-pointer"
            >
              <GoogleIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">{lang === 'uk' ? 'Увійти' : 'Sign in'}</span>
              <span className="hidden sm:inline">{t('btnSignInGoogle')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Horizontally Scrollable Mobile 4-Tab Bar (below md) */}
      <nav
        className="md:hidden w-full max-w-full overflow-x-auto whitespace-nowrap no-scrollbar border-t border-[#E2E8E4] bg-white"
        aria-label="Mobile navigation"
      >
        <div className="flex items-center sm:justify-around min-w-max sm:min-w-full px-2 py-1 gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCurrentTab(item.id)}
              className={`relative min-h-[44px] shrink-0 sm:flex-1 flex items-center justify-center px-3.5 py-2 text-xs transition-all duration-200 whitespace-nowrap cursor-pointer ${
                item.active
                  ? 'text-[#2D7A4E] font-semibold'
                  : 'text-[#5C6B63] font-normal'
              }`}
            >
              {item.label}
              {item.active && (
                <span className="absolute inset-x-3 bottom-0 h-0.5 bg-[#2D7A4E] rounded-full" />
              )}
            </button>
          ))}
        </div>
      </nav>
    </header>
  );
};
