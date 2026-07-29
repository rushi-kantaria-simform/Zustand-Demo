'use client';

import { useShallow } from 'zustand/react/shallow';

import { cn } from '@/lib/cn';
import { PRIORITY_BG, PRIORITY_LABEL } from '@/lib/taskStyles';
import { useBoundStore } from '@/store/useBoundStore';
import type { PriorityLevel, Subtask } from '@/types';

const LEVELS: readonly PriorityLevel[] = ['low', 'medium', 'high'];
const EMPTY_SUBTASKS: Subtask[] = [];

interface PriorityEditorProps {
  taskId: string;
}

export function PriorityEditor({ taskId }: PriorityEditorProps) {
  // Select just this task's nested priority + subtasks. Immer keeps unrelated
  // references stable, so useShallow only re-renders this editor when the
  // fields it actually reads change.
  const { level, notes, subtasks } = useBoundStore(
    useShallow((s) => {
      const task = s.tasks[taskId];
      return {
        level: task?.metadata.priority.level ?? 'medium',
        notes: task?.metadata.priority.notes ?? '',
        subtasks: task?.metadata.subtasks ?? EMPTY_SUBTASKS,
      };
    })
  );

  // --- Topic 1: Deeply nested update with immer ---
  // These actions "mutate" task.metadata.priority.* and subtasks[i].done deep
  // inside the store via immer drafts — no manual spreading of the nested tree.
  const updateTaskPriority = useBoundStore((s) => s.updateTaskPriority);
  const toggleSubtask = useBoundStore((s) => s.toggleSubtask);

  return (
    <div className="mt-3 space-y-3 rounded-lg bg-surface-muted p-3">
      <div>
        <p className="mb-1.5 text-xs font-semibold tracking-wide text-muted uppercase">Priority</p>
        <div className="flex gap-1">
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => updateTaskPriority(taskId, lvl, notes)}
              className={cn(
                'rounded-md px-2 py-1 text-xs font-medium transition-colors',
                lvl === level
                  ? cn(PRIORITY_BG[lvl], 'text-surface shadow-sm')
                  : 'border border-border bg-surface text-muted hover:border-primary'
              )}
            >
              {PRIORITY_LABEL[lvl]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label
          className="mb-1.5 block text-xs font-semibold tracking-wide text-muted uppercase"
          htmlFor={`notes-${taskId}`}
        >
          Notes
        </label>
        <textarea
          id={`notes-${taskId}`}
          value={notes}
          onChange={(e) => updateTaskPriority(taskId, level, e.target.value)}
          rows={2}
          placeholder="Add a note…"
          className="w-full resize-none rounded-md border border-border bg-surface px-2 py-1.5 text-xs text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {subtasks.length > 0 && (
        <div>
          <p className="mb-1.5 text-xs font-semibold tracking-wide text-muted uppercase">
            Subtasks
          </p>
          <ul className="space-y-1">
            {subtasks.map((subtask) => (
              <li key={subtask.id}>
                <label className="flex items-center gap-2 text-xs text-foreground">
                  <input
                    type="checkbox"
                    checked={subtask.done}
                    onChange={() => toggleSubtask(taskId, subtask.id)}
                    className="accent-primary"
                  />
                  <span className={cn(subtask.done && 'text-muted line-through')}>
                    {subtask.label}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
