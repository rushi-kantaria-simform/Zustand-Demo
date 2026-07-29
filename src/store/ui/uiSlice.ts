import type { StateCreator } from 'zustand';

import type { BoundState } from '@/store/useBoundStore';
import type { SortBy, TaskStatus, ViewMode } from '@/types';

// --- Topic 3: Slicing the store into smaller stores ---
// Second of the three combined slices. Holds view/filter preferences that are
// persisted to the URL hash (see Topic 12 in useBoundStore.ts).
export interface UiSlice {
  searchQuery: string;
  sortBy: SortBy;
  viewMode: ViewMode;
  columnVisibility: Record<TaskStatus, boolean>;

  setSearchQuery: (query: string) => void;
  setSortBy: (sortBy: SortBy) => void;
  setViewMode: (viewMode: ViewMode) => void;
  toggleColumn: (status: TaskStatus) => void;
  resetFilters: () => void;
}

const DEFAULT_COLUMN_VISIBILITY: Record<TaskStatus, boolean> = {
  todo: true,
  'in-progress': true,
  done: true,
};

export const createUiSlice: StateCreator<
  BoundState,
  [['zustand/immer', never]],
  [],
  UiSlice
> = (set, get) => ({
  searchQuery: '',
  sortBy: 'none',
  viewMode: 'comfortable',
  columnVisibility: DEFAULT_COLUMN_VISIBILITY,

  // --- Topic 6: Immutable state and merging (manual, NO immer) ---
  // Contrast with Topic 1 (tasksSlice) which mutates an immer draft directly.
  // Here every update passes a *plain object* to set(): because the value isn't
  // a function, the immer middleware forwards it untouched and Zustand's core
  // performs a shallow immutable merge. No draft, no `produce`.
  setSearchQuery: (query) => set({ searchQuery: query }),

  setSortBy: (sortBy) => set({ sortBy }),

  setViewMode: (viewMode) => set({ viewMode }),

  // A nested object update done the manual immutable way: read the current value
  // with get(), then build a brand-new object by spreading — exactly the
  // boilerplate that immer removes in tasksSlice.ts.
  toggleColumn: (status) => {
    const { columnVisibility } = get();
    set({
      columnVisibility: { ...columnVisibility, [status]: !columnVisibility[status] },
    });
  },

  resetFilters: () =>
    set({
      searchQuery: '',
      sortBy: 'none',
      columnVisibility: DEFAULT_COLUMN_VISIBILITY,
    }),
});
