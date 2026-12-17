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
          viewBox="0 0 64 26"
          className="pointer-events-none absolute -top-[24%] left-[65%] z-10 w-[30%] h-auto -rotate-3 drop-shadow-sm"
          aria-hidden="true"
        >
          {/* Decorative Santa Cap fitted to rest on top of "Book" */}
          <path
            d="M8 19 C14 5, 36 1, 56 11 C49 12, 47 16, 47 19 Z"
            fill="#dc2626"
            stroke="#991b1b"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M6 18 Q27 21 48 18"
            fill="none"
            stroke="#ffffff"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d="M6 18 Q27 21 48 18"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <circle
            cx="57"
            cy="12"
            r="3.8"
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
