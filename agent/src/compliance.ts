import type { Result } from './types.ts';

/**
 * Counterfeit / trademark gate. Naming the car a part fits ("for Subaru BRZ") is fine;
 * selling goods that carry someone else's logo, or that claim a brand we cannot verify,
 * is how dropship stores lose their payment processor. With full autonomy there is no
 * human to catch it, so these listings are skipped outright.
 */

const LOGO_WORDS = /\b(logo|emblem|badge|decal of|oem|genuine|original|authentic|replica|1:1|same as)\b/i;

export function checkCompliance(text: string, blockedBrands: string[]): Result<object> {
  const logo = text.match(LOGO_WORDS);
  if (logo) return { ok: false, reason: `trademark risk: "${logo[0]}"` };
  for (const brand of blockedBrands) {
    const re = new RegExp(`\\b${brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (re.test(text)) return { ok: false, reason: `trademark risk: brand "${brand}"` };
  }
  return { ok: true };
}
