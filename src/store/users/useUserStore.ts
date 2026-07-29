import { create } from 'zustand';

import type { User } from '@/types';

// A deliberately SEPARATE store from useBoundStore. It demonstrates the
// multi-store pattern (Topic 4): assigning a task writes to useBoundStore AND
// bumps a user's workload here.
export interface UserStore {
  // --- Topic 7: Reading a Map ---
  // Users are keyed in a Map<string, User> for O(1) lookup by id.
  usersById: Map<string, User>;

  getUser: (id: string | null) => User | undefined;
  setUser: (user: User) => void;
  incrementWorkload: (id: string) => void;
  decrementWorkload: (id: string) => void;
}

const INITIAL_USERS: Map<string, User> = new Map([
  ['user-1', { id: 'user-1', name: 'Ada Lovelace', avatarColor: 'sky', workload: 2 }],
  ['user-2', { id: 'user-2', name: 'Grace Hopper', avatarColor: 'rose', workload: 1 }],
  ['user-3', { id: 'user-3', name: 'Alan Turing', avatarColor: 'amber', workload: 1 }],
  ['user-4', { id: 'user-4', name: 'Linus Torvalds', avatarColor: 'violet', workload: 0 }],
  ['user-5', { id: 'user-5', name: 'Margaret Hamilton', avatarColor: 'emerald', workload: 0 }],
]);

export const useUserStore = create<UserStore>()((set, get) => ({
  usersById: INITIAL_USERS,

  // --- Topic 7: Reading a Map ---
  getUser: (id) => (id ? get().usersById.get(id) : undefined),

  // --- Topic 8: Updating a Map (immutably) ---
  // Never mutate the stored Map. Copy it into a new Map, apply the change, and
  // set the new reference so subscribers re-render.
  setUser: (user) =>
    set((state) => ({ usersById: new Map(state.usersById).set(user.id, user) })),

  incrementWorkload: (id) =>
    set((state) => {
      const user = state.usersById.get(id);
      if (!user) return {};
      const next = new Map(state.usersById);
      next.set(id, { ...user, workload: user.workload + 1 });
      return { usersById: next };
    }),

  decrementWorkload: (id) =>
    set((state) => {
      const user = state.usersById.get(id);
      if (!user) return {};
      const next = new Map(state.usersById);
      next.set(id, { ...user, workload: Math.max(0, user.workload - 1) });
      return { usersById: next };
    }),
}));
