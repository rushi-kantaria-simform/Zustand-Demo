
## Package-Specific Guidelines

<!-- guidelines:tailwind -->
### Tailwind CSS

- Only reference color tokens defined in the `@theme` block (`bg-primary`, `text-background`, `text-error`) — never hardcoded utility colors (`bg-blue-500`, `text-white`).
- No `style={{...}}` — every visual concern goes through a `className`.
- Keep the `@theme` block as the single source of truth for color tokens; don't redefine colors in component-level CSS.
