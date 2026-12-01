import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import type { FeatureIdentity, ProgressSnapshot } from '../types/modules';
import { createProgressStore, progressKey } from '../utils/moduleProgress';

const store = createProgressStore(() => window.localStorage);

export function useModuleProgress(projectId: number, features: readonly FeatureIdentity[]): ProgressSnapshot & {
  apply: (completed: readonly string[]) => void; toggle: (id: string) => void; undo: () => void; canUndo: boolean;
} {
  const subscribe = useCallback((listener: () => void) => store.subscribe(projectId, listener), [projectId]);
  const getSnapshot = useCallback(() => store.get(projectId, features), [projectId, features]);
  const snapshot = useSyncExternalStore(subscribe, getSnapshot);
  const [previous, setPrevious] = useState<readonly string[] | null>(null);
  useEffect(() => {
    const sync = (event: StorageEvent): void => {
      if (event.key === null || event.key === progressKey(projectId)) { setPrevious(null); store.reload(projectId); }
    };
    window.addEventListener('storage', sync);
    return (): void => window.removeEventListener('storage', sync);
  }, [projectId]);
  const apply = (completed: readonly string[]): void => {
    setPrevious(store.get(projectId, features).completed);
    store.set(projectId, features, completed);
  };
  return { ...snapshot, apply, canUndo: previous !== null,
    toggle: (id): void => {
      const current = store.get(projectId, features).completed;
      apply(current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
    },
    undo: (): void => { if (previous) { store.set(projectId, features, previous); setPrevious(null); } },
  };
}
