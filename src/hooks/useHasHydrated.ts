'use client';

import { useSyncExternalStore } from 'react';

import { useBoundStore } from '@/store/useBoundStore';

// --- Topic 12: SSR-safe hydration gate ---
// The UI-slice persist layer uses `skipHydration: true`, so it does not read the
// URL hash automatically. This hook rehydrates it on the client and reports when
// that has finished, using useSyncExternalStore so the server snapshot (false)
// and the first client snapshot match — no hydration mismatch, and no
// setState-in-effect. Components gate filter-dependent UI on the result.
export function useHasHydrated(): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      // Fire the manual rehydrate on the client, and notify React when it (and
      // any future re-hydration) finishes.
      const unsubscribe = useBoundStore.persist.onFinishHydration(onStoreChange);
      void useBoundStore.persist.rehydrate();
      return unsubscribe;
    },
    () => useBoundStore.persist.hasHydrated(), // client snapshot
    () => false // server snapshot
  );
}
