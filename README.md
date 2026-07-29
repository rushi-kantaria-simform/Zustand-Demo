# Zustand Demo — Team Task Board

A heavily-commented reference app for learning [Zustand](https://github.com/pmndrs/zustand) v5 inside a real Next.js App Router codebase.

The UI is a small Kanban task board — tasks, tags, assignees, search, sort, view modes, column toggles. The board is only the vehicle: the point is the **store architecture** behind it. Every pattern is marked in the source with a `--- Topic N ---` comment, so the code reads as a tutorial you can jump around in.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Other scripts: `npm run build`, `npm start`, `npm run lint`.

## Stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) + React 19 |
| Language | TypeScript 5 (strict, no `any` in store code) |
| State | Zustand 5 with `immer` + `persist` middleware |
| Devtools | `simple-zustand-devtools` (mounted in development only) |
| Styling | Tailwind CSS 4, `@theme` color tokens only |

## The 13 Topics

| # | Topic | Where to look |
| --- | --- | --- |
| 1 | Deeply nested updates with `immer` | [tasksSlice.ts](src/store/tasks/tasksSlice.ts), [PriorityEditor.tsx](src/components/PriorityEditor.tsx) |
| 2 | Working with **no** store actions (direct `setState`) | [ExternalActionDemo.tsx](src/components/ExternalActionDemo.tsx) |
| 3 | Slicing one bound store into independent slices | [useBoundStore.ts](src/store/useBoundStore.ts), [tasksSlice.ts](src/store/tasks/tasksSlice.ts), [uiSlice.ts](src/store/ui/uiSlice.ts), [tagsSlice.ts](src/store/tags/tagsSlice.ts) |
| 4 | Updating multiple stores from one handler | [UserAssignSelect.tsx](src/components/UserAssignSelect.tsx) |
| 5 | `persist` middleware — why composition order matters, and `partialize` | [useBoundStore.ts](src/store/useBoundStore.ts) |
| 6 | Manual immutable merging (spread, **no** immer) for contrast | [uiSlice.ts](src/store/ui/uiSlice.ts) |
| 7 | Reading `Map` state | [useUserStore.ts](src/store/users/useUserStore.ts), [TaskCard.tsx](src/components/TaskCard.tsx) |
| 8 | Updating a `Map` immutably | [useUserStore.ts](src/store/users/useUserStore.ts) |
| 9 | Reading `Set` state | [tagsSlice.ts](src/store/tags/tagsSlice.ts), [TagFilterBar.tsx](src/components/TagFilterBar.tsx) |
| 10 | Updating a `Set` immutably | [tagsSlice.ts](src/store/tags/tagsSlice.ts), [TagFilterBar.tsx](src/components/TagFilterBar.tsx) |
| 11 | Preventing re-renders with `useShallow` (live render-count badge) | [TaskCard.tsx](src/components/TaskCard.tsx) |
| 12 | Persisting state to the **URL hash** + SSR-safe hydration + share links | [hashStorage.ts](src/store/ui/hashStorage.ts), [useHasHydrated.ts](src/hooks/useHasHydrated.ts), [ShareLinkButton.tsx](src/components/ShareLinkButton.tsx) |
| 13 | Auto-generating selector hooks (`useAppStore.use.tasks()`) | [createSelectors.ts](src/lib/createSelectors.ts), [selectors.ts](src/store/selectors.ts) |

## Store Architecture

```
src/store/
├── useBoundStore.ts      # create()( persist( persist( immer(...) ) ) ) — 3 slices combined
├── selectors.ts          # createSelectors() wrappers → useAppStore / useAppUserStore
├── tasks/tasksSlice.ts   # tasks keyed by id, immer-based nested updates
├── ui/uiSlice.ts         # search / sort / viewMode / columnVisibility (manual merging)
├── ui/hashStorage.ts     # custom StateStorage backed by the URL hash
├── tags/tagsSlice.ts     # activeTags as a Set
└── users/useUserStore.ts # a SEPARATE store, users as a Map (for Topic 4 + 7/8)
```

Three things are deliberate and worth reading the comments for:

- **Middleware order.** `immer` is innermost, so the `set()` every slice receives accepts a mutating recipe. Flipping to `immer(persist(...))` would silently break the draft-based updates.
- **Two `persist` layers, two storages.** The inner layer sends `tasks` to `localStorage` (`task-board:data`); the outer layer sends UI preferences to the URL hash (`task-board:ui`), each scoped by its own `partialize`.
- **Hash persistence is SSR-safe.** The hash layer sets `skipHydration: true`; [useHasHydrated.ts](src/hooks/useHasHydrated.ts) rehydrates it on the client via `useSyncExternalStore` (server snapshot `false`, client snapshot `persist.hasHydrated()`), so there is no hydration mismatch and no `setState`-in-effect. `Set` values survive JSON through the custom `replacer`/`reviver` in [hashStorage.ts](src/store/ui/hashStorage.ts).

A second store (`useUserStore`) exists purely so cross-store orchestration is demonstrable: assigning a task writes to `useBoundStore` **and** bumps the assignee's workload in `useUserStore` within one handler.

## Things to Try in the App

- Toggle tag filters, type a search, change sort/view — then look at the URL: your UI state is in the hash. Hit **Share link** and open it in a new tab.
- Reload the page: tasks persist via `localStorage`, filters via the hash, and `activeTags` intentionally does not persist to `localStorage`.
- Watch the render-count badge on each card while editing an unrelated task — that's `useShallow` (Topic 11) doing its job.
- Press **Escalate all to high** / **Reset view** to see direct `setState()` from a component (Topic 2), including why it's a prototyping tool rather than a production pattern.

## Conventions

- Color is defined once in the `@theme` block of [globals.css](src/app/globals.css) and consumed only through Tailwind token utilities (`bg-primary`, `text-muted`, `border-border`). No hardcoded palette classes, no inline `style={{...}}` — see [CLAUDE.md](CLAUDE.md).
- The domain model in [src/types/index.ts](src/types/index.ts) is framework-agnostic; no Zustand or React types leak into it.
- Raw stores stay exported alongside the `.use` selector wrappers, because imperative access (`getState`, `setState`, `persist.rehydrate`) isn't covered by generated hooks.
