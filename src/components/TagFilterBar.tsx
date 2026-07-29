'use client';

import { useShallow } from 'zustand/react/shallow';

import { cn } from '@/lib/cn';
import { useBoundStore } from '@/store/useBoundStore';

export function TagFilterBar() {
  // Derive the union of all tags across tasks. Returning a fresh array is safe
  // because useShallow compares it element-by-element.
  const allTags = useBoundStore(
    useShallow((s) => {
      const set = new Set<string>();
      for (const task of Object.values(s.tasks)) {
        task.tags.forEach((tag) => set.add(tag));
      }
      return [...set].sort();
    })
  );

  // --- Topic 9: Reading a Set ---
  // Subscribe to the Set itself; membership drives the active/inactive styling.
  const activeTags = useBoundStore((s) => s.activeTags);

  const toggleTag = useBoundStore((s) => s.toggleTag);
  const clearTags = useBoundStore((s) => s.clearTags);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-semibold tracking-wide text-muted uppercase">
        Filter by tag
      </span>
      {allTags.map((tag) => {
        const active = activeTags.has(tag); // O(1) Set lookup O(n) array lookup
        return (
          <button
            key={tag}
            type="button"
            onClick={() => toggleTag(tag)} // --- Topic 10: Updating a Set ---
            aria-pressed={active}
            className={cn(
              'rounded-full px-3 py-1 text-sm font-medium transition-colors',
              active
                ? 'bg-primary text-surface shadow-sm'
                : 'border border-border bg-surface text-muted hover:border-primary hover:text-foreground'
            )}
          >
            #{tag}
          </button>
        );
      })}
      {activeTags.size > 0 && (
        <button
          type="button"
          onClick={clearTags}
          className="rounded-full px-3 py-1 text-sm font-medium text-primary transition-colors hover:bg-primary/5"
        >
          Clear ({activeTags.size})
        </button>
      )}
    </div>
  );
}
