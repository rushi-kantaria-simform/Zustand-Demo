'use client';

import { memo, useRef, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { cn } from '@/lib/cn';
import { AVATAR_BG, PRIORITY_BORDER, PRIORITY_LABEL, PRIORITY_PILL, STATUS_LABEL } from '@/lib/taskStyles';
import { useBoundStore } from '@/store/useBoundStore';
import { useUserStore } from '@/store/users/useUserStore';
import { TASK_STATUSES, type TaskStatus, type ViewMode } from '@/types';

import { PriorityEditor } from './PriorityEditor';
import { UserAssignSelect } from './UserAssignSelect';

interface TaskCardProps {
  id: string;
  viewMode: ViewMode;
}

function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

// memo blocks re-renders driven by the PARENT (TaskBoard re-renders whenever
// filters change). useShallow (below) governs the STORE-subscription side. Both
// are needed for the render-count badge to stay put when you toggle a tag that
// doesn't affect this card.
export const TaskCard = memo(function TaskCard({ id, viewMode }: TaskCardProps) {
  // --- Topic 11: Prevent re-renders with useShallow ---
  // Select several fields at once. useShallow shallow-compares the returned
  // object so this card only re-renders when one of THESE fields changes — not
  // on every unrelated store update (e.g. toggling another card's priority or
  // an inactive tag filter).
  const { title, status, assigneeId, tags, priorityLevel, priorityNotes, doneCount, subtaskCount } =
    useBoundStore(
      useShallow((s) => {
        const task = s.tasks[id];
        return {
          title: task.title,
          status: task.status,
          assigneeId: task.assigneeId,
          tags: task.tags,
          priorityLevel: task.metadata.priority.level,
          priorityNotes: task.metadata.priority.notes,
          doneCount: task.metadata.subtasks.filter((st) => st.done).length,
          subtaskCount: task.metadata.subtasks.length,
        };
      })
    );

  // --- Topic 7: Reading a Map (single entry) ---
  const assignee = useUserStore((s) => (assigneeId ? s.usersById.get(assigneeId) : undefined));

  const moveTask = useBoundStore((s) => s.moveTask);
  const deleteTask = useBoundStore((s) => s.deleteTask);

  const [editing, setEditing] = useState(false);

  // Render-count badge: a ref counter bumped on every render. `key` remounts the
  // badge each render so the flash animation replays. (React StrictMode is off
  // in next.config so this counts real renders, not dev double-invokes.)
  const renderCount = useRef(0);
  renderCount.current += 1;

  const statusIndex = TASK_STATUSES.indexOf(status);
  const prevStatus: TaskStatus | undefined = TASK_STATUSES[statusIndex - 1];
  const nextStatus: TaskStatus | undefined = TASK_STATUSES[statusIndex + 1];
  const compact = viewMode === 'compact';

  return (
    <article
      className={cn(
        'group relative rounded-xl border border-border border-l-[3px] bg-surface shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md',
        PRIORITY_BORDER[priorityLevel],
        compact ? 'p-2' : 'p-3.5'
      )}
    >
      {/* Render-count badge (top-right) */}
      <span
        key={renderCount.current}
        title="Render count"
        className="render-badge-flash absolute -top-2 -right-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-badge px-1 text-xs font-semibold text-surface shadow ring-2 ring-surface"
      >
        {renderCount.current}
      </span>

      <div className="flex items-start justify-between gap-2 pr-4">
        <h3 className={cn('font-medium text-foreground', compact ? 'text-sm' : 'text-base')}>
          {title}
        </h3>
      </div>

      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-muted">
        <span>{STATUS_LABEL[status]}</span>
        <span
          className={cn(
            'rounded-full px-1.5 py-0.5 text-[11px] font-medium',
            PRIORITY_PILL[priorityLevel]
          )}
        >
          {PRIORITY_LABEL[priorityLevel]}
        </span>
        {subtaskCount > 0 && (
          <span className="text-muted">
            {doneCount}/{subtaskCount} done
          </span>
        )}
      </div>

      {tags.length > 0 && !compact && (
        <ul className="mt-2 flex flex-wrap gap-1">
          {tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full bg-surface-muted px-2 py-0.5 text-xs text-muted"
            >
              #{tag}
            </li>
          ))}
        </ul>
      )}

      {priorityNotes && !compact && (
        <div
          className="mt-2 text-xs text-muted italic"
          dangerouslySetInnerHTML={{ __html: priorityNotes }}
        />
      )}

      <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
        {assignee ? (
          <span
            title={assignee.name}
            className={cn(
              'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-surface ring-2 ring-surface',
              AVATAR_BG[assignee.avatarColor]
            )}
          >
            {initials(assignee.name)}
          </span>
        ) : (
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-muted text-xs text-muted ring-2 ring-surface">
            ?
          </span>
        )}
        <div className="min-w-0 flex-1">
          <UserAssignSelect taskId={id} assigneeId={assigneeId} />
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1">
        <button
          type="button"
          disabled={!prevStatus}
          aria-label="Move to previous column"
          title="Move to previous column"
          onClick={() => prevStatus && moveTask(id, prevStatus)}
          className="flex h-7 w-7 items-center justify-center rounded-md border border-border text-muted transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
        >
          <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5" aria-hidden>
            <path d="M12 15l-5-5 5-5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          disabled={!nextStatus}
          aria-label="Move to next column"
          title="Move to next column"
          onClick={() => nextStatus && moveTask(id, nextStatus)}
          className="flex h-7 w-7 items-center justify-center rounded-md border border-border text-muted transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
        >
          <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5" aria-hidden>
            <path d="M8 5l5 5-5 5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => setEditing((prev) => !prev)}
          className="ml-auto rounded-md border border-border px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:border-primary hover:text-primary"
        >
          {editing ? 'Close' : 'Edit'}
        </button>
        <button
          type="button"
          onClick={() => deleteTask(id)}
          className="rounded-md border border-border px-2.5 py-1 text-xs font-medium text-error transition-colors hover:border-error hover:bg-error/5"
        >
          Delete
        </button>
      </div>

      {/* Mounted only while editing so idle cards don't subscribe to nested
          priority/subtask state. */}
      {editing && <PriorityEditor taskId={id} />}
    </article>
  );
});
