import { describe, expect, it } from 'vitest';

import { formatMoney } from './money';

describe('formatMoney', () => {
  it('formats integer USD cents with two decimal places', () => {
    expect(formatMoney(0)).toBe('$0.00');
    expect(formatMoney(16500)).toBe('$165.00');
    expect(formatMoney(48000)).toBe('$480.00');
    expect(formatMoney(123456)).toBe('$1,234.56');
  });
});
