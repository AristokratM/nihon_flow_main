import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export type LegalDocType = 'terms' | 'privacy' | 'refund';

interface LegalModalProps {
  docType: LegalDocType | null;
  onClose: () => void;
  onSwitchDoc?: (doc: LegalDocType) => void;
}

const SUPPORT_EMAIL = 'olrpgaristokrat@gmail.com';

const LEGAL_TABS: { id: LegalDocType; label: string }[] = [
  { id: 'terms', label: 'Terms of Service' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'refund', label: 'Refund Policy' },
];

export const LegalModal: React.FC<LegalModalProps> = ({
  docType,
  onClose,
  onSwitchDoc,
}) => {
  useEffect(() => {
    if (!docType) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [docType, onClose]);

  if (!docType) return null;

  const title =
    docType === 'terms'
      ? 'Terms of Service'
      : docType === 'privacy'
        ? 'Privacy Policy'
        : 'Refund Policy';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1F2924]/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-up-fast"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl bg-white border border-[#E2E8E4] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-[#E2E8E4] bg-[#F4F7F5]/60 space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#2D7A4E]">Komorebi Legal</p>
              <h2
                id="legal-modal-title"
                className="text-xl font-semibold tracking-tight text-[#1F2924] mt-0.5"
              >
                {title}
              </h2>
              <p className="text-xs text-[#5C6B63] mt-0.5">
                Last updated: December 2026
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close legal document"
              className="p-1.5 rounded-xl text-[#5C6B63] hover:text-[#1F2924] hover:bg-white border border-transparent hover:border-[#E2E8E4] active:scale-[0.98] transition-all cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {onSwitchDoc && (
            <div className="flex flex-wrap items-center gap-1.5">
              {LEGAL_TABS.map((tab) => {
                const isActive = tab.id === docType;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onSwitchDoc(tab.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-[#2D7A4E] text-white'
                        : 'bg-white text-[#5C6B63] hover:text-[#1F2924] border border-[#E2E8E4]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Scrollable Legal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm text-[#1F2924] leading-relaxed">
          {docType === 'terms' && (
            <>
              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#1F2924]">
                  1. Digital Educational Services
                </h3>
                <p className="text-[#5C6B63]">
                  Komorebi provides self-paced digital Japanese language learning tools,
                  including interactive Kana and Kanji writing practice, spaced repetition (SRS)
                  flashcards, audio pronunciation, and an interactive grammar manual. By accessing
                  or using Komorebi, you agree to these Terms of Service.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#1F2924]">
                  2. Accounts &amp; Acceptable Use
                </h3>
                <p className="text-[#5C6B63]">
                  You may study as a guest with local browser storage or sign in with Google via
                  Supabase Authentication to sync your learning progress across devices. You are
                  responsible for maintaining the security of your account and agree to use the
                  service solely for personal, non-commercial educational purposes. Automated
                  scraping, reselling access, or disrupting the platform is prohibited.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#1F2924]">
                  3. Plans, Billing &amp; Subscriptions
                </h3>
                <p className="text-[#5C6B63]">
                  Komorebi offers a Free tier as well as optional paid upgrades (Pro Monthly, Pro
                  Yearly, and Early Bird Lifetime). Paid orders and applicable taxes are processed
                  securely by our authorized Merchant of Record. Recurring subscriptions may be
                  canceled at any time prior to the next billing date.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#1F2924]">
                  4. Lifetime Access
                </h3>
                <p className="text-[#5C6B63]">
                  &ldquo;Lifetime&rdquo; access refers to the operational lifetime of the Komorebi
                  platform, not the lifetime of the purchaser. We reserve the right to modify,
                  suspend, or discontinue the service at any time with at least 30 days&rsquo; prior
                  notice via email or the website.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#1F2924]">
                  5. Intellectual Property &amp; Liability
                </h3>
                <p className="text-[#5C6B63]">
                  All curriculum content, design, and software provided by Komorebi remain our
                  intellectual property, while custom flashcards and decks you create remain yours.
                  Komorebi is provided on an &ldquo;as is&rdquo; basis for educational purposes; to
                  the maximum extent permitted by law, we are not liable for indirect or
                  consequential damages arising from use of the service.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#1F2924]">
                  6. Contact
                </h3>
                <p className="text-[#5C6B63]">
                  For questions regarding these Terms of Service, please contact us at{' '}
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="font-medium text-[#2D7A4E] underline underline-offset-2 hover:text-[#23613D]"
                  >
                    {SUPPORT_EMAIL}
                  </a>
                  .
                </p>
              </section>
            </>
          )}

          {docType === 'privacy' && (
            <>
              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#1F2924]">
                  1. Information We Collect
                </h3>
                <p className="text-[#5C6B63]">
                  When you sign in to Komorebi via Supabase Auth (Google Sign-In), we collect your
                  email address and basic profile display details (name and avatar URL) solely to
                  identify your account. We also store your study progress, including flashcard SRS
                  history, writing practice scores, custom decks/cards, and daily study preferences.
                  If you use Komorebi without signing in, your progress is stored locally in your
                  browser&rsquo;s localStorage.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#1F2924]">
                  2. How We Use Your Data
                </h3>
                <p className="text-[#5C6B63]">
                  Your data is used exclusively to deliver the Komorebi learning experience, sync
                  progress across devices, maintain streaks and spaced-repetition intervals, and
                  provide customer support. We never sell, rent, or trade your personal information
                  to third parties.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#1F2924]">
                  3. Payment Processing
                </h3>
                <p className="text-[#5C6B63]">
                  All paid transactions are handled securely by our third-party Merchant of Record
                  (such as Creem.io), which manages payment verification, invoicing, and global tax
                  compliance. Komorebi does not collect or store raw credit card numbers or banking
                  credentials on our servers.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#1F2924]">
                  4. Your Rights &amp; Account Deletion
                </h3>
                <p className="text-[#5C6B63]">
                  You have the right to request access to, correction of, or permanent deletion of
                  your account and all associated learning data at any time. To request account
                  deletion or ask privacy questions, email us at{' '}
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="font-medium text-[#2D7A4E] underline underline-offset-2 hover:text-[#23613D]"
                  >
                    {SUPPORT_EMAIL}
                  </a>
                  .
                </p>
              </section>
            </>
          )}

          {docType === 'refund' && (
            <>
              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#1F2924]">
                  1. 14-Day Money-Back Guarantee
                </h3>
                <p className="text-[#5C6B63]">
                  We want you to feel confident learning with Komorebi. Every first-time paid
                  purchase or subscription (Pro Monthly, Pro Yearly, or Early Bird Lifetime) is
                  covered by a full 14-day money-back guarantee from the date of purchase — no
                  complicated forms required.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#1F2924]">
                  2. How to Request a Refund
                </h3>
                <p className="text-[#5C6B63]">
                  To request a refund within 14 days of your initial purchase, simply send an email
                  to{' '}
                  <a
                    href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Komorebi Refund Request')}`}
                    className="font-medium text-[#2D7A4E] underline underline-offset-2 hover:text-[#23613D]"
                  >
                    {SUPPORT_EMAIL}
                  </a>{' '}
                  including the email address linked to your Komorebi account (and your order or
                  receipt ID, if available).
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#1F2924]">
                  3. Refund Processing &amp; Cancellations
                </h3>
                <p className="text-[#5C6B63]">
                  Once confirmed, refunds are processed promptly back to your original payment
                  method through our Merchant of Record. Depending on your payment provider or bank,
                  funds typically appear within 5–10 business days. You may also cancel any
                  recurring subscription at any time to stop future renewals.
                </p>
              </section>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#E2E8E4] bg-[#F4F7F5]/60 flex items-center justify-between gap-4">
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="text-xs text-[#5C6B63] hover:text-[#2D7A4E] transition-colors"
          >
            Support: {SUPPORT_EMAIL}
          </a>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-[#2D7A4E] hover:bg-[#23613D] text-white text-xs font-medium active:scale-[0.98] transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
