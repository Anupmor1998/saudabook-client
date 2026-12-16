import { IS_CHRISTMAS_THEME } from "../config/seasonalTheme";
import SeasonalLogo from "./SeasonalLogo";

function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="app-shell">
      <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center py-5 sm:py-8 md:px-6">
        <section className="auth-card relative overflow-hidden w-full max-w-xl">
          {IS_CHRISTMAS_THEME ? (
            <div className="christmas-garland-bar absolute inset-x-0 top-0 h-[3px]" />
          ) : null}
          <div className="mb-6 sm:mb-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <SeasonalLogo heightClass="h-10" />
              {IS_CHRISTMAS_THEME ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  >
                    <line x1="12" y1="2" x2="12" y2="22" />
                    <line x1="3.34" y1="7" x2="20.66" y2="17" />
                    <line x1="20.66" y1="7" x2="3.34" y2="17" />
                  </svg>
                  <span>Season&apos;s Greetings</span>
                </span>
              ) : null}
            </div>
            <h2 className="text-2xl font-semibold sm:text-3xl">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed muted-text">
              {subtitle}
            </p>
          </div>
          {children}

          <div className="mt-6 pt-4 border-t border-[var(--color-border)] flex items-center justify-between text-xs muted-text">
            <span>&copy; {new Date().getFullYear()} Sauda Book</span>
            <div className="flex items-center gap-3">
              <a href="/privacy" className="text-link">Privacy</a>
              <span>&bull;</span>
              <a href="/terms" className="text-link">Terms</a>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default AuthLayout;
