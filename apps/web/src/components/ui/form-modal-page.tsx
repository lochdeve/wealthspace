'use client';

import { useRouter } from 'next/navigation';
import { useCallback, type ReactNode } from 'react';
import { Modal } from '@/components/ui/modal';

type FormModalPageProps = {
  title: string;
  closeHref: string;
  description?: ReactNode;
  size?: 'md' | 'lg';
  children: ReactNode;
};

export function FormModalPage({
  title,
  closeHref,
  description,
  size = 'md',
  children,
}: FormModalPageProps) {
  const router = useRouter();
  const close = useCallback(() => {
    router.push(closeHref);
  }, [closeHref, router]);

  return (
    <Modal open title={title} description={description} size={size} onClose={close}>
      {children}
    </Modal>
  );
}
