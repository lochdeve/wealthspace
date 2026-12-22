import { vi } from 'vitest';

/** Mínimo para componentes que usan useDisclosure / SelectMenu. */
export function nextNavigationTestMock(router?: Partial<ReturnType<typeof baseRouter>>) {
  const base = baseRouter();
  return {
    useRouter: () => ({ ...base, ...router }),
    usePathname: () => '/spaces/space-1/accounts',
    useSearchParams: () => new URLSearchParams(),
  };
}

function baseRouter() {
  return {
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
    back: vi.fn(),
  };
}