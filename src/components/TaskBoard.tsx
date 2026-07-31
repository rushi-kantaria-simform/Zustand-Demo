'use client';

import { useMemo, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { useHasHydrated } from '@/hooks/useHasHydrated';
import { cn } from '@/lib/cn';
import { STATUS_DOT, STATUS_LABEL } from '@/lib/taskStyles';
// Topic 13: import the selector-wrapped store. `useAppStore.use.x()` is the
// generated-selector call style (contrast with the manual useShallow selectors
// used in TaskCard/PriorityEditor/TagFilterBar).
import { useAppStore } from '@/store/selectors';
import { useBoundStore } from '@/store/useBoundStore';
import { PRIORITY_ORDER, TASK_STATUSES, type SortBy, type Task, type TaskStatus } from '@/types';

import { ExternalActionDemo } from './ExternalActionDemo';
import { ShareLinkButton } from './ShareLinkButton';
import { TagFilterBar } from './TagFilterBar';
import { TaskCard } from './TaskCard';

const SORT_OPTIONS: { value: SortBy; label: string }[] = [
  { value: 'none', label: 'Manual order' },
  { value: 'priority', label: 'Priority' },
  { value: 'title', label: 'Title (A–Z)' },
];

export function TaskBoard() {
  // --- Topic 13: Auto Generating Selectors (clean call site) ---
  // Compare `useAppStore.use.tasks()` here with the manual
  // `useBoundStore(useShallow((s) => …))` selectors used elsewhere.
  const tasks = useAppStore.use.tasks();
  const sortBy = useAppStore.use.sortBy();
  const viewMode = useAppStore.use.viewMode();
  const searchQuery = useAppStore.use.searchQuery();
  const columnVisibility = useAppStore.use.columnVisibility();
  const activeTags = useAppStore.use.activeTags();

  // Actions are stable references; grab them together with useShallow.
  const { setSortBy, setViewMode, setSearchQuery, toggleColumn } = useBoundStore(
    useShallow((s) => ({
      setSortBy: s.setSortBy,
      setViewMode: s.setViewMode,
      setSearchQuery: s.setSearchQuery,
      toggleColumn: s.toggleColumn,
    }))
  );

  // Gate filter-dependent UI until the URL-hash state has rehydrated (Topic 12).
  const hasHydrated = useHasHydrated();

  const visibleTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = Object.values(tasks).filter((task) => {
      const matchesSearch = query === '' || task.title.toLowerCase().includes(query);
      const matchesTags =
        activeTags.size === 0 || task.tags.every((tag) => activeTags.has(tag));
      return matchesSearch && matchesTags;
    });

    if (sortBy === 'priority') {
      list.sort(
        (a, b) =>
          PRIORITY_ORDER[a.metadata.priority.level] - PRIORITY_ORDER[b.metadata.priority.level]
      );
    } else if (sortBy === 'title') {
      list.sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [tasks, searchQuery, activeTags, sortBy]);

  const byStatus = useMemo(() => {
    const groups: Record<TaskStatus, Task[]> = { todo: [], 'in-progress': [], done: [] };
    for (const task of visibleTasks) groups[task.status].push(task);
    return groups;
  }, [visibleTasks]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-6 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-hover text-lg font-bold text-surface shadow-sm">
          T
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Team Task Board
          </h1>
          <p className="text-sm text-muted">A Zustand deep-dive demo — 13 concepts, one board.</p>
        </div>
      </header>

      {!hasHydrated ? (
        <BoardSkeleton />
      ) : (
        <>
          <section className="mb-6 space-y-4 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
            <TagFilterBar />

            <div className="h-px bg-border" />

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <svg
                  className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden
                >
                  <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M17 17L13.5 13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tasks…"
                  className="w-48 rounded-lg border border-border bg-surface py-1.5 pr-3 pl-8 text-sm text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-muted">
                <span className="text-xs font-semibold tracking-wide uppercase">Sort</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortBy)}
                  className="rounded-lg border border-border bg-surface px-2 py-1.5 text-sm text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex gap-0.5 rounded-full bg-surface-muted p-1">
                {(['comfortable', 'compact'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setViewMode(mode)}
                    className={cn(
                      'rounded-full px-3 py-1 text-sm capitalize transition-colors',
                      viewMode === mode
                        ? 'bg-primary text-surface shadow-sm'
                        : 'text-muted hover:text-foreground'
                    )}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              <div className="ml-auto flex items-center gap-2">
                <ShareLinkButton />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold tracking-wide text-muted uppercase">
                Columns
              </span>
              {TASK_STATUSES.map((status) => (
                <label
                  key={status}
                  className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-sm text-foreground transition-colors has-checked:border-primary has-checked:bg-primary/5 has-checked:text-primary"
                >
                  <input
                    type="checkbox"
                    checked={columnVisibility[status]}
                    onChange={() => toggleColumn(status)}
                    className="accent-primary"
                  />
                  {STATUS_LABEL[status]}
                </label>
              ))}
            </div>

            <ExternalActionDemo />
          </section>

          <div className="flex gap-4 overflow-x-auto pb-4 md:grid md:grid-cols-3 md:overflow-visible">
            {TASK_STATUSES.filter((status) => columnVisibility[status]).map((status) => (
              <BoardColumn key={status} status={status} tasks={byStatus[status]} viewMode={viewMode} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function BoardColumn({
  status,
  tasks,
  viewMode,
}: {
  status: TaskStatus;
  tasks: Task[];
  viewMode: ReturnType<typeof useAppStore.use.viewMode>;
}) {
  return (
    <section className="flex w-72 shrink-0 flex-col gap-3 rounded-2xl border border-border bg-surface-muted/60 p-3 md:w-auto">
      <header className="flex items-center gap-2 px-0.5">
        <span className={cn('h-2.5 w-2.5 rounded-full', STATUS_DOT[status])} aria-hidden />
        <h2 className="text-sm font-semibold text-foreground">{STATUS_LABEL[status]}</h2>
        <span className="ml-auto rounded-full border border-border bg-surface px-2 py-0.5 text-xs font-semibold text-muted">
          {tasks.length}
        </span>
      </header>

      <div className={cn('h-0.5 rounded-full', STATUS_DOT[status])} aria-hidden />

      <div className="flex flex-col gap-3">
        {tasks.map((task) => (
          <TaskCard key={task.id} id={task.id} viewMode={viewMode} />
        ))}
        {tasks.length === 0 && (
          <p className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted">
            No tasks
          </p>
        )}
      </div>

      <AddTaskInline status={status} />
    </section>
  );
}

function AddTaskInline({ status }: { status: TaskStatus }) {
  const addTask = useBoundStore((s) => s.addTask);
  const [title, setTitle] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    addTask(trimmed, status);
    setTitle('');
  };

  return (
    <form
      onSubmit={submit}
      className="flex items-center gap-1 rounded-lg border border-border bg-surface p-1 transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20"
    >
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Add a task…"
        className="min-w-0 flex-1 bg-transparent px-1.5 py-1 text-xs text-foreground outline-none"
      />
      <button
        type="submit"
        className="shrink-0 rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-surface transition-colors hover:bg-primary-hover"
      >
        Add
      </button>
    </form>
  );
}

function BoardSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {TASK_STATUSES.map((status) => (
        <div key={status} className="h-64 animate-pulse rounded-2xl border border-border bg-surface-muted" />
      ))}
    </div>
  );
}
