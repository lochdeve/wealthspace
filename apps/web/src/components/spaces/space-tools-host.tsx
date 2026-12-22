'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { CategoriesToolPanel } from '@/components/finance/categories-tool-panel';
import { Modal } from '@/components/ui/modal';
import { spaceIdFromPathname } from '@/lib/spaces/space-path';

type SpaceToolsHostProps = {
  spaceId: string;
};

const TOOL_COPY: Record<string, { title: string; description: string }> = {
  categories: {
    title: 'Categorías',
    description: 'Créalas aquí y elige la categoría al registrar ingresos o gastos.',
  },
};

export function SpaceToolsHost({ spaceId }: SpaceToolsHostProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tool = searchParams.get('tool');
  const activeSpaceId = spaceIdFromPathname(pathname);
  const copy = tool ? TOOL_COPY[tool] : undefined;
  const open = Boolean(tool && copy && activeSpaceId === spaceId);

  const closeHref = useMemo(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('tool');
    params.delete('categoryType');
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  }, [pathname, searchParams]);

  const categoryTypeParam = searchParams.get('categoryType');
  const defaultCategoryType =
    categoryTypeParam === 'INCOME' || categoryTypeParam === 'EXPENSE'
      ? categoryTypeParam
      : undefined;

  const close = useCallback(() => {
    router.replace(closeHref, { scroll: false });
  }, [closeHref, router]);

  if (!open || !copy) {
    return null;
  }

  return (
    <Modal
      open
      title={copy.title}
      description={copy.description}
      size="lg"
      layer="overlay"
      onClose={close}
    >
      {tool === 'categories' ? (
        <CategoriesToolPanel spaceId={spaceId} defaultCategoryType={defaultCategoryType} />
      ) : null}
    </Modal>
  );
}