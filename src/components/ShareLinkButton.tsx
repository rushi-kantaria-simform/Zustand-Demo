'use client';

import { useState } from 'react';

export function ShareLinkButton() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    // --- Topic 12: a shareable link built from URL-hash state ---
    // The UI slice persists to location.hash (see hashStorage.ts), so the
    // current URL already encodes the active filters, sort, and view mode.
    // Copying window.location.href gives a teammate the exact same board view.
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable (e.g. insecure context) — silently ignore.
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium shadow-sm transition-colors ${
        copied ? 'bg-green-500 text-white' : 'bg-primary text-surface hover:bg-primary-hover'
      }`}
    >
      {copied ? (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden>
          <path
            d="M4 10.5l3.5 3.5L16 5.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden>
          <path
            d="M8 12a3.5 3.5 0 0 0 5 3l2-2a3.5 3.5 0 0 0-5-5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M12 8a3.5 3.5 0 0 0-5-3l-2 2a3.5 3.5 0 0 0 5 5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      )}
      {copied ? 'Copied!' : 'Copy shareable link'}
    </button>
  );
}
