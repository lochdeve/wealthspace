const APP_SCROLL_ROOT_ID = 'app-scroll-root';

type ScrollLockSnapshot = {
  element: HTMLElement | null;
  overflow: string;
  paddingRight: string;
  htmlOverflow: string;
  bodyOverflow: string;
  bodyPaddingRight: string;
};

function lockElementScroll(element: HTMLElement, snapshot: ScrollLockSnapshot): void {
  snapshot.element = element;
  snapshot.overflow = element.style.overflow;
  snapshot.paddingRight = element.style.paddingRight;
  const scrollbarWidth = element.offsetWidth - element.clientWidth;
  if (scrollbarWidth > 0) {
    const paddingRight = Number.parseFloat(window.getComputedStyle(element).paddingRight) || 0;
    element.style.paddingRight = `${paddingRight + scrollbarWidth}px`;
  }
  element.style.overflow = 'hidden';
}

function unlockElementScroll(snapshot: ScrollLockSnapshot): void {
  if (!snapshot.element) {
    return;
  }
  snapshot.element.style.overflow = snapshot.overflow;
  snapshot.element.style.paddingRight = snapshot.paddingRight;
}

/** Prevents background scroll without shifting layout when the scrollbar disappears. */
export function lockDocumentScroll(): ScrollLockSnapshot {
  const html = document.documentElement;
  const body = document.body;
  const snapshot: ScrollLockSnapshot = {
    element: null,
    overflow: '',
    paddingRight: '',
    htmlOverflow: html.style.overflow,
    bodyOverflow: body.style.overflow,
    bodyPaddingRight: body.style.paddingRight,
  };

  const scrollRoot = document.getElementById(APP_SCROLL_ROOT_ID);
  if (scrollRoot) {
    lockElementScroll(scrollRoot, snapshot);
    return snapshot;
  }

  const scrollbarWidth = window.innerWidth - html.clientWidth;
  if (scrollbarWidth > 0) {
    const paddingRight = Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;
    body.style.paddingRight = `${paddingRight + scrollbarWidth}px`;
  }

  html.style.overflow = 'hidden';
  body.style.overflow = 'hidden';
  return snapshot;
}

export function unlockDocumentScroll(snapshot: ScrollLockSnapshot): void {
  if (snapshot.element) {
    unlockElementScroll(snapshot);
    return;
  }

  const html = document.documentElement;
  const body = document.body;
  html.style.overflow = snapshot.htmlOverflow;
  body.style.overflow = snapshot.bodyOverflow;
  body.style.paddingRight = snapshot.bodyPaddingRight;
}