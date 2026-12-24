import { describe, expect, it } from 'vitest';
import { availableUsernameSuggestions, usernameCandidates } from '../src/services/username';
import { isValidUsername } from '../src/validation/schemas';

describe('username rules', () => {
  it('accepts letters, numbers, dot and underscore, including a trailing dot', () => {
    expect(isValidUsername('rishi')).toBe(true);
    expect(isValidUsername('rishi.')).toBe(true);
    expect(isValidUsername('rishi_1')).toBe(true);
    expect(isValidUsername('Rishi1')).toBe(true);
  });

  it('rejects too short, too long, spaces and symbols', () => {
    expect(isValidUsername('ri')).toBe(false);
    expect(isValidUsername('a'.repeat(25))).toBe(false);
    expect(isValidUsername('rishi singh')).toBe(false);
    expect(isValidUsername('rishi!')).toBe(false);
    expect(isValidUsername('.rishi')).toBe(false);
  });
});

describe('username suggestions', () => {
  it('generates the expected candidates for "rishi" in order', () => {
    expect(usernameCandidates('rishi').slice(0, 5)).toEqual([
      'Rishi1',
      'rishi.',
      'rishi0',
      'rishi_1',
      'getrishi',
    ]);
  });

  it('filters out taken suggestions (case-insensitively) and verifies availability', async () => {
    const taken = new Set(['rishi', 'rishi1', 'rishi.']);
    const suggestions = await availableUsernameSuggestions('rishi', async (candidate) =>
      taken.has(candidate.toLowerCase()),
    );
    expect(suggestions).toEqual(['rishi0', 'rishi_1', 'getrishi', 'rishi_official', 'rishi2']);
    for (const suggestion of suggestions) {
      expect(taken.has(suggestion.toLowerCase())).toBe(false);
      expect(isValidUsername(suggestion)).toBe(true);
    }
  });

  it('returns at most 5 suggestions', async () => {
    const suggestions = await availableUsernameSuggestions('rishi', async () => false);
    expect(suggestions).toHaveLength(5);
  });
});
