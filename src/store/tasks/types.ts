import type { Task } from '@/types';

/** Tasks are stored keyed by id for O(1) lookup inside the store. */
export type TasksById = Record<string, Task>;

/** Seed board used on first load (before persist rehydrates any saved state). */
export const INITIAL_TASKS: TasksById = {
  'task-1': {
    id: 'task-1',
    title: 'Design onboarding flow',
    status: 'todo',
    tags: ['design', 'ux'],
    assigneeId: 'user-1',
    metadata: {
      priority: { level: 'high', notes: 'Blocks the Q3 launch.' },
      subtasks: [
        { id: 'st-1', label: 'Wireframes', done: true },
        { id: 'st-2', label: 'Hi-fi mockups', done: false },
      ],
    },
  },
  'task-2': {
    id: 'task-2',
    title: 'Set up CI pipeline',
    status: 'in-progress',
    tags: ['devops', 'infra'],
    assigneeId: 'user-2',
    metadata: {
      priority: { level: 'medium', notes: 'Use the shared runners.' },
      subtasks: [{ id: 'st-3', label: 'Cache deps', done: false }],
    },
  },
  'task-3': {
    id: 'task-3',
    title: 'Write API docs',
    status: 'todo',
    tags: ['docs', 'backend'],
    assigneeId: null,
    metadata: {
      priority: { level: 'low', notes: '' },
      subtasks: [],
    },
  },
  'task-4': {
    id: 'task-4',
    title: 'Fix flaky checkout test',
    status: 'in-progress',
    tags: ['bug', 'backend'],
    assigneeId: 'user-3',
    metadata: {
      priority: { level: 'high', notes: 'Fails ~1 in 5 runs.' },
      subtasks: [
        { id: 'st-4', label: 'Reproduce locally', done: true },
        { id: 'st-5', label: 'Add retry guard', done: false },
      ],
    },
  },
  'task-5': {
    id: 'task-5',
    title: 'Ship dark mode',
    status: 'done',
    tags: ['design', 'ux'],
    assigneeId: 'user-1',
    metadata: {
      priority: { level: 'medium', notes: 'Respect prefers-color-scheme.' },
      subtasks: [{ id: 'st-6', label: 'Token audit', done: true }],
    },
  },
};
