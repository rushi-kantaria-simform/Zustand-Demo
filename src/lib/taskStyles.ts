import type { AvatarColor, PriorityLevel, TaskStatus } from '@/types';

// All classes below are written as complete literal strings (never built by
// concatenation) so the Tailwind v4 compiler can see and generate them. Every
// color resolves to a token declared in the @theme block in globals.css — no
// hardcoded palette utilities anywhere.

export const AVATAR_BG: Record<AvatarColor, string> = {
  sky: 'bg-avatar-sky',
  rose: 'bg-avatar-rose',
  amber: 'bg-avatar-amber',
  violet: 'bg-avatar-violet',
  emerald: 'bg-avatar-emerald',
  orange: 'bg-avatar-orange',
};

/** Colored left border by priority (styling requirement). */
export const PRIORITY_BORDER: Record<PriorityLevel, string> = {
  low: 'border-l-priority-low',
  medium: 'border-l-priority-medium',
  high: 'border-l-priority-high',
};

export const PRIORITY_BG: Record<PriorityLevel, string> = {
  low: 'bg-priority-low',
  medium: 'bg-priority-medium',
  high: 'bg-priority-high',
};

/** Soft "pill" treatment (tinted background + matching text) for priority
 *  badges — opacity modifiers on our own tokens, still theme-only per
 *  CLAUDE.md. */
export const PRIORITY_PILL: Record<PriorityLevel, string> = {
  low: 'bg-priority-low/10 text-priority-low',
  medium: 'bg-priority-medium/10 text-priority-medium',
  high: 'bg-priority-high/10 text-priority-high',
};

export const PRIORITY_LABEL: Record<PriorityLevel, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export const STATUS_DOT: Record<TaskStatus, string> = {
  todo: 'bg-status-todo',
  'in-progress': 'bg-status-in-progress',
  done: 'bg-status-done',
};

/** Soft pill treatment for the column header accent bar. */
export const STATUS_PILL: Record<TaskStatus, string> = {
  todo: 'bg-status-todo/10 text-status-todo',
  'in-progress': 'bg-status-in-progress/10 text-status-in-progress',
  done: 'bg-status-done/10 text-status-done',
};

/** Top accent bar per column, shown as a 1px colored rule under the header. */
export const STATUS_ACCENT: Record<TaskStatus, string> = {
  todo: 'bg-status-todo',
  'in-progress': 'bg-status-in-progress',
  done: 'bg-status-done',
};

export const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  done: 'Done',
};
