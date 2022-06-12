/**
 * Key for the auth cookie.
 */
export const CFP_COOKIE_KEY = 'CFP-Auth-Key';

/**
 * Max age of the auth cookie in seconds.
 * Default: 1 week.
 */
export const CFP_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

/**
 * Paths that don't require authentication.
 * The /cfp_login path must be included.
 */
export const CFP_ALLOWED_PATHS = [
  '/', 
  '/common',
  '/demo', 
  '/main-website-assets', 
  '/polite-pop-v1.4.17', 
  '/v1.0.0-beta', 
  '/v1.2.4-beta',
  '/secret',
  '/cfp_login'
];
