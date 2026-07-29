'use client';

import { useBoundStore } from '@/store/useBoundStore';

// --- Topic 2: Practice with no store actions ---
// Both handlers mutate the store by calling useBoundStore.setState() DIRECTLY
// from the component, bypassing any predefined action in the slices.
//
// When is this acceptable?
//   • Quick prototyping / spikes, one-off debugging, and tests — when you just
//     need to poke state without first designing a named action.
// When is it an anti-pattern?
//   • Production code. Update logic scattered across components is hard to find,
//     test, and reuse, and it erodes the store as the single source of truth.
//     Prefer named actions co-located in the slice (e.g. updateTaskPriority).
export function ExternalActionDemo() {
  const escalateAll = () =>
    // The store's setState is immer-wrapped, so a recipe can mutate drafts here
    // exactly like an in-store action would.
    useBoundStore.setState((state) => {
      for (const task of Object.values(state.tasks)) {
        task.metadata.priority.level = 'high';
      }
    });

  const resetView = () =>
    // A plain object goes through a shallow immutable merge (no immer involved).
    useBoundStore.setState({ sortBy: 'none', searchQuery: '', viewMode: 'comfortable' });

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-dashed border-border bg-surface-muted/40 p-3">
      <p className="text-xs font-medium text-muted">
        Direct <code className="rounded bg-surface-muted px-1 py-0.5 text-foreground">setState()</code>{' '}
        — no store actions (Topic 2)
      </p>
      <div className="ml-auto flex flex-wrap gap-2">
        <button
          type="button"
          onClick={escalateAll}
          className="rounded-md border border-border bg-surface px-3 py-1 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          Escalate all to high
        </button>
        <button
          type="button"
          onClick={resetView}
          className="rounded-md border border-border bg-surface px-3 py-1 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          Reset view
        </button>
      </div>
    </div>
  );
}
