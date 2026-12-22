'use client';

import { useCallback, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

type FormModalButtonProps = {
  buttonLabel: string;
  title: string;
  description?: ReactNode;
  size?: 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  buttonSize?: 'sm' | 'md' | 'lg';
  children: ReactNode | ((close: () => void) => ReactNode);
};

export function FormModalButton({
  buttonLabel,
  title,
  description,
  size = 'md',
  variant = 'primary',
  buttonSize = 'md',
  children,
}: FormModalButtonProps) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <Button type="button" variant={variant} size={buttonSize} onClick={() => setOpen(true)}>
        {buttonLabel}
      </Button>
      <Modal open={open} title={title} description={description} size={size} onClose={close}>
        {open ? (typeof children === 'function' ? children(close) : children) : null}
      </Modal>
    </>
  );
}
