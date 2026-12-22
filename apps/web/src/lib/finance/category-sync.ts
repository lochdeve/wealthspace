type SpaceCategoriesListener = (spaceId: string) => void;

const listeners = new Set<SpaceCategoriesListener>();

export function subscribeSpaceCategoriesChanged(listener: SpaceCategoriesListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notifySpaceCategoriesChanged(spaceId: string): void {
  for (const listener of listeners) {
    listener(spaceId);
  }
}