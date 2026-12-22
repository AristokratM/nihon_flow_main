/**
 * Centralized Support & Feedback configuration for Komorebi.
 * To route support clicks to Telegram instead of email, set SUPPORT_TELEGRAM_URL
 * (e.g. 'https://t.me/komorebi_support').
 */
export const SUPPORT_EMAIL = 'olrpgaristokrat@gmail.com';
export const SUPPORT_TELEGRAM_URL = '';

export const SUPPORT_FEEDBACK_URL: string =
  SUPPORT_TELEGRAM_URL.trim() ||
  `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Komorebi Support & Feedback')}`;

export const isExternalSupportLink = /^https?:\/\//i.test(SUPPORT_FEEDBACK_URL);
