import { IS_CHRISTMAS_THEME } from "../config/seasonalTheme";

const SNOWFLAKES = [
  { id: 1, left: "3%", size: 14, duration: "12s", delay: "-2s", opacity: 0.55, kind: "flake" },
  { id: 2, left: "9%", size: 18, duration: "15s", delay: "-9s", opacity: 0.42, kind: "flake" },
  { id: 3, left: "15%", size: 8, duration: "10s", delay: "-5s", opacity: 0.5, kind: "dot" },
  { id: 4, left: "21%", size: 16, duration: "17s", delay: "-11s", opacity: 0.46, kind: "flake" },
  { id: 5, left: "28%", size: 13, duration: "13s", delay: "-4s", opacity: 0.52, kind: "flake" },
  { id: 6, left: "35%", size: 9, duration: "14s", delay: "-13s", opacity: 0.45, kind: "dot" },
  { id: 7, left: "42%", size: 12, duration: "11.5s", delay: "-1s", opacity: 0.58, kind: "flake" },
  { id: 8, left: "49%", size: 16, duration: "14.5s", delay: "-7s", opacity: 0.48, kind: "flake" },
  { id: 9, left: "56%", size: 7, duration: "12.5s", delay: "-10s", opacity: 0.54, kind: "dot" },
  { id: 10, left: "63%", size: 18, duration: "18s", delay: "-6s", opacity: 0.44, kind: "flake" },
  { id: 11, left: "70%", size: 12, duration: "12.5s", delay: "-3s", opacity: 0.56, kind: "flake" },
  { id: 12, left: "77%", size: 15, duration: "15.5s", delay: "-8s", opacity: 0.48, kind: "flake" },
  { id: 13, left: "84%", size: 8, duration: "13s", delay: "-12s", opacity: 0.45, kind: "dot" },
  { id: 14, left: "90%", size: 13, duration: "11.5s", delay: "-4.5s", opacity: 0.56, kind: "flake" },
  { id: 15, left: "96%", size: 16, duration: "16.5s", delay: "-9.5s", opacity: 0.46, kind: "flake" },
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
      {SNOWFLAKES.map((flake) =>
        flake.kind === "dot" ? (
          <span
            key={flake.id}
            className="christmas-snowflake rounded-full bg-current"
            style={{
              left: flake.left,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              animationDuration: flake.duration,
              animationDelay: flake.delay,
              opacity: flake.opacity,
            }}
          />
        ) : (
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
        ),
      )}
    </div>
  );
}

export default ChristmasAtmosphere;
