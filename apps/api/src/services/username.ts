import { isValidUsername } from '../validation/schemas';

/**
 * Username suggestion candidates for a taken name, in display order.
 * For "rishi" this yields Rishi1, rishi., rishi0, rishi_1, getrishi, …
 * (usernames are stored lowercase and compared case-insensitively, so
 * "Rishi1" and "rishi1" are the same name).
 */
export function usernameCandidates(rawBase: string): string[] {
  const base = rawBase.trim().toLowerCase().replace(/[^a-z0-9._]/g, '');
  if (!base) return [];
  const capitalized = base.charAt(0).toUpperCase() + base.slice(1);

  const candidates = [
    `${capitalized}1`,
    `${base}.`,
    `${base}0`,
    `${base}_1`,
    `get${base}`,
    `${base}1`,
    `${base}_official`,
    `${base}2`,
    `${base}.dev`,
    `${base}_dev`,
    `the${base}`,
    `${base}01`,
    `${base}_01`,
    `${base}99`,
  ];

  const seen = new Set<string>([base]);
  const unique: string[] = [];
  for (const candidate of candidates) {
    const key = candidate.toLowerCase();
    if (seen.has(key)) continue;
    if (!isValidUsername(candidate)) continue;
    seen.add(key);
    unique.push(candidate);
  }
  return unique;
}

/**
 * Suggestions verified available against the repository — a suggestion is
 * only returned if it is actually free right now.
 */
export async function availableUsernameSuggestions(
  base: string,
  isTaken: (username: string) => Promise<boolean>,
  limit = 5,
): Promise<string[]> {
  const suggestions: string[] = [];
  for (const candidate of usernameCandidates(base)) {
    if (suggestions.length >= limit) break;
    // Sequential on purpose: stop as soon as we have enough, and keep the
    // DB load tiny (at most a handful of indexed citext lookups).
    if (!(await isTaken(candidate))) suggestions.push(candidate);
  }
  return suggestions;
}
