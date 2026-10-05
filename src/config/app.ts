/** Version of the Terms/Privacy texts the user accepts at sign-up. Bump when the texts change. */
export const TERMS_VERSION = '2026-10';

/** Public support address (also the SMTP sender for auth e-mails). */
export const SUPPORT_EMAIL = 'ecotaximobile@gmail.com';

/** Length of e-mailed sign-in codes. Must match Supabase Auth > Email OTP length (hosted default: 8). */
export const OTP_LENGTH = 8;

/** Rides must depart at least this far in the future. */
export const MIN_LEAD_MINUTES = 10;
