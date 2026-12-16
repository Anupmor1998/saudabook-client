export const SEASONAL_THEME = String(process.env.SEASONAL_THEME || "")
  .trim()
  .toLowerCase();

export const IS_CHRISTMAS_THEME = SEASONAL_THEME === "christmas";
export const CHRISTMAS_BANNER_DISMISSED_KEY = "saudabook_xmas_banner_dismissed_2026";
