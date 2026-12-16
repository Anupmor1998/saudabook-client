import { useState } from "react";
import {
  CHRISTMAS_BANNER_DISMISSED_KEY,
  IS_CHRISTMAS_THEME,
} from "../config/seasonalTheme";

function ChristmasGreetingBanner() {
  const [dismissed, setDismissed] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem(CHRISTMAS_BANNER_DISMISSED_KEY) === "true";
    } catch {
      return false;
    }
  });

  if (!IS_CHRISTMAS_THEME || dismissed) {
    return null;
  }

  function handleDismiss() {
    setDismissed(true);
    try {
      localStorage.setItem(CHRISTMAS_BANNER_DISMISSED_KEY, "true");
    } catch {
      // ignore storage failure
    }
  }

  return (
    <div className="mb-4 relative overflow-hidden rounded-xl border border-emerald-600/30 bg-gradient-to-r from-emerald-500/10 via-surface to-red-500/10 px-3.5 py-2.5 shadow-sm">
      <div className="christmas-garland-bar absolute inset-x-0 top-0 h-[3px]" />
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 sm:items-center min-w-0">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-red-500/25 bg-red-500/10 text-red-600 dark:text-red-400">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 shrink-0"
              aria-hidden="true"
            >
              <polygon points="12 2 6 10 10 10 5 17 19 17 14 10 18 10 12 2" />
              <line x1="12" y1="17" x2="12" y2="22" />
              <line x1="9" y1="22" x2="15" y2="22" />
            </svg>
          </span>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold text-text">
              Merry Christmas &amp; Season&apos;s Greetings from Sauda Book
            </p>
            <p className="text-[11px] sm:text-xs muted-text">
              Wishing your textile trade and business a joyful, prosperous festive season.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          className="shrink-0 rounded-lg p-1 muted-text transition hover:bg-bg hover:text-text"
          aria-label="Dismiss festive banner"
          title="Dismiss"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4 shrink-0"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default ChristmasGreetingBanner;
