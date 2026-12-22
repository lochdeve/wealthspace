import type { ReactNode } from 'react';
import { Suspense } from 'react';
import { SpaceToolsHost } from '@/components/spaces/space-tools-host';

type LayoutProps = {
  children: ReactNode;
  params: Promise<{ spaceId: string }>;
};

export default async function SpaceDetailLayout({ children, params }: LayoutProps) {
  const { spaceId } = await params;

  return (
    <>
      {children}
      <Suspense fallback={null}>
        <SpaceToolsHost spaceId={spaceId} />
      </Suspense>
    </>
  );
}