import type { Generation, Result } from './types.ts';

/**
 * Deterministic fitment gate. A product is listable only if the supplier text names a
 * platform model explicitly AND the generation can be pinned (years, chassis code, or a
 * generation-specific model name). Sentences with negations are dropped first so
 * "not for 2022+" never counts as fitting 2022+.
 *
 * Platform: Subaru BRZ / Toyota 86 twins.
 *   ZC6 (1st gen): BRZ 2012-2020, Scion FR-S 2013-2016, Toyota 86 / GT86 (ZN6).
 *   ZD8 (2nd gen): BRZ 2022+, Toyota GR86 (ZN8).
 * Model year 2021 is ambiguous (JDM ZC6 vs. early ZD8/ZN8) and is ignored.
 */

export interface Fitment {
  models: string[];
  generations: Generation[];
  evidence: string[];
}

const NEGATION = /\b(not|no|doesn'?t|does not|won'?t|will not|incompatible|except|excluding|exclude)\b/i;

const MODELS: { name: string; re: RegExp; implies?: Generation }[] = [
  { name: 'BRZ', re: /\bBRZ\b/i },
  { name: 'GR86', re: /\bGR[\s-]?86\b/i, implies: 'ZD8' },
  { name: 'FR-S', re: /\bFR[\s-]?S\b/i, implies: 'ZC6' },
  { name: 'GT86', re: /\bGT[\s-]?86\b/i, implies: 'ZC6' },
  { name: '86', re: /\bToyota\s+86\b/i },
];

const CHASSIS: { re: RegExp; gen: Generation }[] = [
  { re: /\bZ[CN]6\b/i, gen: 'ZC6' },
  { re: /\bZ[DN]8\b/i, gen: 'ZD8' },
];

const ORDINAL: { re: RegExp; gen: Generation }[] = [
  { re: /\b(1st|first)[\s-]gen(eration)?\b/i, gen: 'ZC6' },
  { re: /\b(2nd|second)[\s-]gen(eration)?\b/i, gen: 'ZD8' },
];

function yearGen(y: number): Generation | null {
  if (y >= 2012 && y <= 2020) return 'ZC6';
  if (y >= 2022 && y <= 2035) return 'ZD8';
  return null;
}

function gensFromYears(s: string): Set<Generation> {
  const out = new Set<Generation>();
  // Ranges: 2013-2020, 2017 to 2020, 2022-present, 2022+
  const range = /\b(20\d{2})\s*(?:-|–|—|~|to)\s*(20\d{2}|present|now|up|on)\b|\b(20\d{2})\s*\+/gi;
  let rest = s;
  for (const m of s.matchAll(range)) {
    const from = Number(m[1] ?? m[3]);
    const toRaw = m[2];
    const to = toRaw && /^\d+$/.test(toRaw) ? Number(toRaw) : 2035;
    if (to < from) continue;
    for (let y = from; y <= Math.min(to, 2035); y++) {
      const g = yearGen(y);
      if (g) out.add(g);
    }
    rest = rest.replace(m[0], ' ');
  }
  for (const m of rest.matchAll(/\b(20\d{2})\b/g)) {
    const g = yearGen(Number(m[1]));
    if (g) out.add(g);
  }
  return out;
}

export function parseFitment(...texts: string[]): Result<{ fitment: Fitment }> {
  const sentences = texts
    .join('\n')
    .split(/[.;\n!?]+/)
    .map((s) => s.trim())
    .filter((s) => s && !NEGATION.test(s));

  const models = new Set<string>();
  const gens = new Set<Generation>();
  const evidence: string[] = [];

  for (const s of sentences) {
    const hit = MODELS.filter((m) => m.re.test(s));
    if (hit.length === 0) continue; // years/codes only count next to a model name
    let used = false;
    for (const m of hit) {
      models.add(m.name);
      if (m.implies) gens.add(m.implies);
    }
    for (const c of CHASSIS) if (c.re.test(s)) (gens.add(c.gen), (used = true));
    for (const o of ORDINAL) if (o.re.test(s)) (gens.add(o.gen), (used = true));
    for (const g of gensFromYears(s)) (gens.add(g), (used = true));
    if (used || hit.some((m) => m.implies)) evidence.push(s.slice(0, 160));
  }

  if (models.size === 0) return { ok: false, reason: 'no platform model named (BRZ/GR86/FR-S/GT86)' };
  if (gens.size === 0) return { ok: false, reason: 'model named but generation unclear (no years or chassis code)' };

  const generations = (['ZC6', 'ZD8'] as const).filter((g) => gens.has(g));
  return { ok: true, fitment: { models: [...models].sort(), generations, evidence } };
}
