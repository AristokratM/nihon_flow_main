/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { User } from '@supabase/supabase-js';
import { AlertCircle, CheckCircle2, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import {
  AppLanguage,
  CharacterStudyMap,
  Deck,
  Flashcard,
  KanjiItem,
  MasteryLevel,
  NavigationTab,
  SrsScheduleUpdate,
  UserStats,
  WritingCharType,
  WritingProgressEntry,
  WritingProgressMap,
} from './types';
import {
  createDifficultWordsDeck,
  createSrsDailyDeck,
  DEFAULT_EASE_FACTOR,
  sanitizeEaseFactor,
  sanitizeIntervalDays,
} from './utils/srs';
import { 
  loadCards, 
  saveCards, 
  loadDecks, 
  saveDecks, 
  loadKanjiList, 
  loadUserStats, 
  saveUserStats,
  loadWritingProgress,
  saveWritingProgress,
  loadCharacterStudyProgress,
  saveCharacterStudyProgress,
  loadManualProgress,
  saveManualProgress,
  MANUAL_TOTAL_CHAPTERS,
  loadLanguage,
  saveLanguage,
  loadDailyNewCardsCount,
  saveDailyNewCardsCount,
  FREE_DAILY_NEW_CARDS_LIMIT,
  clearLocalProgress,
  getEffectiveUserStats,
  getTodayDateString,
  getYesterdayDateString
} from './utils/storage';
import { INITIAL_CARDS, INITIAL_DECKS, INITIAL_USER_STATS } from './data/initialData';
import { supabase } from './lib/supabase';
import {
  loadAllCloudData,
  upsertProfile,
  upsertCardProgress,
  upsertWritingProgress,
  upsertCustomDeck,
  upsertCustomCard,
  deleteCustomCard,
  seedInitialLocalDataToCloud,
  getWritingProgressKey,
  STANDARD_CARD_IDS,
  STANDARD_DECK_IDS,
  type ProfileData,
} from './utils/cloudProgress';
import { TRANSLATIONS, useTranslation } from './utils/i18n';

import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { DecksView } from './components/DecksView';
import { TopicsView } from './components/TopicsView';
import { KanjiLibrary } from './components/KanjiLibrary';
import { AllCardsBrowser } from './components/AllCardsBrowser';
import { FlashcardStudyView } from './components/FlashcardStudyView';
import { CardCreatorModal } from './components/CardCreatorModal';
import { KanaAcademy } from './components/KanaAcademy';
import { LearningManual } from './components/LearningManual';
import { WeakWritingPracticeView } from './components/WeakWritingPracticeView';
import { PricingModal } from './components/PricingModal';
import { LegalModal, type LegalDocType } from './components/LegalModal';
import { SUPPORT_EMAIL, SUPPORT_FEEDBACK_URL, isExternalSupportLink } from './config/support';
import { usePWAInstall } from './hooks/usePWAInstall';
import { jlptLevelToDifficulty } from './utils/difficulty';
import { resolveDeckTopicId } from './data/topics';

export default function App() {
  const [currentTab, setCurrentTab] = useState<NavigationTab>('dashboard');
  const [activeStudyDeck, setActiveStudyDeck] = useState<Deck | null>(null);
  const [weakWritingQueue, setWeakWritingQueue] = useState<WritingProgressEntry[] | null>(null);
  const [isCardCreatorOpen, setIsCardCreatorOpen] = useState(false);
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [isInstallHintOpen, setIsInstallHintOpen] = useState(false);
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocType | null>(null);
  const [deckFilterForCards, setDeckFilterForCards] = useState<string>('all');

  // Language state (defaults to Ukrainian 'uk')
  const [lang, setLang] = useState<AppLanguage>(() => loadLanguage());
  const { t } = useTranslation(lang);

  // Persistence State
  const [cards, setCards] = useState<Flashcard[]>(() => loadCards());
  const [decks, setDecks] = useState<Deck[]>(() => loadDecks());
  const [kanjiList] = useState<KanjiItem[]>(() => loadKanjiList());
  const [userStats, setUserStats] = useState<UserStats>(() => loadUserStats());
  const [writingProgress, setWritingProgress] = useState<WritingProgressMap>(() =>
    loadWritingProgress()
  );
  const [characterStudyProgress, setCharacterStudyProgress] = useState<CharacterStudyMap>(() =>
    loadCharacterStudyProgress()
  );
  const [manualCompletedChapters, setManualCompletedChapters] = useState<number[]>(() =>
    loadManualProgress()
  );
  const [dailyNewCardsStudied, setDailyNewCardsStudied] = useState<number>(() =>
    loadDailyNewCardsCount()
  );

  // Supabase Auth & Pro Access State
  const [user, setUser] = useState<User | null>(null);
  const [isPro, setIsPro] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(Boolean(supabase));
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const paymentSuccessPendingRef = useRef<boolean>(
    typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('payment') === 'success'
  );

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handlePwaInstalled = useCallback(() => {
    setIsInstallHintOpen(false);
    const activeLang = latestLocalStateRef.current.profile.lang;
    showToast(TRANSLATIONS[activeLang].pwaInstalledToast, 'success');
  }, [showToast]);

  const {
    canPromptInstall,
    isInstalled: isPwaInstalled,
    isIOS,
    promptInstall,
  } = usePWAInstall(handlePwaInstalled);

  const handleInstallAppClick = useCallback(async () => {
    if (canPromptInstall) {
      const outcome = await promptInstall();
      if (outcome !== 'unavailable') {
        return;
      }
    }
    setIsInstallHintOpen(true);
  }, [canPromptInstall, promptInstall]);

  const fetchProAccess = useCallback(async (targetUserId: string): Promise<boolean> => {
    if (!supabase) return false;
    try {
      const { data: proAccess, error } = await supabase.rpc('has_pro_access', {
        target_user_id: targetUserId,
      });
      if (error) return false;
      return Boolean(proAccess);
    } catch {
      return false;
    }
  }, []);

  // Cloud & Local Sync Coordination Refs
  const isHydratingCloudRef = useRef<boolean>(false);
  const loadedCloudUserIdRef = useRef<string | null>(null);
  const lastSyncedProfileRef = useRef<string | null>(null);
  const profileSaveTimerRef = useRef<number | null>(null);
  const hasMountedProgressRef = useRef<boolean>(false);

  // Dark mode setup
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const saved = localStorage.getItem('komorebi_theme_mode');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Always keep fresh references to local state for initial cloud seeding & synchronous handlers
  const latestLocalStateRef = useRef<{
    profile: ProfileData;
    decks: Deck[];
    cards: Flashcard[];
    writingProgress: WritingProgressMap;
    characterStudyProgress: CharacterStudyMap;
  }>({
    profile: { lang, darkMode, userStats },
    decks,
    cards,
    writingProgress,
    characterStudyProgress,
  });

  useEffect(() => {
    latestLocalStateRef.current = {
      profile: { lang, darkMode, userStats },
      decks,
      cards,
      writingProgress,
      characterStudyProgress,
    };
  }, [lang, darkMode, userStats, decks, cards, writingProgress, characterStudyProgress]);

  const toggleLanguage = useCallback(() => {
    setLang(prev => {
      const next: AppLanguage = prev === 'uk' ? 'en' : 'uk';
      saveLanguage(next);
      return next;
    });
  }, []);

  // Kyoto Matcha Light Edition: always keep light mode active on document root
  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode(prev => !prev);
  }, []);

  // Ensure switching tabs or opening a study/writing session always starts cleanly at the top below the sticky header
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [currentTab, activeStudyDeck, weakWritingQueue]);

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
        if (profileSaveTimerRef.current !== null) {
          window.clearTimeout(profileSaveTimerRef.current);
          profileSaveTimerRef.current = null;
        }
        loadedCloudUserIdRef.current = null;
        lastSyncedProfileRef.current = null;
        if (event === 'SIGNED_OUT') {
          clearLocalProgress();
          setActiveStudyDeck(null);
          setWeakWritingQueue(null);
          setCards(INITIAL_CARDS);
          setDecks(INITIAL_DECKS);
          setUserStats(INITIAL_USER_STATS);
          setWritingProgress({});
          setCharacterStudyProgress({});
          setDailyNewCardsStudied(0);
          setIsPro(false);
        }
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Verify Pro access via Supabase RPC `has_pro_access` on auth/session load & handle `?payment=success`
  useEffect(() => {
    if (!supabase || !user) {
      setIsPro(false);
      return;
    }

    let cancelled = false;
    let webhookRetryTimer: number | null = null;

    const verifyPro = async () => {
      const isPaymentReturn = paymentSuccessPendingRef.current;

      if (isPaymentReturn) {
        paymentSuccessPendingRef.current = false;
        try {
          const url = new URL(window.location.href);
          url.searchParams.delete('payment');
          const cleanUrl = `${url.pathname}${url.search}${url.hash}`;
          window.history.replaceState({}, '', cleanUrl);
        } catch {
          // Ignore history errors
        }
      }

      const hasAccess = await fetchProAccess(user.id);
      if (cancelled) return;
      setIsPro(hasAccess);

      if (isPaymentReturn) {
        const activeLang = latestLocalStateRef.current.profile.lang;
        showToast(TRANSLATIONS[activeLang].pricingPaymentSuccessToast, 'success');
        if (!hasAccess) {
          webhookRetryTimer = window.setTimeout(async () => {
            const retriedAccess = await fetchProAccess(user.id);
            if (!cancelled && retriedAccess) {
              setIsPro(true);
            }
          }, 2000);
        }
      }
    };

    void verifyPro();

    return () => {
      cancelled = true;
      if (webhookRetryTimer !== null) {
        window.clearTimeout(webhookRetryTimer);
      }
    };
  }, [user?.id, fetchProAccess, showToast]);

  // Load & merge profiles, user_card_progress, custom_decks, and custom_cards upon sign-in
  useEffect(() => {
    if (!supabase || !user) return;
    if (loadedCloudUserIdRef.current === user.id) return;

    let cancelled = false;
    isHydratingCloudRef.current = true;

    const hydrateFromCloud = async () => {
      try {
        const result = await loadAllCloudData(user.id);
        if (cancelled) return;

        if (!result.error) {
          if (result.profileExists && result.profile) {
            const loadedProfile = result.profile;
            lastSyncedProfileRef.current = JSON.stringify(loadedProfile);
            loadedCloudUserIdRef.current = user.id;

            setDecks(result.decks);
            setCards(result.cards);
            setWritingProgress(result.writingProgress);
            setCharacterStudyProgress(result.characterStudyProgress);
            setUserStats(loadedProfile.userStats);
            setLang(loadedProfile.lang);
            saveLanguage(loadedProfile.lang);
            setDarkMode(loadedProfile.darkMode);
          } else {
            const hasExistingCloudItems =
              result.decks.length > INITIAL_DECKS.length ||
              Object.keys(result.writingProgress).length > 0 ||
              Object.keys(result.characterStudyProgress).length > 0 ||
              result.cards.some(
                (c) => c.mastery > 0 || c.reviewsCount > 0 || !STANDARD_CARD_IDS.has(c.id)
              );

            const snapshot = latestLocalStateRef.current;
            if (hasExistingCloudItems) {
              await upsertProfile(user.id, snapshot.profile);
              if (!cancelled) {
                lastSyncedProfileRef.current = JSON.stringify(snapshot.profile);
                loadedCloudUserIdRef.current = user.id;
                setDecks(result.decks);
                setCards(result.cards);
                setWritingProgress(result.writingProgress);
                setCharacterStudyProgress(result.characterStudyProgress);
              }
            } else {
              // Brand-new account with no cloud records yet: seed local state (or clean zeros)
              await seedInitialLocalDataToCloud(user.id, snapshot);
              if (!cancelled) {
                lastSyncedProfileRef.current = JSON.stringify(snapshot.profile);
                loadedCloudUserIdRef.current = user.id;
              }
            }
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

  // Save progress to localStorage whenever state updates (offline / unauthenticated support)
  useEffect(() => {
    if (!hasMountedProgressRef.current) {
      hasMountedProgressRef.current = true;
      return;
    }
    const isUntouchedDefaults =
      cards === INITIAL_CARDS &&
      decks === INITIAL_DECKS &&
      userStats === INITIAL_USER_STATS &&
      Object.keys(writingProgress).length === 0 &&
      Object.keys(characterStudyProgress).length === 0;
    if (isUntouchedDefaults) {
      return;
    }
    saveCards(cards);
    saveDecks(decks);
    saveUserStats(userStats);
    saveWritingProgress(writingProgress);
    saveCharacterStudyProgress(characterStudyProgress);
  }, [cards, decks, userStats, writingProgress, characterStudyProgress]);

  // Auto-sync `profiles` (lang, dark_mode, daily_goal, streak_days, total_reviews, cards_studied_today, last_study_date)
  useEffect(() => {
    if (!supabase || !user) return;
    if (isHydratingCloudRef.current) return;
    if (loadedCloudUserIdRef.current !== user.id) return;

    const profilePayload: ProfileData = {
      lang,
      darkMode,
      userStats,
    };
    const serialized = JSON.stringify(profilePayload);
    if (serialized === lastSyncedProfileRef.current) return;

    profileSaveTimerRef.current = window.setTimeout(async () => {
      profileSaveTimerRef.current = null;
      const res = await upsertProfile(user.id, profilePayload);
      if (!res.error) {
        lastSyncedProfileRef.current = serialized;
      }
    }, 500);

    return () => {
      if (profileSaveTimerRef.current !== null) {
        window.clearTimeout(profileSaveTimerRef.current);
        profileSaveTimerRef.current = null;
      }
    };
  }, [user, lang, darkMode, userStats]);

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
    if (profileSaveTimerRef.current !== null) {
      window.clearTimeout(profileSaveTimerRef.current);
      profileSaveTimerRef.current = null;
    }

    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        setAuthNotice(t('authSignOutError'));
      } else {
        loadedCloudUserIdRef.current = null;
        lastSyncedProfileRef.current = null;
        clearLocalProgress();
        setActiveStudyDeck(null);
        setWeakWritingQueue(null);
        setCards(INITIAL_CARDS);
        setDecks(INITIAL_DECKS);
        setUserStats(INITIAL_USER_STATS);
        setWritingProgress({});
        setCharacterStudyProgress({});
        setDailyNewCardsStudied(0);
        setIsPro(false);
        setUser(null);
      }
    } catch {
      setAuthNotice(t('authSignOutError'));
    } finally {
      setAuthLoading(false);
    }
  }, [t]);

  // Mastery + SRS update handler — upserts `user_card_progress` on every card review & updates `profiles` stats
  const handleUpdateCardMastery = useCallback(
    (cardId: string, newMastery: MasteryLevel, srs?: SrsScheduleUpdate) => {
      const existingCard = latestLocalStateRef.current.cards.find(c => c.id === cardId);
      const wasNewCard = (existingCard?.reviewsCount ?? 0) === 0;
      const nextReviewsCount = (existingCard?.reviewsCount ?? 0) + 1;
      const nowIso = new Date().toISOString();

      if (wasNewCard) {
        setDailyNewCardsStudied((prev) => {
          const next = prev + 1;
          saveDailyNewCardsCount(next);
          return next;
        });
      }

      const resolvedSrs: SrsScheduleUpdate = srs ?? {
        intervalDays: sanitizeIntervalDays(existingCard?.intervalDays, 0),
        easeFactor: sanitizeEaseFactor(existingCard?.easeFactor, DEFAULT_EASE_FACTOR),
        nextReviewAt: existingCard?.nextReviewAt || nowIso,
      };

      setCards(prevCards =>
        prevCards.map(c => {
          if (c.id === cardId) {
            return {
              ...c,
              mastery: newMastery,
              reviewsCount: nextReviewsCount,
              lastReviewed: nowIso,
              intervalDays: resolvedSrs.intervalDays,
              easeFactor: resolvedSrs.easeFactor,
              nextReviewAt: resolvedSrs.nextReviewAt,
            };
          }
          return c;
        })
      );

      setCharacterStudyProgress(prev => ({
        ...prev,
        [cardId]: {
          mastery: newMastery,
          reviewsCount: nextReviewsCount,
          updatedAt: nowIso,
        },
      }));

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

      if (user) {
        void upsertCardProgress(user.id, cardId, newMastery, nextReviewsCount, resolvedSrs);
      }
    },
    [user]
  );

  // Writing practice handler — upserts ONLY `user_writing_progress` on explicit attempt completion/rating
  const handleRecordWritingPractice = useCallback(
    (character: string, charType: WritingCharType, ratedMastery: MasteryLevel) => {
      const key = getWritingProgressKey(charType, character);
      const existingWriting = latestLocalStateRef.current.writingProgress[key];
      const nextReviewsCount = (existingWriting?.reviewsCount ?? 0) + 1;
      const nowIso = new Date().toISOString();

      const nextEntry: WritingProgressEntry = {
        character,
        charType,
        mastery: ratedMastery,
        reviewsCount: nextReviewsCount,
        updatedAt: nowIso,
      };

      latestLocalStateRef.current = {
        ...latestLocalStateRef.current,
        writingProgress: {
          ...latestLocalStateRef.current.writingProgress,
          [key]: nextEntry,
        },
      };

      setWritingProgress(prev => ({
        ...prev,
        [key]: nextEntry,
      }));

      if (user) {
        void upsertWritingProgress(user.id, character, charType, ratedMastery, nextReviewsCount);
      }
    },
    [user]
  );

  // Character study progress handler (e.g. Kana quiz) — saves locally & syncs to `user_card_progress` ONLY if a real flashcard matches
  const handleRecordCharacterStudy = useCallback((character: string, newMastery: MasteryLevel) => {
    const matchingCard = latestLocalStateRef.current.cards.find(c => c.japanese === character);
    const existingStudy = latestLocalStateRef.current.characterStudyProgress[character];
    const prevCount = Math.max(
      existingStudy?.reviewsCount ?? 0,
      matchingCard?.reviewsCount ?? 0
    );
    const nextReviewsCount = prevCount + 1;
    const nowIso = new Date().toISOString();

    setCharacterStudyProgress(prev => ({
      ...prev,
      [character]: {
        mastery: newMastery,
        reviewsCount: nextReviewsCount,
        updatedAt: nowIso,
      },
    }));

    if (matchingCard) {
      setCards(prevCards =>
        prevCards.map(c =>
          c.id === matchingCard.id
            ? {
                ...c,
                mastery: newMastery,
                reviewsCount: nextReviewsCount,
                lastReviewed: nowIso,
              }
            : c
        )
      );

      if (user) {
        void upsertCardProgress(user.id, matchingCard.id, newMastery, nextReviewsCount);
      }
    }
  }, [user]);

  // Add Custom Card Handler (and optional new Custom Deck)
  const handleAddCard = useCallback((newCard: Flashcard, newDeckTitle?: string) => {
    if (newDeckTitle && !isPro) {
      setIsPricingOpen(true);
      return;
    }

    let createdDeck: Deck | null = null;

    if (newDeckTitle) {
      const baseDeck: Deck = {
        id: newCard.deckId,
        title: newDeckTitle,
        titleJp: newDeckTitle,
        titleUk: newDeckTitle,
        description: 'Custom deck created with new flashcard.',
        descriptionUk: 'Користувацька колода, створена разом із новою карткою.',
        level: newCard.jlpt,
        difficulty: jlptLevelToDifficulty(newCard.jlpt),
        iconName: 'BookOpen',
        colorScheme: 'indigo',
      };
      createdDeck = {
        ...baseDeck,
        topicId: resolveDeckTopicId(baseDeck),
      };
      setDecks(prev => [createdDeck!, ...prev]);
    }

    setCards(prev => [newCard, ...prev]);

    if (user) {
      const persistCustomItems = async () => {
        if (createdDeck) {
          await upsertCustomDeck(user.id, createdDeck);
        }
        await upsertCustomCard(user.id, newCard);
      };
      void persistCustomItems();
    }
  }, [user, isPro]);

  // Delete Card Handler
  const handleDeleteCard = useCallback((cardId: string) => {
    setCards(prev => prev.filter(c => c.id !== cardId));
    if (user) {
      void deleteCustomCard(user.id, cardId);
    }
  }, [user]);

  // Create Custom Deck Handler
  const handleCreateDeck = useCallback((newDeck: Deck) => {
    if (!isPro) {
      setIsPricingOpen(true);
      return;
    }
    setDecks(prev => [...prev, newDeck]);
    if (user) {
      void upsertCustomDeck(user.id, newDeck);
    }
  }, [user, isPro]);

  // Browse specific deck cards
  const handleBrowseDeckCards = useCallback((deckId: string) => {
    setDeckFilterForCards(deckId);
    setCurrentTab('cards');
  }, []);

  // Browse all cards
  const handleBrowseAllCards = useCallback(() => {
    setDeckFilterForCards('all');
    setCurrentTab('cards');
  }, []);

  // Update daily study goal (persisted to localStorage & synced to Supabase `profiles.daily_goal`)
  const handleUpdateDailyGoal = useCallback((newGoal: number) => {
    const clamped = Math.max(1, Math.min(200, Math.round(newGoal)));
    setUserStats(prev => ({
      ...prev,
      dailyGoal: clamped,
    }));
  }, []);

  // Toggle Learning Manual chapter read state (persisted locally in localStorage)
  const handleToggleManualChapter = useCallback((chapterId: number) => {
    setManualCompletedChapters((prev) => {
      const next = prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId].sort((a, b) => a - b);
      saveManualProgress(next);
      return next;
    });
  }, []);

  const userDisplayName =
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.user_metadata?.name as string | undefined) ||
    null;

  const effectiveStats = getEffectiveUserStats(userStats);

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-clip flex flex-col bg-[#F4F7F5] text-[#1F2924] transition-colors duration-200">
      {/* Top Navigation */}
      <Header
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setActiveStudyDeck(null);
          setWeakWritingQueue(null);
          setCurrentTab(tab);
        }}
        streakDays={effectiveStats.streakDays}
        lang={lang}
        onToggleLanguage={toggleLanguage}
        onOpenPricing={() => setIsPricingOpen(true)}
        showInstallAction={!isPwaInstalled}
        onInstallApp={() => void handleInstallAppClick()}
        isPro={isPro}
        user={user}
        authLoading={authLoading}
        onSignInWithGoogle={handleSignInWithGoogle}
        onSignOut={handleSignOut}
      />

      {/* Dismissible Auth Notice (only shown if sign-in/out encounters an issue or env vars are missing) */}
      {authNotice && (
        <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-4">
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#F5E6C4]/70 border border-[#E5CF9E] text-xs text-[#92620A]">
            <span>{authNotice}</span>
            <button
              onClick={() => setAuthNotice(null)}
              className="p-1 rounded-md hover:bg-[#F5E6C4] transition-colors shrink-0 cursor-pointer"
              aria-label="Dismiss notice"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-[100vw] overflow-x-hidden pb-16">
        {activeStudyDeck ? (
          <FlashcardStudyView
            deck={activeStudyDeck}
            allCards={cards}
            isPro={isPro}
            newCardsStudiedToday={dailyNewCardsStudied}
            dailyNewCardLimit={FREE_DAILY_NEW_CARDS_LIMIT}
            onOpenPricing={() => setIsPricingOpen(true)}
            onUpdateCardMastery={handleUpdateCardMastery}
            onExit={() => setActiveStudyDeck(null)}
            lang={lang}
          />
        ) : weakWritingQueue ? (
          <WeakWritingPracticeView
            initialQueue={weakWritingQueue}
            writingProgress={writingProgress}
            kanjiList={kanjiList}
            onRecordWritingPractice={handleRecordWritingPractice}
            onExit={() => setWeakWritingQueue(null)}
            lang={lang}
          />
        ) : (
          <>
            {currentTab === 'dashboard' && (
              <Dashboard
                decks={decks}
                cards={cards}
                kanjiCount={kanjiList.length}
                manualReadCount={manualCompletedChapters.length}
                manualTotalCount={MANUAL_TOTAL_CHAPTERS}
                userStats={userStats}
                writingProgress={writingProgress}
                userName={userDisplayName}
                isPro={isPro}
                isSignedIn={Boolean(user)}
                authLoading={authLoading}
                onSignInWithGoogle={handleSignInWithGoogle}
                onOpenPricing={() => setIsPricingOpen(true)}
                onStartStudy={(deck) => {
                  if (!isPro && !STANDARD_DECK_IDS.has(deck.id)) {
                    setIsPricingOpen(true);
                    return;
                  }
                  setActiveStudyDeck(deck);
                }}
                onStartSrsReview={() => setActiveStudyDeck(createSrsDailyDeck())}
                onStartDifficultStudy={() => setActiveStudyDeck(createDifficultWordsDeck())}
                onPracticeWeakWriting={(weakEntries) => {
                  if (weakEntries.length > 0) {
                    setWeakWritingQueue(weakEntries);
                  }
                }}
                onOpenCardCreator={() => setIsCardCreatorOpen(true)}
                onGoToDecks={() => setCurrentTab('decks')}
                onGoToTopics={() => setCurrentTab('topics')}
                onGoToKana={() => setCurrentTab('kana')}
                onGoToManual={() => setCurrentTab('manual')}
                onGoToKanji={() => setCurrentTab('kanji')}
                onBrowseDeckCards={handleBrowseDeckCards}
                onBrowseAllCards={handleBrowseAllCards}
                onUpdateDailyGoal={handleUpdateDailyGoal}
                lang={lang}
              />
            )}

            {currentTab === 'topics' && (
              <TopicsView
                decks={decks}
                cards={cards}
                isPro={isPro}
                onOpenPricing={() => setIsPricingOpen(true)}
                onStartStudy={(deck) => {
                  if (!isPro && !STANDARD_DECK_IDS.has(deck.id)) {
                    setIsPricingOpen(true);
                    return;
                  }
                  setActiveStudyDeck(deck);
                }}
                onBrowseDeckCards={handleBrowseDeckCards}
                onGoToDecks={() => setCurrentTab('decks')}
                lang={lang}
              />
            )}

            {currentTab === 'manual' && (
              <LearningManual
                lang={lang}
                isPro={isPro}
                onOpenPricing={() => setIsPricingOpen(true)}
                completedChapters={manualCompletedChapters}
                onToggleChapterComplete={handleToggleManualChapter}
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
                cards={cards}
                writingProgress={writingProgress}
                characterStudyProgress={characterStudyProgress}
                onRecordWritingPractice={handleRecordWritingPractice}
                onRecordCharacterStudy={handleRecordCharacterStudy}
                lang={lang}
              />
            )}

            {currentTab === 'decks' && (
              <DecksView
                decks={decks}
                cards={cards}
                isPro={isPro}
                onOpenPricing={() => setIsPricingOpen(true)}
                onStartStudy={(deck) => {
                  if (!isPro && !STANDARD_DECK_IDS.has(deck.id)) {
                    setIsPricingOpen(true);
                    return;
                  }
                  setActiveStudyDeck(deck);
                }}
                onStartDifficultStudy={() => setActiveStudyDeck(createDifficultWordsDeck())}
                onBrowseDeckCards={handleBrowseDeckCards}
                onBrowseAllCards={handleBrowseAllCards}
                onGoToTopics={() => setCurrentTab('topics')}
                onBackToStudy={() => setCurrentTab('dashboard')}
                onCreateDeck={handleCreateDeck}
                onOpenCardCreator={() => setIsCardCreatorOpen(true)}
                lang={lang}
              />
            )}

            {currentTab === 'kanji' && (
              <KanjiLibrary 
                kanjiList={kanjiList} 
                cards={cards}
                writingProgress={writingProgress}
                characterStudyProgress={characterStudyProgress}
                onRecordWritingPractice={handleRecordWritingPractice}
                lang={lang}
              />
            )}

            {currentTab === 'cards' && (
              <AllCardsBrowser
                key={deckFilterForCards}
                decks={decks}
                cards={cards}
                initialDeckFilter={deckFilterForCards}
                onUpdateCardMastery={handleUpdateCardMastery}
                onDeleteCard={handleDeleteCard}
                onOpenCardCreator={() => setIsCardCreatorOpen(true)}
                onBackToStudy={() => setCurrentTab('dashboard')}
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
        isPro={isPro}
        onOpenPricing={() => setIsPricingOpen(true)}
        onClose={() => setIsCardCreatorOpen(false)}
        onAddCard={handleAddCard}
        lang={lang}
      />

      {/* Public Pricing Modal */}
      <PricingModal
        isOpen={isPricingOpen}
        onClose={() => setIsPricingOpen(false)}
        onOpenLegal={(doc) => setActiveLegalDoc(doc)}
        user={user}
        isPro={isPro}
        onSignInWithGoogle={handleSignInWithGoogle}
        onShowToast={showToast}
        lang={lang}
      />

      {/* Legal Documents Modal (Terms / Privacy / Refund) */}
      <LegalModal
        docType={activeLegalDoc}
        onClose={() => setActiveLegalDoc(null)}
        onSwitchDoc={(doc) => setActiveLegalDoc(doc)}
      />

      {/* Floating Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-[60] max-w-sm flex items-center gap-2.5 px-4 py-3 rounded-2xl border shadow-lg text-sm font-medium animate-fade-up-fast ${
            toast.type === 'success'
              ? 'bg-white border-[#C5DFD0] text-[#1F2924]'
              : 'bg-[#FDF2F0] border-[#F2C9C4] text-[#B5372B]'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#2D7A4E] shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-[#D94B3D] shrink-0" />
          )}
          <span className="leading-snug">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="p-1 rounded-lg text-[#5C6B63] hover:text-[#1F2924] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Subtle PWA Install Instructions Modal (iOS Safari 2-step guide or browser fallback) */}
      {isInstallHintOpen && !isPwaInstalled && (
        <div
          className="fixed inset-0 z-50 bg-[#1F2924]/35 backdrop-blur-xs flex items-end sm:items-center justify-center p-4 animate-fade-up-fast"
          onClick={() => setIsInstallHintOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-hint-title"
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white border border-[#E2E8E4] shadow-xl p-5 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#2D7A4E] text-white flex items-center justify-center font-bold text-base font-jp shrink-0 shadow-xs">
                  木
                </div>
                <div>
                  <h3
                    id="pwa-install-hint-title"
                    className="text-sm font-semibold text-[#1F2924]"
                  >
                    {t('pwaInstallModalTitle')}
                  </h3>
                  <p className="text-xs text-[#5C6B63]">
                    {t('pwaInstallModalSubtitle')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsInstallHintOpen(false)}
                aria-label={t('pricingClose')}
                className="p-1.5 rounded-lg text-[#5C6B63] hover:text-[#1F2924] hover:bg-[#F4F7F5] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-xs text-[#1F2924]">
                <li className="flex items-center gap-3 p-3 rounded-xl bg-[#F4F7F5] border border-[#E2E8E4]">
                  <span className="w-7 h-7 rounded-lg bg-white border border-[#E2E8E4] text-[#2D7A4E] flex items-center justify-center shrink-0">
                    <Share className="w-3.5 h-3.5" />
                  </span>
                  <span className="leading-snug">{t('pwaInstallIosStep1')}</span>
                </li>
                <li className="flex items-center gap-3 p-3 rounded-xl bg-[#F4F7F5] border border-[#E2E8E4]">
                  <span className="w-7 h-7 rounded-lg bg-white border border-[#E2E8E4] text-[#2D7A4E] flex items-center justify-center shrink-0">
                    <PlusSquare className="w-3.5 h-3.5" />
                  </span>
                  <span className="leading-snug">{t('pwaInstallIosStep2')}</span>
                </li>
              </ol>
            ) : (
              <p className="text-xs text-[#5C6B63] leading-relaxed p-3 rounded-xl bg-[#F4F7F5] border border-[#E2E8E4]">
                {t('pwaInstallFallbackHint')}
              </p>
            )}

            <button
              type="button"
              onClick={() => setIsInstallHintOpen(false)}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#2D7A4E] hover:bg-[#23613D] text-white text-xs font-medium active:scale-[0.98] transition-all cursor-pointer"
            >
              {t('pwaInstallGotIt')}
            </button>
          </div>
        </div>
      )}

      {/* Minimalist Kyoto Matcha Footer */}
      <footer className="relative z-10 w-full border-t border-gray-200/70 bg-white/70 py-6 text-sm text-gray-500">
        <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 flex flex-col gap-3.5">
          <nav
            aria-label={lang === 'uk' ? 'Тарифи та юридична інформація' : 'Legal and pricing'}
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[#5C6B63]"
          >
            <button
              type="button"
              onClick={() => setIsPricingOpen(true)}
              className="hover:text-[#2D7A4E] transition-colors duration-150 cursor-pointer"
            >
              {t('footerPricing')}
            </button>
            <button
              type="button"
              onClick={() => setActiveLegalDoc('terms')}
              className="hover:text-[#2D7A4E] transition-colors duration-150 cursor-pointer"
            >
              {t('footerTerms')}
            </button>
            <button
              type="button"
              onClick={() => setActiveLegalDoc('privacy')}
              className="hover:text-[#2D7A4E] transition-colors duration-150 cursor-pointer"
            >
              {t('footerPrivacy')}
            </button>
            <button
              type="button"
              onClick={() => setActiveLegalDoc('refund')}
              className="hover:text-[#2D7A4E] transition-colors duration-150 cursor-pointer"
            >
              {t('footerRefund')}
            </button>
            <a
              href={SUPPORT_FEEDBACK_URL}
              target={isExternalSupportLink ? '_blank' : undefined}
              rel={isExternalSupportLink ? 'noopener noreferrer' : undefined}
              className="hover:text-[#2D7A4E] transition-colors duration-150"
            >
              {t('supportFeedbackLabel')}
            </a>
            {!isPwaInstalled && (
              <button
                type="button"
                onClick={() => void handleInstallAppClick()}
                className="inline-flex items-center gap-1.5 text-[#2D7A4E] hover:text-[#23613D] font-medium transition-colors duration-150 cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5 shrink-0" />
                <span>{t('pwaInstallLabel')}</span>
              </button>
            )}
          </nav>

          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-between gap-x-6 gap-y-1.5 pt-3 border-t border-[#E2E8E4]/70 text-xs text-[#5C6B63]">
            <span className="shrink-0">© 2026 Komorebi</span>
            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-1.5 min-w-0 max-w-full text-center sm:text-right">
              <span>{t('footerSupportPrefix')}</span>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="hover:text-[#2D7A4E] underline-offset-2 hover:underline transition-colors duration-150 break-all sm:break-normal"
              >
                {SUPPORT_EMAIL}
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
