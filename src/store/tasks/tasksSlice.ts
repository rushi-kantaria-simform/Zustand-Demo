import type { StateCreator } from 'zustand';

import type { BoundState } from '@/store/useBoundStore';
import type { PriorityLevel, TaskStatus } from '@/types';

import { INITIAL_TASKS, type TasksById } from './types';

// --- Topic 3: Slicing the store into smaller stores ---
// This is one of three StateCreator-typed slices combined into a single store
// in useBoundStore.ts. Its interface (state + actions) is exported and later
// intersected with the other slices' interfaces.
export interface TasksSlice {
  tasks: TasksById;

  // CRUD
  addTask: (title: string, status: TaskStatus) => void;
  deleteTask: (taskId: string) => void;
  moveTask: (taskId: string, status: TaskStatus) => void;

  // Cross-store helper (see Topic 4 orchestration in UserAssignSelect.tsx)
  setTaskAssignee: (taskId: string, userId: string | null) => void;

  // Nested updates (immer)
  updateTaskPriority: (taskId: string, level: PriorityLevel, notes: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
}

// The mutator tuple `[['zustand/immer', never]]` tells TypeScript that `set`
// here is the immer-flavoured setter (it accepts a mutating recipe). The
// persist middleware wraps this from the outside and does not change the
// slice's `set` signature, so it is intentionally absent from the tuple.
export const createTasksSlice: StateCreator<
  BoundState,
  [['zustand/immer', never]],
  [],
  TasksSlice
> = (set) => ({
  tasks: INITIAL_TASKS,

  addTask: (title, status) =>
    set((state) => {
      const id = `task-${crypto.randomUUID()}`;
      state.tasks[id] = {
        id,
        title,
        status,
        tags: [],
        assigneeId: null,
        metadata: { priority: { level: 'medium', notes: '' }, subtasks: [] },
      };
    }),

  deleteTask: (taskId) =>
    set((state) => {
      delete state.tasks[taskId];
    }),

  moveTask: (taskId, status) =>
    set((state) => {
      const task = state.tasks[taskId];
      if (task) task.status = status;
    }),

  setTaskAssignee: (taskId, userId) =>
    set((state) => {
      const task = state.tasks[taskId];
      if (task) task.assigneeId = userId;
    }),

  // --- Topic 1: Deeply nested update with immer ---
  // With the immer middleware, we "mutate" deeply nested state directly inside
  // set() and immer produces the correct immutable copy under the hood. Compare
  // this with the manual spread-based merging in uiSlice.ts (Topic 6).
  updateTaskPriority: (taskId, level, notes) =>
    set((state) => {
      const task = state.tasks[taskId];
      if (!task) return;
      task.metadata.priority.level = level; // nested 3 levels deep — no spreading
      task.metadata.priority.notes = notes;
    }),

  toggleSubtask: (taskId, subtaskId) =>
    set((state) => {
      const task = state.tasks[taskId];
      const subtask = task?.metadata.subtasks.find((s) => s.id === subtaskId);
      if (subtask) subtask.done = !subtask.done; // mutate array element in place
    }),
});
