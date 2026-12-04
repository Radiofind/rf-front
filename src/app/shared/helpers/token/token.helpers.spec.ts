import { describe, expect, it } from 'vitest';
import { isTokenValid, roleOf } from './token.helpers';
import { RoleEnum } from '../../../core/enums/role.enum';

describe('isTokenValid', () => {
  const tokenExpiringAt2100: string = 'eyJhbGciOiJub25lIn0.eyJleHAiOjQxMDI0NDQ4MDB9.signature';

  it('accepts a token that has not expired yet', () => {
    expect(isTokenValid(tokenExpiringAt2100, Date.parse('2099-12-31T23:59:59Z'))).toBe(true);
  });

  it('rejects a token at its expiry moment', () => {
    expect(isTokenValid(tokenExpiringAt2100, Date.parse('2100-01-01T00:00:00Z'))).toBe(false);
  });

  it('rejects a missing token', () => {
    expect(isTokenValid(null, Date.parse('2026-01-01T00:00:00Z'))).toBe(false);
  });

  it('rejects an undecodable token instead of throwing', () => {
    expect(isTokenValid('not-a-jwt', Date.parse('2026-01-01T00:00:00Z'))).toBe(false);
  });
});

describe('roleOf', () => {
  it('recognises a moderator by the role claim', () => {
    expect(
      roleOf('eyJhbGciOiJub25lIn0.eyJleHAiOjQxMDI0NDQ4MDAsInJvbGUiOiJBRE1JTiJ9.signature'),
    ).toBe(RoleEnum.ADMIN);
  });

  it.each([
    ['a user claim', 'eyJhbGciOiJub25lIn0.eyJleHAiOjQxMDI0NDQ4MDAsInJvbGUiOiJVU0VSIn0.signature'],
    ['no role claim', 'eyJhbGciOiJub25lIn0.eyJleHAiOjQxMDI0NDQ4MDB9.signature'],
    ['no token', null],
    ['an undecodable token', 'not-a-jwt'],
  ])('treats a session with %s as a regular user', (_case: string, token: string | null) => {
    expect(roleOf(token)).toBe(RoleEnum.USER);
  });
});
