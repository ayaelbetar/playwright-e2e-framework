/**
 * Public demo accounts published on the SauceDemo login page.
 * They are test data for a practice site, not real credentials.
 */
export const PASSWORD = 'secret_sauce';

export const users = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
  problem: 'problem_user',
  performanceGlitch: 'performance_glitch_user',
} as const;

export type UserKey = keyof typeof users;
