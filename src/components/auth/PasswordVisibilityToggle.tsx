interface PasswordVisibilityToggleProps {
  visible: boolean;
  onToggle: () => void;
  targetLabel: string;
}

export function PasswordVisibilityToggle({
  visible,
  onToggle,
  targetLabel,
}: PasswordVisibilityToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={visible ? `Hide ${targetLabel}` : `Show ${targetLabel}`}
      aria-pressed={visible}
      className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted transition-colors hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
    >
      {visible ? (
        <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5" aria-hidden>
          <path
            d="M3 3l14 14M8.5 8.6a2 2 0 002.8 2.8M6.3 6.4C4.4 7.6 3 9.5 3 10c0 1 3 5.5 7 5.5 1.3 0 2.5-.4 3.5-1M13.8 13.9c1.7-1.2 3.2-3 3.2-3.9 0-.5-1.4-3-3.9-4.4C11.7 4.7 10.4 4.5 9 4.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5" aria-hidden>
          <path
            d="M3 10c0-1 3-5.5 7-5.5s7 4.5 7 5.5-3 5.5-7 5.5-7-4.5-7-5.5z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="10" cy="10" r="2" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      )}
    </button>
  );
}
