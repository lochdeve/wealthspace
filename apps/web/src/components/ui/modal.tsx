'use client';

import { useEffect, useId, useRef, useState, type PropsWithChildren, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { lockDocumentScroll, unlockDocumentScroll } from '@/lib/dom/scroll-lock';
import styles from './ui.module.css';

type ModalProps = PropsWithChildren<{
  open: boolean;
  title: ReactNode;
  onClose: () => void;
  /** Accessible name for the close button. */
  closeLabel?: string;
  description?: ReactNode;
  size?: 'md' | 'lg';
  /** Overlay modals sit above a form modal, e.g. categories. */
  layer?: 'base' | 'overlay';
}>;

function isTopDialog(dialog: HTMLElement | null): boolean {
  if (!dialog) {
    return false;
  }
  const dialogs = document.querySelectorAll('[role="dialog"]');
  return dialogs[dialogs.length - 1] === dialog;
}

export function Modal({
  open,
  title,
  onClose,
  closeLabel = 'Cerrar',
  description,
  size = 'md',
  layer = 'base',
  children,
}: ModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Portal target exists only after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only modal mount
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open || !mounted) {
      return;
    }
    const scrollSnapshot = lockDocumentScroll();
    dialogRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && isTopDialog(dialogRef.current)) {
        onClose();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => {
      unlockDocumentScroll(scrollSnapshot);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, mounted]);

  if (!open || !mounted) {
    return null;
  }

  const overlayClass =
    layer === 'overlay' ? `${styles.modalOverlay} ${styles.modalOverlayRaised}` : styles.modalOverlay;
  const dialogClass =
    size === 'lg' ? `${styles.modalDialog} ${styles.modalDialogLg}` : styles.modalDialog;

  return createPortal(
    <div
      className={overlayClass}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && isTopDialog(dialogRef.current)) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        className={dialogClass}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
      >
        <div className={styles.modalHeader}>
          <div className={styles.modalHeaderText}>
            <h2 id={titleId} className={styles.modalTitle}>
              {title}
            </h2>
            {description ? (
              <p id={descriptionId} className={styles.modalDescription}>
                {description}
              </p>
            ) : null}
          </div>
          <button type="button" className={styles.modalClose} aria-label={closeLabel} onClick={onClose}>
            ×
          </button>
        </div>
        <div className={styles.modalBody}>{children}</div>
      </div>
    </div>,
    document.body,
  );
}
