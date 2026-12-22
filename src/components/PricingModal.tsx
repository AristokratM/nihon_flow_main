import React, { useEffect, useState } from 'react';
import { Check, Mail, Sparkles, X } from 'lucide-react';
import { AppLanguage } from '../types';
import { useTranslation } from '../utils/i18n';
import type { LegalDocType } from './LegalModal';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLegal?: (doc: LegalDocType) => void;
  lang: AppLanguage;
}

type PlanId = 'free' | 'monthly' | 'yearly' | 'lifetime';

const SUPPORT_EMAIL = 'olrpgaristokrat@gmail.com';

export const PricingModal: React.FC<PricingModalProps> = ({
  isOpen,
  onClose,
  onOpenLegal,
  lang,
}) => {
  const { t } = useTranslation(lang);
  const [selectedPaidPlan, setSelectedPaidPlan] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setSelectedPaidPlan(null);
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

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

  const handlePlanClick = (planId: PlanId, planName: string) => {
    if (planId === 'free') {
      onClose();
      return;
    }
    setSelectedPaidPlan(planName);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1F2924]/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-up-fast"
      onClick={onClose}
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
            aria-label={t('pricingClose')}
            className="p-2 rounded-xl text-[#5C6B63] hover:text-[#1F2924] hover:bg-white border border-transparent hover:border-[#E2E8E4] active:scale-[0.98] transition-all duration-150 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Calm Launching-Soon Payment Notice (shown when a paid tier is clicked) */}
        {selectedPaidPlan && (
          <div
            role="status"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-[#E8F3EC] border border-[#C5DFD0] text-sm text-[#1F2924] animate-fade-up-fast"
          >
            <div className="flex items-start sm:items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#2D7A4E] shrink-0 mt-0.5 sm:mt-0" />
              <p className="leading-snug">
                <span className="font-semibold text-[#2D7A4E]">{selectedPaidPlan}: </span>
                <span>{t('pricingComingSoonBody')} </span>
                <a
                  href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`Komorebi ${selectedPaidPlan}`)}`}
                  className="font-semibold text-[#2D7A4E] underline underline-offset-2 hover:text-[#23613D]"
                >
                  {SUPPORT_EMAIL}
                </a>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPaidPlan(null)}
              aria-label={t('pricingClose')}
              className="self-end sm:self-center p-1 rounded-lg text-[#5C6B63] hover:text-[#1F2924] hover:bg-white/70 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 4-Card Responsive Pricing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {plans.map((plan) => (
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
                onClick={() => handlePlanClick(plan.id, plan.name)}
                className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                  plan.id === 'free'
                    ? 'bg-[#F4F7F5] text-[#5C6B63] hover:text-[#1F2924] border border-[#E2E8E4]'
                    : plan.highlighted
                      ? 'bg-[#2D7A4E] hover:bg-[#23613D] text-white shadow-xs'
                      : 'bg-white hover:bg-[#E8F3EC]/70 text-[#2D7A4E] border border-[#2D7A4E]/45 hover:border-[#2D7A4E]'
                }`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>

        {/* Bottom Guarantee & Legal Links */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-[#E2E8E4] text-xs text-[#5C6B63]">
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
      </div>
    </div>
  );
};
