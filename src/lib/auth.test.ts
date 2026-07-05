import { describe, expect, it } from 'vitest';
import { decodeJwt, isExpired, shouldRefresh } from './auth';

function makeToken(payload: Record<string, unknown>) {
  const base64url = (obj: unknown) =>
    Buffer.from(JSON.stringify(obj)).toString('base64url');
  return `${base64url({ alg: 'none' })}.${base64url(payload)}.sig`;
}

describe('decodeJwt', () => {
  it('decodes a well-formed token', () => {
    const token = makeToken({ sub: 'user-1', email: 'a@b.com', role: 'USER' });

    expect(decodeJwt(token)).toEqual({
      sub: 'user-1',
      email: 'a@b.com',
      role: 'USER',
    });
  });

  it('returns null for a malformed token', () => {
    expect(decodeJwt('not-a-jwt')).toBeNull();
  });
});

describe('isExpired', () => {
  it('returns false when there is no exp claim', () => {
    expect(isExpired({ sub: '1', email: 'a', role: 'USER' })).toBe(false);
  });

  it('returns true when exp is in the past', () => {
    const past = Math.floor(Date.now() / 1000) - 60;
    expect(isExpired({ sub: '1', email: 'a', role: 'USER', exp: past })).toBe(
      true,
    );
  });

  it('returns false when exp is in the future', () => {
    const future = Math.floor(Date.now() / 1000) + 3600;
    expect(
      isExpired({ sub: '1', email: 'a', role: 'USER', exp: future }),
    ).toBe(false);
  });
});

describe('shouldRefresh', () => {
  it('returns true when exp is within 60 seconds', () => {
    const soon = Math.floor(Date.now() / 1000) + 30;
    expect(
      shouldRefresh({ sub: '1', email: 'a', role: 'USER', exp: soon }),
    ).toBe(true);
  });

  it('returns false when exp is comfortably in the future', () => {
    const later = Math.floor(Date.now() / 1000) + 3600;
    expect(
      shouldRefresh({ sub: '1', email: 'a', role: 'USER', exp: later }),
    ).toBe(false);
  });
});
