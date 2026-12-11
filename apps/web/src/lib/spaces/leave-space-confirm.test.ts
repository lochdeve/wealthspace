import { describe, expect, it } from 'vitest';
import {
  appendLastActiveMemberLeaveNotice,
  isSoleActiveMember,
} from '@/lib/spaces/leave-space-confirm';

describe('leave-space-confirm', () => {
  it('flags sole active member', () => {
    expect(isSoleActiveMember(1)).toBe(true);
    expect(isSoleActiveMember(2)).toBe(false);
  });

  it('appends last-active warning for sole active member', () => {
    const base = '¿Salir?';
    expect(appendLastActiveMemberLeaveNotice(base, 2)).toBe(base);
    expect(appendLastActiveMemberLeaveNotice(base, 1)).toContain('ATENCIÓN');
    expect(appendLastActiveMemberLeaveNotice(base, 1)).toContain('única persona activa');
    expect(appendLastActiveMemberLeaveNotice(base, 1)).not.toContain('C-05');
  });
});
