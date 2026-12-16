import { IS_CHRISTMAS_THEME } from "../config/seasonalTheme";

const SNOWFLAKES = [
  { id: 1, left: "4%", size: 12, duration: "13s", delay: "-2s", opacity: 0.35 },
  { id: 2, left: "11%", size: 16, duration: "16s", delay: "-9s", opacity: 0.25 },
  { id: 3, left: "19%", size: 10, duration: "12s", delay: "-5s", opacity: 0.4 },
  { id: 4, left: "27%", size: 14, duration: "18s", delay: "-11s", opacity: 0.28 },
  { id: 5, left: "36%", size: 11, duration: "14s", delay: "-4s", opacity: 0.32 },
  { id: 6, left: "45%", size: 15, duration: "17s", delay: "-13s", opacity: 0.24 },
  { id: 7, left: "54%", size: 10, duration: "11.5s", delay: "-1s", opacity: 0.38 },
  { id: 8, left: "63%", size: 14, duration: "15.5s", delay: "-7s", opacity: 0.3 },
  { id: 9, left: "72%", size: 12, duration: "13.5s", delay: "-10s", opacity: 0.34 },
  { id: 10, left: "81%", size: 16, duration: "19s", delay: "-6s", opacity: 0.26 },
  { id: 11, left: "89%", size: 11, duration: "12.5s", delay: "-3s", opacity: 0.36 },
  { id: 12, left: "95%", size: 13, duration: "16.5s", delay: "-8s", opacity: 0.28 },
];

function ChristmasAtmosphere() {
  if (!IS_CHRISTMAS_THEME) {
    return null;
  }

  return (
    <div
      className="christmas-snow-layer pointer-events-none fixed inset-0 z-10 overflow-hidden"
      aria-hidden="true"
    >
      {SNOWFLAKES.map((flake) => (
        <svg
          key={flake.id}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="christmas-snowflake"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
            opacity: flake.opacity,
          }}
        >
          <line x1="12" y1="2" x2="12" y2="22" />
          <line x1="3.34" y1="7" x2="20.66" y2="17" />
          <line x1="20.66" y1="7" x2="3.34" y2="17" />
          <polyline points="9.5 4.5 12 7 14.5 4.5" />
          <polyline points="9.5 19.5 12 17 14.5 19.5" />
        </svg>
      ))}
    </div>
  );
}

export default ChristmasAtmosphere;
