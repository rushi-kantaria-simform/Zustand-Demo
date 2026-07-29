/** Tiny className combiner (clsx-style) — keeps repeated conditional class
 *  logic readable without pulling in an extra dependency. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
