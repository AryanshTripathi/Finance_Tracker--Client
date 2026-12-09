/** Shown on the Privacy Policy and Terms of Service. Update both pages' text when this changes. */
export const LEGAL_EFFECTIVE_DATE = '9 December 2026';

/** Public contact for privacy and account requests. Set VITE_CONTACT_EMAIL at build time. */
export const CONTACT_EMAIL = ((import.meta.env.VITE_CONTACT_EMAIL as string | undefined) ?? '').trim();
