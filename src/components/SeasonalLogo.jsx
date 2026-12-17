import { IS_CHRISTMAS_THEME } from "../config/seasonalTheme";

function SeasonalLogo({
  heightClass = "h-8",
  imgClassName = "",
  className = "",
}) {
  return (
    <span className={`relative inline-flex items-center shrink-0 ${className}`.trim()}>
      {IS_CHRISTMAS_THEME ? (
        <svg
          viewBox="0 0 36 28"
          className="pointer-events-none absolute -top-[28%] left-[65%] z-10 w-[28%] h-auto -rotate-6 drop-shadow-sm"
          aria-hidden="true"
        >
          {/* Decorative Santa Cap */}
          <path
            d="M5 20 C7 10, 17 4, 29 9 C24 12, 22 16, 22 20 Z"
            fill="#dc2626"
            stroke="#991b1b"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <rect
            x="3"
            y="18.5"
            width="21"
            height="5"
            rx="2.5"
            fill="#ffffff"
            stroke="#e2e8f0"
            strokeWidth="1.2"
          />
          <circle
            cx="30"
            cy="10"
            r="3"
            fill="#ffffff"
            stroke="#e2e8f0"
            strokeWidth="1.2"
          />
        </svg>
      ) : null}
      <img
        src="/logo.png"
        alt="Sauda Book"
        className={`${heightClass} w-auto object-contain dark:hidden ${imgClassName}`.trim()}
      />
      <img
        src="/logo-dark.png"
        alt="Sauda Book"
        className={`${heightClass} w-auto object-contain hidden dark:block ${imgClassName}`.trim()}
      />
    </span>
  );
}

export default SeasonalLogo;
