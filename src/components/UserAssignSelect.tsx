'use client';

import { useBoundStore } from '@/store/useBoundStore';
import { useUserStore } from '@/store/users/useUserStore';

interface UserAssignSelectProps {
  taskId: string;
  assigneeId: string | null;
}

export function UserAssignSelect({ taskId, assigneeId }: UserAssignSelectProps) {
  // --- Topic 7: Reading a Map ---
  // Subscribe to the whole users Map to build the dropdown options.
  const usersById = useUserStore((s) => s.usersById);

  // Actions live in two DIFFERENT stores.
  const setTaskAssignee = useBoundStore((s) => s.setTaskAssignee);
  const incrementWorkload = useUserStore((s) => s.incrementWorkload);
  const decrementWorkload = useUserStore((s) => s.decrementWorkload);

  // --- Topic 4: Updating multiple stores in one handler ---
  // Assigning a task must (a) write the assignee onto the task in useBoundStore
  // and (b) adjust the affected users' workloads in the separate useUserStore.
  // We also decrement the previous assignee so re-assignment stays consistent.
  const handleAssign = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const nextId = event.target.value === '' ? null : event.target.value;
    if (nextId === assigneeId) return;

    setTaskAssignee(taskId, nextId); // store #1: useBoundStore
    if (assigneeId) decrementWorkload(assigneeId); // store #2: useUserStore
    if (nextId) incrementWorkload(nextId); // store #2: useUserStore
  };

  return (
    <label className="flex items-center gap-2 text-xs text-muted">
      <span className="shrink-0">Assignee</span>
      <select
        value={assigneeId ?? ''}
        onChange={handleAssign}
        className="min-w-0 flex-1 rounded-md border border-border bg-surface px-2 py-1 text-xs text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
      >
        <option value="">Unassigned</option>
        {[...usersById.values()].map((user) => (
          <option key={user.id} value={user.id}>
            {user.name} · {user.workload}
          </option>
        ))}
      </select>
    </label>
  );
}
