import { createSelectors } from '@/lib/createSelectors';

import { useBoundStore } from './useBoundStore';
import { useUserStore } from './users/useUserStore';

// --- Topic 13: Auto Generating Selectors (applied) ---
// createSelectors mutates the store in place (adding a `.use` namespace) and
// returns the same reference, so these are typed aliases of the raw stores.
//
// Call-site comparison:
//   manual:     useBoundStore(useShallow((s) => s.tasks))   // used in TaskCard
//   generated:  useAppStore.use.tasks()                     // used in TaskBoard
//
// The raw useBoundStore / useUserStore stay exported for imperative access
// (setState, getState, persist.rehydrate) which the `.use` hooks don't cover.
export const useAppStore = createSelectors(useBoundStore);
export const useAppUserStore = createSelectors(useUserStore);
