/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { User } from '@supabase/supabase-js';
import { X } from 'lucide-react';
import { AppLanguage, Deck, Flashcard, KanjiItem, MasteryLevel, NavigationTab, UserStats } from './types';
import { 
  loadCards, 
  saveCards, 
  loadDecks, 
  saveDecks, 
  loadKanjiList, 
  loadUserStats, 
  saveUserStats,
  loadLanguage,
  saveLanguage,
  clearLocalProgress,
  getTodayDateString,
  getYesterdayDateString
} from './utils/storage';
import { INITIAL_CARDS, INITIAL_DECKS, INITIAL_USER_STATS } from './data/initialData';
import { playJapaneseSpeech } from './utils/audio';
import { supabase } from './lib/supabase';
import {
  loadUserProgress,
  saveUserProgress,
  type UserProgressPayload,
} from './utils/cloudProgress';
import { useTranslation } from './utils/i18n';

import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { DecksView } from './components/DecksView';
import { KanjiLibrary } from './components/KanjiLibrary';
import { AllCardsBrowser } from './components/AllCardsBrowser';
import { FlashcardStudyView } from './components/FlashcardStudyView';
import { CardCreatorModal } from './components/CardCreatorModal';
import { KanaAcademy } from './components/KanaAcademy';
import { LearningManual } from './components/LearningManual';

export default function App() {
  const [currentTab, setCurrentTab] = useState<NavigationTab>('dashboard');
  const [activeStudyDeck, setActiveStudyDeck] = useState<Deck | null>(null);
  const [isCardCreatorOpen, setIsCardCreatorOpen] = useState(false);
  const [deckFilterForCards, setDeckFilterForCards] = useState<string>('all');

  // Language state (defaults to Ukrainian 'uk')
  const [lang, setLang] = useState<AppLanguage>(() => loadLanguage());
  const { t } = useTranslation(lang);

  const toggleLanguage = useCallback(() => {
    setLang(prev => {
      const next: AppLanguage = prev === 'uk' ? 'en' : 'uk';
      saveLanguage(next);
      return next;
    });
  }, []);

  // Persistence State
  const [cards, setCards] = useState<Flashcard[]>(() => loadCards());
  const [decks, setDecks] = useState<Deck[]>(() => loadDecks());
  const [kanjiList] = useState<KanjiItem[]>(() => loadKanjiList());
  const [userStats, setUserStats] = useState<UserStats>(() => loadUserStats());

  // Supabase Auth State
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(Boolean(supabase));
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // Cloud & Local Sync Coordination Refs
  const isHydratingCloudRef = useRef<boolean>(false);
  const loadedCloudUserIdRef = useRef<string | null>(null);
  const lastSyncedPayloadRef = useRef<string | null>(null);
  const cloudSaveTimerRef = useRef<number | null>(null);
  const hasMountedProgressRef = useRef<boolean>(false);

  // Dark mode setup
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const saved = localStorage.getItem('komorebi_theme_mode');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Always keep a fresh reference to current local progress for initial cloud seeding
  const latestProgressRef = useRef<UserProgressPayload>({
    cards,
    decks,
    userStats,
    lang,
    darkMode,
  });

  useEffect(() => {
    latestProgressRef.current = { cards, decks, userStats, lang, darkMode };
  }, [cards, decks, userStats, lang, darkMode]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('komorebi_theme_mode', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('komorebi_theme_mode', 'light');
    }
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode(prev => !prev);
  }, []);

  // Initialize Supabase Auth Session & Listener
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let isMounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!isMounted) return;
        setUser(data.session?.user ?? null);
        setAuthLoading(false);
      })
      .catch(() => {
        if (!isMounted) return;
        setAuthLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      setAuthLoading(false);
      if (nextUser) {
        setAuthNotice(null);
      } else {
        if (cloudSaveTimerRef.current !== null) {
          window.clearTimeout(cloudSaveTimerRef.current);
          cloudSaveTimerRef.current = null;
        }
        loadedCloudUserIdRef.current = null;
        lastSyncedPayloadRef.current = null;
        if (event === 'SIGNED_OUT') {
          clearLocalProgress();
          setActiveStudyDeck(null);
          setCards(INITIAL_CARDS);
          setDecks(INITIAL_DECKS);
          setUserStats(INITIAL_USER_STATS);
        }
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Load progress from Supabase `user_progress` upon sign-in
  useEffect(() => {
    if (!supabase || !user) return;
    if (loadedCloudUserIdRef.current === user.id) return;

    let cancelled = false;
    isHydratingCloudRef.current = true;

    const hydrateFromCloud = async () => {
      try {
        const result = await loadUserProgress(user.id);
        if (cancelled) return;

        if (result.exists && result.data) {
          const current = latestProgressRef.current;
          const nextCards = result.data.cards ?? current.cards;
          const nextDecks = result.data.decks ?? current.decks;
          const nextStats = result.data.userStats ?? current.userStats;
          const nextLang = result.data.lang ?? current.lang;
          const nextDarkMode =
            typeof result.data.darkMode === 'boolean' ? result.data.darkMode : current.darkMode;

          const mergedPayload: UserProgressPayload = {
            cards: nextCards,
            decks: nextDecks,
            userStats: nextStats,
            lang: nextLang,
            darkMode: nextDarkMode,
          };

          lastSyncedPayloadRef.current = JSON.stringify(mergedPayload);
          loadedCloudUserIdRef.current = user.id;

          setCards(nextCards);
          setDecks(nextDecks);
          setUserStats(nextStats);
          setLang(nextLang);
          saveLanguage(nextLang);
          setDarkMode(nextDarkMode);
        } else if (!result.error) {
          // First login with no cloud record yet: seed cloud with current local progress
          const initialPayload = latestProgressRef.current;
          const serialized = JSON.stringify(initialPayload);
          const saveRes = await saveUserProgress(user.id, initialPayload);
          if (!cancelled) {
            if (!saveRes.error) {
              lastSyncedPayloadRef.current = serialized;
            }
            loadedCloudUserIdRef.current = user.id;
          }
        }
      } finally {
        if (!cancelled) {
          isHydratingCloudRef.current = false;
        }
      }
    };

    hydrateFromCloud();

    return () => {
      cancelled = true;
    };
  }, [user]);

  // Save progress to localStorage whenever state updates (skipping initial mount & untouched reset state)
  useEffect(() => {
    if (!hasMountedProgressRef.current) {
      hasMountedProgressRef.current = true;
      return;
    }
    if (
      cards === INITIAL_CARDS &&
      decks === INITIAL_DECKS &&
      userStats === INITIAL_USER_STATS
    ) {
      return;
    }
    saveCards(cards);
    saveDecks(decks);
    saveUserStats(userStats);
  }, [cards, decks, userStats]);

  // Auto-save progress to Supabase `user_progress` (debounced) when authenticated
  useEffect(() => {
    if (!supabase || !user) return;
    if (isHydratingCloudRef.current) return;
    if (loadedCloudUserIdRef.current !== user.id) return;

    const payload: UserProgressPayload = {
      cards,
      decks,
      userStats,
      lang,
      darkMode,
    };
    const serialized = JSON.stringify(payload);
    if (serialized === lastSyncedPayloadRef.current) return;

    cloudSaveTimerRef.current = window.setTimeout(async () => {
      cloudSaveTimerRef.current = null;
      const res = await saveUserProgress(user.id, payload);
      if (!res.error) {
        lastSyncedPayloadRef.current = serialized;
      }
    }, 800);

    return () => {
      if (cloudSaveTimerRef.current !== null) {
        window.clearTimeout(cloudSaveTimerRef.current);
        cloudSaveTimerRef.current = null;
      }
    };
  }, [user, cards, decks, userStats, lang, darkMode]);

  // Google Sign-In handler
  const handleSignInWithGoogle = useCallback(async () => {
    if (!supabase) {
      setAuthNotice(t('authNotConfigured'));
      return;
    }

    setAuthNotice(null);
    setAuthLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) {
        setAuthNotice(t('authSignInError'));
        setAuthLoading(false);
      }
    } catch {
      setAuthNotice(t('authSignInError'));
      setAuthLoading(false);
    }
  }, [t]);

  // Sign-Out handler
  const handleSignOut = useCallback(async () => {
    if (!supabase) return;

    setAuthNotice(null);
    setAuthLoading(true);
    if (cloudSaveTimerRef.current !== null) {
      window.clearTimeout(cloudSaveTimerRef.current);
      cloudSaveTimerRef.current = null;
    }

    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        setAuthNotice(t('authSignOutError'));
      } else {
        loadedCloudUserIdRef.current = null;
        lastSyncedPayloadRef.current = null;
        clearLocalProgress();
        setActiveStudyDeck(null);
        setCards(INITIAL_CARDS);
        setDecks(INITIAL_DECKS);
        setUserStats(INITIAL_USER_STATS);
        setUser(null);
      }
    } catch {
      setAuthNotice(t('authSignOutError'));
    } finally {
      setAuthLoading(false);
    }
  }, [t]);

  // Mastery update handler
  const handleUpdateCardMastery = useCallback((cardId: string, newMastery: MasteryLevel) => {
    setCards(prevCards => 
      prevCards.map(c => {
        if (c.id === cardId) {
          return {
            ...c,
            mastery: newMastery,
            reviewsCount: c.reviewsCount + 1,
            lastReviewed: new Date().toISOString(),
          };
        }
        return c;
      })
    );

    // Update daily study stats & streak logic
    const today = getTodayDateString();
    const yesterday = getYesterdayDateString();
    setUserStats(prev => {
      const studiedToday = prev.lastStudyDate === today;
      const studiedYesterday = prev.lastStudyDate === yesterday;
      const newStreak = studiedToday
        ? Math.max(1, prev.streakDays)
        : studiedYesterday
          ? prev.streakDays + 1
          : 1;
      const cardsStudied = studiedToday ? prev.cardsStudiedToday + 1 : 1;

      return {
        ...prev,
        cardsStudiedToday: cardsStudied,
        totalReviews: prev.totalReviews + 1,
        lastStudyDate: today,
        streakDays: newStreak,
      };
    });
  }, []);

  // Add Card Handler
  const handleAddCard = useCallback((newCard: Flashcard, newDeckTitle?: string) => {
    if (newDeckTitle) {
      const newDeck: Deck = {
        id: newCard.deckId,
        title: newDeckTitle,
        titleJp: newDeckTitle,
        titleUk: newDeckTitle,
        description: 'Custom deck created with new flashcard.',
        descriptionUk: 'Користувацька колода, створена разом із новою карткою.',
        level: newCard.jlpt,
        iconName: 'BookOpen',
        colorScheme: 'indigo',
      };
      setDecks(prev => [newDeck, ...prev]);
    }

    setCards(prev => [newCard, ...prev]);
  }, []);

  // Delete Card Handler
  const handleDeleteCard = useCallback((cardId: string) => {
    setCards(prev => prev.filter(c => c.id !== cardId));
  }, []);

  // Create Deck Handler
  const handleCreateDeck = useCallback((newDeck: Deck) => {
    setDecks(prev => [...prev, newDeck]);
  }, []);

  // Browse specific deck cards
  const handleBrowseDeckCards = useCallback((deckId: string) => {
    setDeckFilterForCards(deckId);
    setCurrentTab('cards');
  }, []);

  // Quick Audio Greeting Test
  const handleQuickAudioTest = useCallback(async () => {
    await playJapaneseSpeech('こんにちは！今日も日本語の勉強を頑張りましょう！');
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100 transition-colors">
      {/* Top Navigation */}
      <Header
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setActiveStudyDeck(null);
          setCurrentTab(tab);
        }}
        onOpenCardCreator={() => setIsCardCreatorOpen(true)}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        onQuickAudioTest={handleQuickAudioTest}
        lang={lang}
        onToggleLanguage={toggleLanguage}
        user={user}
        authLoading={authLoading}
        onSignInWithGoogle={handleSignInWithGoogle}
        onSignOut={handleSignOut}
      />

      {/* Dismissible Auth Notice (only shown if sign-in/out encounters an issue or env vars are missing) */}
      {authNotice && (
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-4">
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200">
            <span>{authNotice}</span>
            <button
              onClick={() => setAuthNotice(null)}
              className="p-1 rounded-md hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors shrink-0"
              aria-label="Dismiss notice"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 pb-16">
        {activeStudyDeck ? (
          <FlashcardStudyView
            deck={activeStudyDeck}
            allCards={cards}
            onUpdateCardMastery={handleUpdateCardMastery}
            onExit={() => setActiveStudyDeck(null)}
            lang={lang}
          />
        ) : (
          <>
            {currentTab === 'dashboard' && (
              <Dashboard
                decks={decks}
                cards={cards}
                kanjiList={kanjiList}
                userStats={userStats}
                onStartStudy={(deck) => setActiveStudyDeck(deck)}
                onOpenCardCreator={() => setIsCardCreatorOpen(true)}
                onGoToKanji={() => setCurrentTab('kanji')}
                onGoToDecks={() => setCurrentTab('decks')}
                onGoToKana={() => setCurrentTab('kana')}
                onGoToManual={() => setCurrentTab('manual')}
                lang={lang}
              />
            )}

            {currentTab === 'manual' && (
              <LearningManual
                lang={lang}
                onOpenDeckStudy={(deckId) => {
                  const targetDeck = decks.find(d => d.id === deckId);
                  if (targetDeck) setActiveStudyDeck(targetDeck);
                }}
                onGoToKana={() => setCurrentTab('kana')}
              />
            )}

            {currentTab === 'kana' && (
              <KanaAcademy 
                onStartBeginnerDeck={(deckId) => {
                  const targetDeck = decks.find(d => d.id === deckId);
                  if (targetDeck) setActiveStudyDeck(targetDeck);
                }} 
                lang={lang}
              />
            )}

            {currentTab === 'decks' && (
              <DecksView
                decks={decks}
                cards={cards}
                onStartStudy={(deck) => setActiveStudyDeck(deck)}
                onBrowseDeckCards={handleBrowseDeckCards}
                onCreateDeck={handleCreateDeck}
                onOpenCardCreator={() => setIsCardCreatorOpen(true)}
                lang={lang}
              />
            )}

            {currentTab === 'kanji' && (
              <KanjiLibrary 
                kanjiList={kanjiList} 
                lang={lang}
              />
            )}

            {currentTab === 'cards' && (
              <AllCardsBrowser
                decks={decks}
                cards={cards}
                initialDeckFilter={deckFilterForCards}
                onUpdateCardMastery={handleUpdateCardMastery}
                onDeleteCard={handleDeleteCard}
                onOpenCardCreator={() => setIsCardCreatorOpen(true)}
                lang={lang}
              />
            )}
          </>
        )}
      </main>

      {/* Custom Card Creator Modal */}
      <CardCreatorModal
        decks={decks}
        isOpen={isCardCreatorOpen}
        onClose={() => setIsCardCreatorOpen(false)}
        onAddCard={handleAddCard}
        lang={lang}
      />

      {/* Subtle Zen Footer */}
      <footer className="border-t border-stone-200 dark:border-stone-850 py-6 text-center text-xs text-stone-500 dark:text-stone-400">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-bold font-jp text-rose-600 dark:text-rose-400">木漏れ日</span>
            <span>·</span>
            <span>
              {lang === 'uk' ? 'Komorebi · Вивчення японської мови з нуля' : 'Komorebi Japanese Study for Beginners'}
            </span>
          </div>
          <div className="text-[11px] text-stone-400">
            {lang === 'uk' 
              ? 'Інтервальні повторення, практика письма та озвучення · Натисніть Space для перевертання'
              : 'Spaced Repetition & Kanji Stroke Practice · Press Space to flip in study mode'}
          </div>
        </div>
      </footer>
    </div>
  );
}
