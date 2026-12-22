import React, { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { Check, Loader2, LogIn, Sparkles, X } from 'lucide-react';
import { AppLanguage } from '../types';
import { useTranslation } from '../utils/i18n';
import { supabase } from '../lib/supabase';
import { SUPPORT_FEEDBACK_URL, isExternalSupportLink } from '../config/support';
import type { LegalDocType } from './LegalModal';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLegal?: (doc: LegalDocType) => void;
  user: User | null;
  isPro: boolean;
  onSignInWithGoogle: () => void;
  onShowToast: (message: string, type: 'success' | 'error') => void;
  lang: AppLanguage;
}

type PlanId = 'free' | 'monthly' | 'yearly' | 'lifetime';

const CHECKOUT_PRODUCT_IDS: Record<Exclude<PlanId, 'free'>, string> = {
  monthly: 'prod_35GrhfIzdGKFfTGf1FP0kX',
  yearly: 'prod_4zRPdfbqwEwTjAkTlAjE9F',
  lifetime: 'prod_4dq9DatwXbUbPK8Ql6RlRf',
};

const ALLOWED_PRODUCT_IDS = new Set<string>(Object.values(CHECKOUT_PRODUCT_IDS));

function getSafeCheckoutUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export const PricingModal: React.FC<PricingModalProps> = ({
  isOpen,
  onClose,
  onOpenLegal,
  user,
  isPro,
  onSignInWithGoogle,
  onShowToast,
  lang,
}) => {
  const { t } = useTranslation(lang);
  const [signInPromptPlan, setSignInPromptPlan] = useState<string | null>(null);
  const [loadingPlanId, setLoadingPlanId] = useState<PlanId | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setSignInPromptPlan(null);
      setLoadingPlanId(null);
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !loadingPlanId) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, loadingPlanId]);

  useEffect(() => {
    if (user) {
      setSignInPromptPlan(null);
    }
  }, [user]);

  if (!isOpen) return null;

  const plans: {
    id: PlanId;
    name: string;
    price: string;
    period: string;
    description: string;
    badge?: string;
    badgeTone?: 'matcha' | 'amber';
    highlighted?: boolean;
    features: string[];
    cta: string;
  }[] = [
    {
      id: 'free',
      name: 'Free',
      price: '$0',
      period: t('pricingFreeForever'),
      description: t('pricingPlanFreeDesc'),
      features: [
        t('pricingFreeF1'),
        t('pricingFreeF2'),
        t('pricingFreeF3'),
        t('pricingFreeF4'),
      ],
      cta: t('pricingBtnCurrent'),
    },
    {
      id: 'monthly',
      name: 'Pro Monthly',
      price: '$5.99',
      period: t('pricingPerMonth'),
      description: t('pricingPlanMonthlyDesc'),
      features: [
        t('pricingMonthlyF1'),
        t('pricingMonthlyF2'),
        t('pricingMonthlyF3'),
        t('pricingMonthlyF4'),
        t('pricingMonthlyF5'),
      ],
      cta: t('pricingBtnGetPro'),
    },
    {
      id: 'yearly',
      name: 'Pro Yearly',
      price: '$39',
      period: t('pricingPerYear'),
      description: t('pricingPlanYearlyDesc'),
      badge: t('pricingBadgePopular'),
      badgeTone: 'matcha',
      highlighted: true,
      features: [
        t('pricingYearlyF1'),
        t('pricingYearlyF2'),
        t('pricingYearlyF3'),
        t('pricingYearlyF4'),
      ],
      cta: t('pricingBtnGetPro'),
    },
    {
      id: 'lifetime',
      name: 'Early Bird Lifetime',
      price: '$49',
      period: t('pricingOneTime'),
      description: t('pricingPlanLifetimeDesc'),
      badge: t('pricingBadgeEarlyBird'),
      badgeTone: 'amber',
      features: [
        t('pricingLifetimeF1'),
        t('pricingLifetimeF2'),
        t('pricingLifetimeF3'),
        t('pricingLifetimeF4'),
      ],
      cta: t('pricingBtnLifetime'),
    },
  ];

  const handlePlanClick = async (planId: PlanId, planName: string) => {
    if (planId === 'free') {
      onClose();
      return;
    }

    if (isPro || loadingPlanId) {
      return;
    }

    if (!user) {
      setSignInPromptPlan(planName);
      return;
    }

    const selectedProductId = CHECKOUT_PRODUCT_IDS[planId];
    if (!supabase || !ALLOWED_PRODUCT_IDS.has(selectedProductId)) {
      onShowToast(t('pricingCheckoutError'), 'error');
      return;
    }

    setSignInPromptPlan(null);
    setLoadingPlanId(planId);

    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { productId: selectedProductId },
      });

      const safeUrl = getSafeCheckoutUrl((data as { url?: unknown } | null)?.url);
      if (error || !safeUrl) {
        onShowToast(t('pricingCheckoutError'), 'error');
        setLoadingPlanId(null);
        return;
      }

      window.location.href = safeUrl;
    } catch {
      onShowToast(t('pricingCheckoutError'), 'error');
      setLoadingPlanId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1F2924]/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-up-fast"
      onClick={() => {
        if (!loadingPlanId) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pricing-modal-title"
    >
      <div
        className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#F4F7F5] border border-[#E2E8E4] shadow-xl p-6 sm:p-8 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2D7A4E]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Komorebi · {t('navPricing')}</span>
              {isPro && (
                <span className="ml-1 inline-flex items-center px-2 py-0.5 rounded-lg bg-[#E8F3EC] text-[#2D7A4E] text-[11px] font-semibold">
                  {t('pricingBtnProActive')}
                </span>
              )}
            </div>
            <h2
              id="pricing-modal-title"
              className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1F2924]"
            >
              {t('pricingTitle')}
            </h2>
            <p className="text-sm text-[#5C6B63] max-w-2xl">
              {t('pricingSubtitle')}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={Boolean(loadingPlanId)}
            aria-label={t('pricingClose')}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center p-2 rounded-xl text-[#5C6B63] hover:text-[#1F2924] hover:bg-white border border-transparent hover:border-[#E2E8E4] active:scale-[0.98] disabled:opacity-40 transition-all duration-150 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sign-In Required Prompt when guest clicks a Pro plan */}
        {signInPromptPlan && !user && (
          <div
            role="status"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-[#F5E6C4]/70 border border-[#E8D4A4] text-sm text-[#1F2924] animate-fade-up-fast"
          >
            <div className="flex items-start sm:items-center gap-2.5">
              <LogIn className="w-4 h-4 text-[#92620A] shrink-0 mt-0.5 sm:mt-0" />
              <div className="leading-snug">
                <span className="font-semibold text-[#92620A]">
                  {t('pricingSignInRequiredTitle')} ({signInPromptPlan}):{' '}
                </span>
                <span className="text-[#5C6B63]">{t('pricingSignInRequiredBody')}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onSignInWithGoogle}
                className="min-h-[44px] sm:min-h-0 px-4 py-2 rounded-xl bg-[#2D7A4E] hover:bg-[#23613D] text-white text-xs font-medium active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
              >
                {t('btnSignInGoogle')}
              </button>
              <button
                type="button"
                onClick={() => setSignInPromptPlan(null)}
                aria-label={t('pricingClose')}
                className="p-1 rounded-lg text-[#5C6B63] hover:text-[#1F2924] hover:bg-white/70 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* 4-Card Responsive Pricing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {plans.map((plan) => {
            const isPaidPlan = plan.id !== 'free';
            const isThisLoading = loadingPlanId === plan.id;
            const isDisabled =
              Boolean(loadingPlanId) || (isPaidPlan && isPro);

            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl bg-white p-5 sm:p-6 flex flex-col justify-between gap-6 border transition-all duration-200 ${
                  plan.highlighted
                    ? 'border-[#2D7A4E] ring-1 ring-[#2D7A4E]/15 shadow-md'
                    : 'border-[#E2E8E4] shadow-sm hover:border-[#2D7A4E]/45'
                }`}
              >
                <div className="space-y-4">
                  {/* Plan Title & Optional Badge */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 min-h-[24px]">
                      <h3 className="text-base font-semibold text-[#1F2924] leading-snug">
                        {plan.name}
                      </h3>
                      {plan.badge && (
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                            plan.badgeTone === 'amber'
                              ? 'bg-[#F5E6C4] text-[#92620A]'
                              : 'bg-[#E8F3EC] text-[#2D7A4E]'
                          }`}
                        >
                          {plan.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#5C6B63] leading-relaxed">
                      {plan.description}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="flex items-baseline gap-1.5 pt-1 pb-2 border-b border-[#E2E8E4]">
                    <span className="text-3xl font-semibold tracking-tight text-[#1F2924] tabular-nums">
                      {plan.price}
                    </span>
                    <span className="text-xs font-medium text-[#5C6B63]">
                      {plan.period}
                    </span>
                  </div>

                  {/* Feature List */}
                  <ul className="space-y-2.5">
                    {plan.features.map((feature, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-[#1F2924] leading-relaxed"
                      >
                        <Check className="w-3.5 h-3.5 text-[#2D7A4E] shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* CTA Button */}
                <button
                  type="button"
                  disabled={isDisabled}
                  onClick={() => void handlePlanClick(plan.id, plan.name)}
                  className={`w-full min-h-[44px] py-2.5 px-4 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer ${
                    plan.id === 'free'
                      ? 'bg-[#F4F7F5] text-[#5C6B63] hover:text-[#1F2924] border border-[#E2E8E4]'
                      : isPro
                        ? 'bg-[#E8F3EC] text-[#2D7A4E] border border-[#C5DFD0]'
                        : plan.highlighted
                          ? 'bg-[#2D7A4E] hover:bg-[#23613D] text-white shadow-xs'
                          : 'bg-white hover:bg-[#E8F3EC]/70 text-[#2D7A4E] border border-[#2D7A4E]/45 hover:border-[#2D7A4E]'
                  }`}
                >
                  {isThisLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      <span>{t('pricingBtnRedirecting')}</span>
                    </>
                  ) : isPaidPlan && isPro ? (
                    <>
                      <Check className="w-4 h-4 shrink-0" />
                      <span>{t('pricingBtnProActive')}</span>
                    </>
                  ) : (
                    <span>{plan.cta}</span>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Bottom Guarantee, Support Trust Note & Legal Links */}
        <div className="space-y-2.5 pt-2 border-t border-[#E2E8E4] text-xs text-[#5C6B63]">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <p>{t('pricingFooterNote')}</p>
            {onOpenLegal && (
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLegal('terms');
                  }}
                  className="hover:text-[#2D7A4E] transition-colors cursor-pointer"
                >
                  Terms of Service
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLegal('privacy');
                  }}
                  className="hover:text-[#2D7A4E] transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLegal('refund');
                  }}
                  className="hover:text-[#2D7A4E] transition-colors cursor-pointer"
                >
                  Refund Policy
                </button>
              </div>
            )}
          </div>
          <p className="text-center sm:text-left text-[11px] text-[#5C6B63]">
            <span>{t('pricingQuestionsPrompt')} </span>
            <a
              href={SUPPORT_FEEDBACK_URL}
              target={isExternalSupportLink ? '_blank' : undefined}
              rel={isExternalSupportLink ? 'noopener noreferrer' : undefined}
              className="font-medium text-[#2D7A4E] hover:text-[#23613D] underline underline-offset-2 transition-colors"
            >
              {t('pricingContactSupport')}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};
