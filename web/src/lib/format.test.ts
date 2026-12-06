import { describe, expect, it } from 'vitest';
import { formatDate } from './format';

describe('formatDate', () => {
  it('keeps the date part of a timestamp', () => {
    expect(formatDate('2026-07-25T00:00:00Z')).toBe('2026-07-25');
    expect(formatDate('2026-07-25')).toBe('2026-07-25');
  });

  it.each([null, undefined, '', 'not a date'])('is empty for %j', (value) => {
    expect(formatDate(value)).toBe('');
  });
});
