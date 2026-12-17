import { useState } from "react";
import {
  CHRISTMAS_BANNER_DISMISSED_KEY,
  IS_CHRISTMAS_THEME,
} from "../config/seasonalTheme";

const MARQUEE_ITEMS = [
  {
    id: "greeting",
    text: "Merry Christmas & Happy Holidays from Sauda Book",
    icon: "tree",
  },
  {
    id: "wishes",
    text: "Wishing your textile trade a joyful, bright & prosperous festive season",
    icon: "star",
  },
  {
    id: "newyear",
    text: "Warm wishes for smooth settlements, growing orders & success ahead",
    icon: "gift",
  },
];

const BULB_COLORS = ["#fde047", "#f87171", "#4ade80", "#fbbf24", "#60a5fa"];

function FestiveIcon({ type }) {
  if (type === "star") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4 shrink-0 text-amber-200"
        aria-hidden="true"
      >
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    );
  }
  if (type === "gift") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4 shrink-0 text-emerald-200"
        aria-hidden="true"
      >
        <polyline points="20 12 20 22 4 22 4 12" />
        <rect x="2" y="7" width="20" height="5" />
        <line x1="12" y1="22" x2="12" y2="7" />
        <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
        <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 shrink-0 text-amber-200"
      aria-hidden="true"
    >
      <polygon points="12 2 6 10 10 10 5 17 19 17 14 10 18 10 12 2" />
      <line x1="12" y1="17" x2="12" y2="22" />
      <line x1="9" y1="22" x2="15" y2="22" />
    </svg>
  );
}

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
    <div className="christmas-banner mb-4 relative overflow-hidden rounded-xl border border-amber-400/50 bg-gradient-to-r from-emerald-800 via-red-700 to-amber-700 text-white shadow-md">
      <div className="christmas-garland-bar absolute inset-x-0 top-0 h-[3px]" />

      {/* Twinkling string lights */}
      <div
        className="pointer-events-none flex items-center justify-around px-4 pt-1.5 opacity-90"
        aria-hidden="true"
      >
        {Array.from({ length: 18 }).map((_, idx) => {
          const color = BULB_COLORS[idx % BULB_COLORS.length];
          return (
            <span
              key={idx}
              className="christmas-bulb h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor: color,
                boxShadow: `0 0 6px ${color}`,
                animationDelay: `${(idx % 4) * 0.35}s`,
              }}
            />
          );
        })}
      </div>

      <div className="flex items-center gap-2.5 px-3 py-2">
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-100 backdrop-blur-sm">
          <FestiveIcon type="tree" />
          <span className="hidden sm:inline">Season&apos;s Greetings</span>
        </span>

        {/* Smooth infinite marquee */}
        <div className="relative flex-1 overflow-hidden">
          <div className="christmas-marquee-track items-center gap-8 text-xs sm:text-sm font-semibold tracking-wide">
            {[0, 1].map((dupIndex) => (
              <div key={dupIndex} className="flex shrink-0 items-center gap-8 pr-8">
                {MARQUEE_ITEMS.map((item) => (
                  <span key={`${dupIndex}-${item.id}`} className="inline-flex items-center gap-2 whitespace-nowrap">
                    <FestiveIcon type={item.icon} />
                    <span>{item.text}</span>
                    <span className="ml-2 h-1.5 w-1.5 rounded-full bg-amber-300/80" aria-hidden="true" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          className="shrink-0 rounded-lg p-1 text-white/80 transition hover:bg-white/15 hover:text-white"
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
