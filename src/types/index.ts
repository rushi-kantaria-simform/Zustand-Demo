/**
 * Shared domain model for the Team Task Board.
 * Kept framework-agnostic — no Zustand or React types leak in here.
 */

export type TaskStatus = 'todo' | 'in-progress' | 'done';

export type PriorityLevel = 'low' | 'medium' | 'high';

/** Fixed palette keys — map to `--color-avatar-*` tokens via a class lookup,
 *  which lets us render user colors without ever using an inline style. */
export type AvatarColor = 'sky' | 'rose' | 'amber' | 'violet' | 'emerald' | 'orange';

export interface Subtask {
  id: string;
  label: string;
  done: boolean;
}

export interface TaskPriority {
  level: PriorityLevel;
  notes: string;
}

export interface TaskMetadata {
  priority: TaskPriority;
  subtasks: Subtask[];
}

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  tags: string[];
  assigneeId: string | null;
  metadata: TaskMetadata;
}

export interface User {
  id: string;
  name: string;
  avatarColor: AvatarColor;
  workload: number;
}

/** UI-slice value types (shared so components can type their props). */
export type SortBy = 'priority' | 'title' | 'none';
export type ViewMode = 'comfortable' | 'compact';

/** The three Kanban columns, in display order. */
export const TASK_STATUSES: readonly TaskStatus[] = ['todo', 'in-progress', 'done'];

export const PRIORITY_ORDER: Record<PriorityLevel, number> = {
  high: 0,
  medium: 1,
  low: 2,
};
