import type { StateCreator } from 'zustand';

import type { BoundState } from '@/store/useBoundStore';

// --- Topic 3: Slicing the store into smaller stores ---
// Third combined slice. Holds the set of currently-active tag filters.
export interface TagsSlice {
  // --- Topic 9: Reading a Set ---
  // Stored as a real Set<string> (not an array) so membership checks in the UI
  // are O(1): `activeTags.has(tag)`.
  activeTags: Set<string>;

  toggleTag: (tag: string) => void;
  clearTags: () => void;
}

export const createTagsSlice: StateCreator<
  BoundState,
  [['zustand/immer', never]],
  [],
  TagsSlice
> = (set, get) => ({
  activeTags: new Set<string>(),

  // --- Topic 10: Updating a Set (immutably) ---
  // A Set is mutable, so we never mutate the existing one — we copy it into a
  // new Set, apply the change, and store that. A new reference is what makes
  // Zustand notice the change and re-render subscribers.
  toggleTag: (tag) => {
    const next = new Set(get().activeTags);
    if (next.has(tag)) {
      next.delete(tag);
    } else {
      next.add(tag);
    }
    set({ activeTags: next });
  },

  clearTags: () => set({ activeTags: new Set<string>() }),
});
