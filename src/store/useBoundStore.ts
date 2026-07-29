import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { mountStoreDevtool } from 'simple-zustand-devtools';
import { immer } from 'zustand/middleware/immer';

import { createTagsSlice, type TagsSlice } from './tags/tagsSlice';
import { createTasksSlice, type TasksSlice } from './tasks/tasksSlice';
import { hashReplacer, hashReviver, hashStorage } from './ui/hashStorage';
import { createUiSlice, type UiSlice } from './ui/uiSlice';

// --- Topic 3: Slicing the store into smaller stores ---
// The one application store is the intersection of three independently-authored
// slices. Each slice was typed as a StateCreator over exactly this type.
export type BoundState = TasksSlice & UiSlice & TagsSlice;

// SSR-safe localStorage provider. On the server `window` is undefined and this
// throws; createJSONStorage catches that and simply skips persistence there.
const localStorageProvider = () => window.localStorage;

export const useBoundStore = create<BoundState>()(
  // --- Topic 5: Adding middleware (persist) — and why ORDER matters ---
  // We compose persist(persist(immer(...))):
  //   • immer is the INNERMOST middleware, so the set() handed to every slice is
  //     the immer setter that accepts a mutating recipe (Topic 1). Flipping the
  //     order to immer(persist(...)) would give the slices a non-immer set and
  //     break the draft-mutation updates.
  //   • Two persist layers send different parts of the SAME store to different
  //     storages — demonstrated below with partialize.
  persist(
    persist(
      immer((...args) => ({
        ...createTasksSlice(...args),
        ...createUiSlice(...args),
        ...createTagsSlice(...args),
      })),
      {
        name: 'task-board:data',
        storage: createJSONStorage(localStorageProvider),
        // --- Topic 5: partialize controls WHAT persists WHERE ---
        // Only the task board data goes to localStorage. The UI prefs are
        // handled by the outer persist layer; activeTags (a Set) is left
        // session-only so we don't need a custom Set serializer here.
        partialize: (state) => ({ tasks: state.tasks }),
      }
    ),
    {
      name: 'task-board:ui',
      // --- Topic 12: the UI slice persists to the URL hash ---
      // replacer/reviver make Set/Map state survive JSON — activeTags is a Set,
      // and JSON.stringify(Set) would otherwise produce "{}". See hashStorage.ts.
      storage: createJSONStorage(() => hashStorage, {
        replacer: hashReplacer,
        reviver: hashReviver,
      }),
      partialize: (state) => ({
        searchQuery: state.searchQuery,
        sortBy: state.sortBy,
        viewMode: state.viewMode,
        columnVisibility: state.columnVisibility,
        // Include the active tag filters so a shared link restores them too.
        activeTags: state.activeTags,
      }),
      // Never read location during SSR / first paint. We rehydrate on the
      // client through useHasHydrated() to avoid a hydration mismatch.
      skipHydration: true,
    }
  )
);

mountStoreDevtool('useBoundStore', useBoundStore);

