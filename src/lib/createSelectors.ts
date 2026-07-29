import type { StoreApi, UseBoundStore } from 'zustand';
import { useShallow } from 'zustand/react/shallow';

// --- Topic 13: Auto Generating Selectors ---
// Wraps a Zustand store so it gains a `.use` namespace with one hook per
// top-level state key. Instead of writing `useStore((s) => s.tasks)` at every
// call site, consumers write `useStore.use.tasks()`.
//
// Each generated hook selects a single top-level key through `useShallow`, so
// object-valued state (Record<string, Task>, Set, Map) is compared shallowly
// and won't trigger a re-render when the reference changes but the shallow
// contents don't. This mirrors the pattern documented in the Zustand docs.

type ExtractState<S> = S extends { getState: () => infer T } ? T : never;

type WithSelectors<S> = S extends { getState: () => infer T }
  ? S & { use: { [K in keyof T]: () => T[K] } }
  : never;

export const createSelectors = <S extends UseBoundStore<StoreApi<object>>>(store: S) => {
  const storeWithSelectors = store as WithSelectors<S>;
  storeWithSelectors.use = {} as WithSelectors<S>['use'];

  const state = store.getState() as ExtractState<S>;
  // Localised casts (Record<string, ...>) keep the loop type-safe without `any`;
  // the public `.use` surface stays fully typed via WithSelectors.
  const useNamespace = storeWithSelectors.use as Record<string, () => unknown>;

  for (const key of Object.keys(state)) {
    // Named `use…` so the hooks lint rule recognises this as a custom hook
    // (it genuinely is one — it calls useShallow + the store hook).
    useNamespace[key] = function useStoreKey() {
      return store(useShallow((s) => (s as Record<string, unknown>)[key]));
    };
  }

  return storeWithSelectors;
};
