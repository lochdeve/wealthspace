'use client';

import { useEffect, useId, useRef, type PropsWithChildren, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { lockDocumentScroll, unlockDocumentScroll } from '@/lib/dom/scroll-lock';
import styles from './ui.module.css';

type DrawerProps = PropsWithChildren<{
  open: boolean;
  title: ReactNode;
  onClose: () => void;
  closeLabel?: string;
  /** Accessible description below the title. */
  description?: ReactNode;
}>;

export function Drawer({
  open,
  title,
  description,
  onClose,
  closeLabel = 'Cerrar',
  children,
}: DrawerProps) {
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const scrollSnapshot = lockDocumentScroll();
    panelRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => {
      unlockDocumentScroll(scrollSnapshot);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      className={styles.drawerOverlay}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <aside
        ref={panelRef}
        className={styles.drawerPanel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
      >
        <header className={styles.drawerHeader}>
          <div className={styles.drawerHeaderText}>
            <h2 id={titleId} className={styles.drawerTitle}>
              {title}
            </h2>
            {description ? (
              <p id={descriptionId} className={styles.drawerDescription}>
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            className={styles.drawerClose}
            aria-label={closeLabel}
            onClick={onClose}
          >
            ×
          </button>
        </header>
        <div className={styles.drawerBody}>{children}</div>
      </aside>
    </div>,
    document.body,
  );
}