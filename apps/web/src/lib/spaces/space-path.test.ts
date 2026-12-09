import { spaceHrefAfterSwitch, spaceIdFromPathname } from './space-path';

describe('spaceIdFromPathname', () => {
  it('extracts the id from a space root path', () => {
    expect(spaceIdFromPathname('/spaces/abc')).toBe('abc');
  });

  it('extracts the id from a nested space path', () => {
    expect(spaceIdFromPathname('/spaces/abc/accounts/123')).toBe('abc');
  });

  it('returns null for non-space paths', () => {
    expect(spaceIdFromPathname('/dashboard')).toBeNull();
    expect(spaceIdFromPathname('/spaces')).toBeNull();
  });

  it('returns null for the creation route', () => {
    expect(spaceIdFromPathname('/spaces/new')).toBeNull();
  });
});

describe('spaceHrefAfterSwitch', () => {
  it('keeps the current section under the new space', () => {
    expect(spaceHrefAfterSwitch('/spaces/a/accounts', 'b')).toBe('/spaces/b/accounts');
    expect(spaceHrefAfterSwitch('/spaces/a/expenses', 'b')).toBe('/spaces/b/expenses');
  });

  it('drops entity ids that belong to the previous space', () => {
    expect(spaceHrefAfterSwitch('/spaces/a/accounts/acc-1', 'b')).toBe('/spaces/b/accounts');
    expect(spaceHrefAfterSwitch('/spaces/a/expenses/exp-1', 'b')).toBe('/spaces/b/expenses');
    expect(spaceHrefAfterSwitch('/spaces/a/transactions/tx-1', 'b')).toBe(
      '/spaces/b/transactions',
    );
  });

  it('falls back to the space root outside space routes', () => {
    expect(spaceHrefAfterSwitch('/dashboard', 'b')).toBe('/spaces/b');
  });
});
