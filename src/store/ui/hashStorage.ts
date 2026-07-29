import type { StateStorage } from 'zustand/middleware';

// --- Topic 12: Connect State with URL Hash ---
// A custom StateStorage that reads/writes persisted values to the URL hash as
// `#<key>=<json>` pairs (via URLSearchParams). Combined with
// createJSONStorage(() => hashStorage) it makes the UI slice shareable by link.
//
// SSR safety: every window/location access is guarded so this never runs on the
// server. The persist config that uses it also sets `skipHydration: true` and
// the app gates filter-dependent UI behind useHasHydrated() (see the hook),
// which together prevent React hydration mismatches.
//
// Note on double-encoding: createJSONStorage already JSON.stringifies the value
// before calling setItem, and JSON.parses the string returned by getItem. We
// add one more stringify/parse layer so the value survives being embedded as a
// single URLSearchParams entry. The two layers are balanced by design.
export const hashStorage: StateStorage = {
  getItem: (key) => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.hash.slice(1));
    const stored = params.get(key);
    if (!stored) return null;
    return JSON.parse(stored) as string;
  },

  setItem: (key, newValue) => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.hash.slice(1));
    params.set(key, JSON.stringify(newValue));
    // replaceState (not `location.hash =`) so typing in a filter doesn't spam
    // browser history or trigger a hashchange navigation.
    const url = new URL(window.location.href);
    url.hash = params.toString();
    window.history.replaceState(null, '', url);
  },

  removeItem: (key) => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.hash.slice(1));
    params.delete(key);
    const url = new URL(window.location.href);
    url.hash = params.toString();
    window.history.replaceState(null, '', url);
  },
};

// --- URL-hash (de)serialization for Set / Map state ---
// GOTCHA: Sets and Maps are NOT JSON-serializable — JSON.stringify(new Set(['a']))
// produces "{}", silently dropping every element. Zustand's persist runs the
// persisted slice through JSON, so any Set/Map in it (here: tagsSlice.activeTags)
// must be (de)serialized by hand. We tag such values on write and reconstruct
// them on read, then hand this pair to
// createJSONStorage(() => hashStorage, { replacer, reviver }) in useBoundStore.
// (This also covers Map, so a future persisted Map — e.g. from useUserStore —
// round-trips too.)
type TaggedCollection = { __type: 'Set' | 'Map'; value: unknown[] };

function isTagged(value: unknown, type: TaggedCollection['__type']): value is TaggedCollection {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as { __type?: unknown }).__type === type &&
    Array.isArray((value as { value?: unknown }).value)
  );
}

export function hashReplacer(_key: string, value: unknown): unknown {
  if (value instanceof Set) return { __type: 'Set', value: [...value] };
  if (value instanceof Map) return { __type: 'Map', value: [...value.entries()] };
  return value;
}

export function hashReviver(_key: string, value: unknown): unknown {
  if (isTagged(value, 'Set')) return new Set(value.value);
  if (isTagged(value, 'Map')) return new Map(value.value as [unknown, unknown][]);
  return value;
}
