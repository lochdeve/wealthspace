const SPACE_PATH = /^\/spaces\/([^/]+)(?:\/|$)/;

/**
 * Extracts the space id from a pathname like `/spaces/{id}/...`.
 * Returns null for non-space routes and for the `/spaces/new` creation route.
 */
export function spaceIdFromPathname(pathname: string): string | null {
  const match = SPACE_PATH.exec(pathname);
  if (!match) {
    return null;
  }
  const id = match[1];
  if (!id || id === 'new') {
    return null;
  }
  return id;
}

/**
 * When switching spaces from a space-scoped URL, keep the same section path
 * under the new space id. Falls back to the space root for non-space routes
 * or for deep entity URLs that would 404 in another space.
 */
export function spaceHrefAfterSwitch(pathname: string, nextSpaceId: string): string {
  const currentId = spaceIdFromPathname(pathname);
  if (!currentId) {
    return `/spaces/${nextSpaceId}`;
  }

  const remainder = pathname.slice(`/spaces/${currentId}`.length);
  // Keep section roots and query-less list paths; drop entity ids that belong
  // to the previous space (accounts/{id}, expenses/{id}, transactions/{id}).
  if (
    /^\/accounts\/[^/]+/.test(remainder) ||
    /^\/expenses\/[^/]+/.test(remainder) ||
    /^\/transactions\/[^/]+/.test(remainder)
  ) {
    if (remainder.startsWith('/accounts/')) {
      return `/spaces/${nextSpaceId}/accounts`;
    }
    if (remainder.startsWith('/expenses/')) {
      return `/spaces/${nextSpaceId}/expenses`;
    }
    if (remainder.startsWith('/transactions/')) {
      return `/spaces/${nextSpaceId}/transactions`;
    }
  }

  return `/spaces/${nextSpaceId}${remainder}`;
}
