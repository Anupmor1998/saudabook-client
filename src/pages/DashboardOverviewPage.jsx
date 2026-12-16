import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getAnalytics, getDashboardSummary } from "../lib/api";
import AdBanner from "../components/AdBanner";
import { ADSENSE_CONFIG } from "../config/ads";
import { useAppSelector } from "../store/hooks";
import FeatureGateCard from "../components/FeatureGateCard";
import usePageTour from "../hooks/usePageTour";
import { getCurrentFinancialYearStart } from "../utils/financialYear";

const ANALYTICS_FY_STORAGE_KEY = "ledger_analytics_financial_year";

const RANK_COLORS = {
  1: "#F59E0B",
  2: "#94A3B8",
  3: "#D97706",
};

function formatCompactAmount(value) {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function getStoredFinancialYearStart() {
  if (typeof window === "undefined") {
    return "";
  }

  const storedValue = window.localStorage.getItem(ANALYTICS_FY_STORAGE_KEY);
  return storedValue || "";
}

function setStoredFinancialYearStart(value) {
  if (typeof window === "undefined") {
    return;
  }

  if (value) {
    window.localStorage.setItem(ANALYTICS_FY_STORAGE_KEY, String(value));
    return;
  }

  window.localStorage.removeItem(ANALYTICS_FY_STORAGE_KEY);
}

function EmptyChartState({ title, description }) {
  return (
    <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-bg px-4 py-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 text-accent">
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6 fill-none stroke-current stroke-2"
        >
          <path d="M4 19h16M6 16V8m6 8V5m6 11v-6" />
        </svg>
      </div>
      <h4 className="mt-3 text-sm font-semibold">{title}</h4>
      <p className="mt-1 max-w-sm text-xs muted-text">{description}</p>
    </div>
  );
}

function ChartLegend({ payload }) {
  if (!Array.isArray(payload) || payload.length === 0) {
    return null;
  }

  return (
    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs muted-text">
      {payload.map((item) => (
        <div key={item.value} className="flex items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 rounded-sm"
            style={{ backgroundColor: item.color }}
            aria-hidden="true"
          />
          <span>{item.value}</span>
        </div>
      ))}
    </div>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !Array.isArray(payload) || payload.length === 0) {
    return null;
  }

  return (
    <div className="rounded-xl border border-border bg-surface px-3 py-2 shadow-lg">
      <p className="text-xs font-semibold text-text">{label}</p>
      <div className="mt-1 space-y-1">
        {payload.map((item) => (
          <div
            key={item.dataKey || item.name}
            className="flex items-center gap-2 text-xs muted-text"
          >
            <span
              className="inline-block h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: item.color }}
              aria-hidden="true"
            />
            <span className="font-medium text-text">{item.name || "LOT"}:</span>
            <span>
              {item.dataKey === "commission"
                ? `Rs. ${formatCompactAmount(item.value)}`
                : formatCompactAmount(item.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function formatYAxisCurrency(value) {
  const num = Number(value || 0);
  if (num === 0) return "0";
  if (num >= 10000000) {
    return `Rs.${(num / 10000000).toFixed(1)}Cr`;
  }
  if (num >= 100000) {
    const val = (num / 100000).toFixed(num % 100000 === 0 ? 0 : 1);
    return `Rs.${val}L`;
  }
  if (num >= 1000) {
    const val = (num / 1000).toFixed(num % 1000 === 0 ? 0 : 1);
    return `Rs.${val}k`;
  }
  return `Rs.${num}`;
}

function CommissionTooltip({ active, payload, label }) {
  if (!active || !Array.isArray(payload) || payload.length === 0) {
    return null;
  }

  const data = payload[0]?.payload || {};

  return (
    <div className="rounded-xl border border-border bg-surface px-3 py-2 shadow-lg">
      <p className="text-xs font-semibold text-text">{label}</p>
      <div className="mt-1.5 space-y-1 text-xs">
        <div className="flex items-center justify-between gap-4">
          <span className="muted-text">Commission:</span>
          <span className="font-semibold text-accent">
            Rs. {formatCompactAmount(data.commission)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="muted-text">Orders:</span>
          <span className="font-medium text-text">{data.orders || 0}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="muted-text">Total LOT:</span>
          <span className="font-medium text-text">
            {formatCompactAmount(data.lot)}
          </span>
        </div>
      </div>
    </div>
  );
}

function RankBadge({ rank }) {
  const isTop3 = rank <= 3;
  const bgColor = RANK_COLORS[rank] || "transparent";

  if (isTop3) {
    return (
      <span
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-sm"
        style={{ backgroundColor: bgColor }}
      >
        #{rank}
      </span>
    );
  }

  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center text-xs font-semibold muted-text">
      #{rank}
    </span>
  );
}

function PartyLeaderboard({
  title,
  parties,
  availableMonths,
  selectedPeriod,
  onPeriodChange,
  loading,
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-border bg-surface p-3.5 sm:p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-semibold">{title}</h3>
          <p className="text-xs muted-text">Top 10 by LOT volume</p>
        </div>

        <select
          className="form-input py-1.5 px-3 text-xs w-full sm:w-auto sm:max-w-[14rem]"
          value={selectedPeriod}
          onChange={(e) => onPeriodChange(e.target.value)}
          disabled={loading || availableMonths.length === 0}
        >
          {availableMonths.map((m) => (
            <option key={m.key} value={m.key}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4">
        {loading ? (
          <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-border text-sm muted-text">
            Loading...
          </div>
        ) : !parties || parties.length === 0 ? (
          <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-bg px-4 py-6 text-center">
            <h4 className="text-sm font-semibold">No data for this period</h4>
            <p className="mt-1 text-xs muted-text">
              No orders were recorded for the selected month/year.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-hidden rounded-lg border border-border md:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-bg text-xs uppercase tracking-wide muted-text">
                    <th className="px-3 py-2.5 text-left w-12">#</th>
                    <th className="px-3 py-2.5 text-left">Firm Name</th>
                    <th className="px-3 py-2.5 text-left">Name</th>
                    <th className="px-3 py-2.5 text-right">LOT</th>
                    <th className="px-3 py-2.5 text-right">Orders</th>
                    <th className="px-3 py-2.5 text-right">Commission</th>
                  </tr>
                </thead>
                <tbody>
                  {parties.map((party) => (
                    <tr
                      key={party.id}
                      className="border-b border-border transition-colors hover:bg-bg/50 last:border-b-0"
                    >
                      <td className="px-3 py-2">
                        <RankBadge rank={party.rank} />
                      </td>
                      <td className="px-3 py-2 font-medium">
                        {party.firmName || "-"}
                      </td>
                      <td className="px-3 py-2 muted-text">
                        {party.name || "-"}
                      </td>
                      <td className="px-3 py-2 text-right font-semibold">
                        {formatCompactAmount(party.totalLot)}
                      </td>
                      <td className="px-3 py-2 text-right muted-text">
                        {party.totalOrders}
                      </td>
                      <td className="px-3 py-2 text-right text-xs font-medium text-accent">
                        Rs. {formatCompactAmount(party.totalCommission)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile card list */}
            <div className="space-y-2 md:hidden">
              {parties.map((party) => (
                <div
                  key={party.id}
                  className="rounded-xl border border-border bg-bg p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <RankBadge rank={party.rank} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-text">
                          {party.firmName || "-"}
                        </p>
                        {party.name && party.name !== party.firmName ? (
                          <p className="truncate text-xs muted-text">
                            {party.name}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="text-sm font-bold text-accent">
                        {formatCompactAmount(party.totalLot)}{" "}
                        <span className="text-xs font-normal muted-text">
                          LOT
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 flex items-center justify-between border-t border-border/60 pt-2 text-xs muted-text">
                    <span>
                      {party.totalOrders}{" "}
                      {party.totalOrders === 1 ? "order" : "orders"}
                    </span>
                    <span className="font-medium text-text">
                      Commission:{" "}
                      <span className="font-semibold text-accent">
                        Rs. {formatCompactAmount(party.totalCommission)}
                      </span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function SvgCheckCircleIcon({ className = "h-4 w-4 shrink-0" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function SvgTrendIcon({ className = "h-4 w-4 shrink-0" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  );
}

function DecliningCustomersSection({
  customerPerformance,
  decliningMap,
  comparisonMonths,
  selectedMonth,
  onMonthChange,
  loading,
}) {
  const [comparisonMode, setComparisonMode] = useState("ytd"); // "ytd" | "yoy_month" | "mom"
  const [fullYearBaseline, setFullYearBaseline] = useState("same_period"); // "same_period" | "full_past"
  const [selectedYoyMonth, setSelectedYoyMonth] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "declined" | "grew"
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);

  const yoyMonths = customerPerformance?.yoyMonths || [];
  const momMonths = customerPerformance?.momMonths || [];

  // Initialize or keep YoY month in sync when FY changes
  useEffect(() => {
    if (yoyMonths.length === 0) {
      setSelectedYoyMonth("");
      return;
    }
    const stillValid = yoyMonths.some((m) => m.key === selectedYoyMonth);
    if (!stillValid) {
      setSelectedYoyMonth(yoyMonths[yoyMonths.length - 1].key);
    }
  }, [yoyMonths, selectedYoyMonth]);

  // Reset to page 1 whenever view, period, filter, or search changes
  useEffect(() => {
    setPage(1);
  }, [
    comparisonMode,
    fullYearBaseline,
    selectedYoyMonth,
    selectedMonth,
    statusFilter,
    searchTerm,
  ]);

  // Resolve the active comparison dataset for the selected mode
  const activeDataset = useMemo(() => {
    if (comparisonMode === "ytd" && customerPerformance) {
      const useFullPast =
        customerPerformance.isOngoingFy && fullYearBaseline === "full_past";
      const bucket = useFullPast
        ? customerPerformance.fullYearVsPastFull
        : customerPerformance.ytdWindow;
      return {
        currLabel: bucket?.currLabel || "",
        prevLabel: bucket?.prevLabel || "",
        items: bucket?.items || [],
        summary: bucket?.summary || null,
        subtitle: bucket
          ? `Comparing ${bucket.currLabel} against ${bucket.prevLabel}.`
          : "Full-year customer growth and decline comparison.",
      };
    }

    if (comparisonMode === "yoy_month" && customerPerformance) {
      const target =
        yoyMonths.find((m) => m.key === selectedYoyMonth) ||
        yoyMonths[yoyMonths.length - 1];
      return {
        currLabel: target?.currLabel || "",
        prevLabel: target?.prevLabel || "",
        items: target?.items || [],
        summary: target?.summary || null,
        subtitle: target
          ? `Same-month Year-over-Year comparison: ${target.currLabel} vs ${target.prevLabel}.`
          : "Same-month Year-over-Year comparison.",
      };
    }

    // "mom" (Month vs Previous Month in same FY)
    if (momMonths.length > 0) {
      const target =
        momMonths.find((m) => m.key === selectedMonth) ||
        momMonths[momMonths.length - 1];
      return {
        currLabel: target?.currLabel || "",
        prevLabel: target?.prevLabel || "",
        items: target?.items || [],
        summary: target?.summary || null,
        subtitle: target
          ? `Month-over-Month comparison: ${target.currLabel} vs ${target.prevLabel}.`
          : "Month-over-Month customer comparison.",
      };
    }

    // Legacy fallback if older server response
    const fallbackItems = (decliningMap?.[selectedMonth] || []).map((c) => ({
      id: c.id,
      firmName: c.firmName,
      name: c.name,
      previousLot: c.previousMonthLot,
      currentLot: c.currentMonthLot,
      lotDiff: (c.currentMonthLot || 0) - (c.previousMonthLot || 0),
      previousOrders: c.previousMonthOrders,
      currentOrders: c.currentMonthOrders,
      changeType: "decline",
      changePercent: c.dropPercent,
      yearlyHistory: [],
    }));
    const activeMonthMeta = comparisonMonths.find(
      (m) => m.key === selectedMonth,
    );
    return {
      currLabel: activeMonthMeta?.currLabel || "Curr",
      prevLabel: activeMonthMeta?.prevLabel || "Prev",
      items: fallbackItems,
      summary: null,
      subtitle: activeMonthMeta
        ? `Customers with reduced LOT in ${activeMonthMeta.currLabel} compared to ${activeMonthMeta.prevLabel}.`
        : "Customers with reduced orders compared to the previous month.",
    };
  }, [
    comparisonMode,
    customerPerformance,
    fullYearBaseline,
    yoyMonths,
    selectedYoyMonth,
    momMonths,
    selectedMonth,
    decliningMap,
    comparisonMonths,
  ]);

  const filteredItems = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    let list = (activeDataset.items || []).filter((item) => {
      if (statusFilter === "declined" && item.changeType !== "decline") {
        return false;
      }
      if (
        statusFilter === "grew" &&
        item.changeType !== "growth" &&
        item.changeType !== "new"
      ) {
        return false;
      }
      if (query) {
        const firm = (item.firmName || "").toLowerCase();
        const person = (item.name || "").toLowerCase();
        if (!firm.includes(query) && !person.includes(query)) {
          return false;
        }
      }
      return true;
    });

    if (statusFilter === "declined") {
      list = [...list].sort((a, b) => {
        const pctDiff = (b.changePercent ?? 0) - (a.changePercent ?? 0);
        if (pctDiff !== 0) return pctDiff;
        return Math.abs(b.lotDiff) - Math.abs(a.lotDiff);
      });
    } else if (statusFilter === "grew") {
      list = [...list].sort((a, b) => {
        if (a.changeType === "growth" && b.changeType !== "growth") return -1;
        if (b.changeType === "growth" && a.changeType !== "growth") return 1;
        if (a.changeType === "growth" && b.changeType === "growth") {
          const pctDiff = (b.changePercent ?? 0) - (a.changePercent ?? 0);
          if (pctDiff !== 0) return pctDiff;
        }
        return b.lotDiff - a.lotDiff;
      });
    }

    return list;
  }, [activeDataset.items, statusFilter, searchTerm]);

  const PAGE_SIZE = 6;
  const totalPages = Math.ceil(filteredItems.length / PAGE_SIZE);
  const paginatedCustomers = filteredItems.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  const summary = activeDataset.summary;
  const totalCount = (activeDataset.items || []).length;
  const declinedCount = summary
    ? summary.declinedCount
    : (activeDataset.items || []).filter((i) => i.changeType === "decline")
        .length;
  const grewCount = summary
    ? summary.growthCount + summary.newCount
    : (activeDataset.items || []).filter(
        (i) => i.changeType === "growth" || i.changeType === "new",
      ).length;

  const isMomUnavailable =
    comparisonMode === "mom" &&
    momMonths.length === 0 &&
    comparisonMonths.length === 0;

  return (
    <div className="mt-5 min-w-0 rounded-2xl border border-border bg-surface p-3.5 sm:p-4">
      {/* Header Row */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <SvgTrendIcon className="h-4 w-4 text-accent shrink-0" />
            <h3 className="font-semibold">Customer Performance</h3>
            {declinedCount > 0 ? (
              <span className="inline-flex items-center rounded-full border border-red-400/40 bg-red-500/10 px-2 py-0.5 text-xs font-bold text-red-500">
                {declinedCount} Declined
              </span>
            ) : null}
            {grewCount > 0 ? (
              <span className="inline-flex items-center rounded-full border border-emerald-400/40 bg-emerald-500/10 px-2 py-0.5 text-xs font-bold text-emerald-500">
                {grewCount} Grew
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-xs muted-text">{activeDataset.subtitle}</p>
        </div>

        {/* Mode Tabs + Period Dropdown */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="inline-flex rounded-xl border border-border bg-bg p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setComparisonMode("ytd")}
              className={`rounded-lg px-2.5 py-1.5 font-medium transition whitespace-nowrap ${
                comparisonMode === "ytd"
                  ? "bg-surface text-text shadow-sm border border-border/80"
                  : "muted-text hover:text-text"
              }`}
            >
              Full Year (YoY)
            </button>
            <button
              type="button"
              onClick={() => setComparisonMode("yoy_month")}
              className={`rounded-lg px-2.5 py-1.5 font-medium transition whitespace-nowrap ${
                comparisonMode === "yoy_month"
                  ? "bg-surface text-text shadow-sm border border-border/80"
                  : "muted-text hover:text-text"
              }`}
            >
              Same Month (YoY)
            </button>
            <button
              type="button"
              onClick={() => setComparisonMode("mom")}
              className={`rounded-lg px-2.5 py-1.5 font-medium transition whitespace-nowrap ${
                comparisonMode === "mom"
                  ? "bg-surface text-text shadow-sm border border-border/80"
                  : "muted-text hover:text-text"
              }`}
            >
              Prev Month (MoM)
            </button>
          </div>

          {comparisonMode === "ytd" && customerPerformance?.isOngoingFy ? (
            <select
              className="form-input py-1.5 px-3 text-xs w-full sm:w-auto sm:max-w-[14rem]"
              value={fullYearBaseline}
              onChange={(e) => setFullYearBaseline(e.target.value)}
              disabled={loading}
              aria-label="Full year comparison baseline"
            >
              <option value="same_period">
                Same Period (1 Apr – Present)
              </option>
              <option value="full_past">
                vs Full FY {customerPerformance.previousFyLabel}
              </option>
            </select>
          ) : null}

          {comparisonMode === "yoy_month" && yoyMonths.length > 0 ? (
            <select
              className="form-input py-1.5 px-3 text-xs w-full sm:w-auto sm:max-w-[15rem]"
              value={selectedYoyMonth}
              onChange={(e) => setSelectedYoyMonth(e.target.value)}
              disabled={loading}
              aria-label="Select month for year-over-year comparison"
            >
              {yoyMonths.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </select>
          ) : null}

          {comparisonMode === "mom" &&
          (momMonths.length > 0 || comparisonMonths.length > 0) ? (
            <select
              className="form-input py-1.5 px-3 text-xs w-full sm:w-auto sm:max-w-[15rem]"
              value={
                selectedMonth ||
                (momMonths.length > 0
                  ? momMonths[momMonths.length - 1].key
                  : comparisonMonths[comparisonMonths.length - 1]?.key || "")
              }
              onChange={(e) => onMonthChange(e.target.value)}
              disabled={loading}
              aria-label="Select month for month-over-month comparison"
            >
              {(momMonths.length > 0 ? momMonths : comparisonMonths).map(
                (m) => (
                  <option key={m.key} value={m.key}>
                    {m.label}
                  </option>
                ),
              )}
            </select>
          ) : null}
        </div>
      </div>

      {/* Overall Summary Strip */}
      {!loading && summary ? (
        <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-border bg-bg/60 p-2.5 text-xs sm:grid-cols-4">
          <div>
            <p className="text-[11px] muted-text truncate" title={activeDataset.prevLabel}>
              Prev ({activeDataset.prevLabel || "Prior"})
            </p>
            <p className="mt-0.5 font-semibold text-text">
              {formatCompactAmount(summary.totalPreviousLot)} LOT{" "}
              <span className="font-normal muted-text">
                ({summary.totalPreviousOrders})
              </span>
            </p>
          </div>
          <div>
            <p className="text-[11px] muted-text truncate" title={activeDataset.currLabel}>
              Curr ({activeDataset.currLabel || "Current"})
            </p>
            <p className="mt-0.5 font-semibold text-text">
              {formatCompactAmount(summary.totalCurrentLot)} LOT{" "}
              <span className="font-normal muted-text">
                ({summary.totalCurrentOrders})
              </span>
            </p>
          </div>
          <div>
            <p className="text-[11px] muted-text">Net Change</p>
            <p
              className={`mt-0.5 font-semibold ${
                summary.overallChangeType === "decline"
                  ? "text-red-500"
                  : summary.overallChangeType === "growth" ||
                      summary.overallChangeType === "new"
                    ? "text-emerald-500"
                    : "text-text"
              }`}
            >
              {summary.totalLotDiff >= 0 ? "+" : ""}
              {formatCompactAmount(summary.totalLotDiff)} LOT
              {summary.overallChangePercent !== null &&
              summary.overallChangePercent > 0
                ? ` (${summary.overallChangeType === "decline" ? "-" : "+"}${summary.overallChangePercent}%)`
                : ""}
            </p>
          </div>
          <div>
            <p className="text-[11px] muted-text">Breakdown</p>
            <p className="mt-0.5 font-medium text-text">
              <span className="text-emerald-500">
                {summary.growthCount} Grew
              </span>
              {summary.newCount > 0 ? (
                <span className="text-sky-500"> · {summary.newCount} New</span>
              ) : null}{" "}
              · <span className="text-red-500">{summary.declinedCount} Drop</span>
            </p>
          </div>
        </div>
      ) : null}

      {/* Prior-Year Empty Data Notice (YoY modes only) */}
      {!loading &&
      (comparisonMode === "ytd" || comparisonMode === "yoy_month") &&
      summary &&
      !summary.hasPreviousData &&
      totalCount > 0 ? (
        <div className="mt-2.5 rounded-xl border border-border bg-bg px-3 py-2 text-xs muted-text">
          No orders were recorded in{" "}
          <span className="font-medium text-text">
            {activeDataset.prevLabel}
          </span>
          . Active customers in{" "}
          <span className="font-medium text-text">
            {activeDataset.currLabel}
          </span>{" "}
          are marked as New; YoY percentages will compute automatically once prior-year data exists for that period.
        </div>
      ) : null}

      {/* Filter Pills + Search */}
      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`rounded-full border px-3 py-1 font-medium transition ${
              statusFilter === "all"
                ? "border-accent bg-accent/10 text-accent"
                : "border-border bg-bg muted-text hover:text-text"
            }`}
          >
            All ({totalCount})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("declined")}
            className={`rounded-full border px-3 py-1 font-medium transition ${
              statusFilter === "declined"
                ? "border-red-400/50 bg-red-500/10 text-red-500"
                : "border-border bg-bg muted-text hover:text-text"
            }`}
          >
            Declined ({declinedCount})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("grew")}
            className={`rounded-full border px-3 py-1 font-medium transition ${
              statusFilter === "grew"
                ? "border-emerald-400/50 bg-emerald-500/10 text-emerald-500"
                : "border-border bg-bg muted-text hover:text-text"
            }`}
          >
            Grew ({grewCount})
          </button>
        </div>

        {totalCount > 0 ? (
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search customer..."
            className="form-input py-1 px-3 text-xs w-full sm:w-52"
          />
        ) : null}
      </div>

      {/* Cards Grid */}
      <div className="mt-3.5">
        {loading ? (
          <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-border text-sm muted-text">
            Loading...
          </div>
        ) : isMomUnavailable ? (
          <div className="flex h-32 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-bg px-4 py-4 text-center">
            <h4 className="text-sm font-semibold">
              Need at least 2 elapsed months
            </h4>
            <p className="mt-1 text-xs muted-text">
              Month-over-Month comparison appears once the selected FY has two elapsed months. Try Full Year (YoY) or Same Month (YoY).
            </p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex h-32 flex-col items-center justify-center rounded-xl border border-dashed border-emerald-400/30 bg-emerald-500/5 px-4 py-4 text-center">
            <SvgCheckCircleIcon className="h-6 w-6 text-emerald-500" />
            <h4 className="mt-1.5 text-sm font-semibold text-emerald-600">
              {searchTerm.trim()
                ? "No matching customers found"
                : statusFilter === "declined"
                  ? "No declining customers!"
                  : statusFilter === "grew"
                    ? "No customer growth recorded"
                    : "No customer orders in this comparison"}
            </h4>
            <p className="mt-0.5 text-xs muted-text">
              {searchTerm.trim()
                ? "Try clearing the search box or switching the filter."
                : statusFilter === "declined"
                  ? `No customer dropped in LOT in ${activeDataset.currLabel || "this period"} compared to ${activeDataset.prevLabel || "the prior period"}.`
                  : "Switch comparison mode or select another period."}
            </p>
          </div>
        ) : (
          <>
            <div className="grid min-w-0 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {paginatedCustomers.map((customer) => {
                const isDecline = customer.changeType === "decline";
                const isGrowth = customer.changeType === "growth";
                const isNew = customer.changeType === "new";

                const cardClasses = isDecline
                  ? "border-red-400/30 bg-red-500/5 hover:border-red-400/50"
                  : isGrowth
                    ? "border-emerald-400/30 bg-emerald-500/5 hover:border-emerald-400/50"
                    : isNew
                      ? "border-sky-400/30 bg-sky-500/5 hover:border-sky-400/50"
                      : "border-border bg-bg/60 hover:border-border";

                const dividerClass = isDecline
                  ? "border-red-400/20"
                  : isGrowth
                    ? "border-emerald-400/20"
                    : isNew
                      ? "border-sky-400/20"
                      : "border-border";

                return (
                  <div
                    key={customer.id}
                    className={`min-w-0 rounded-xl border p-3 transition ${cardClasses}`}
                  >
                    {/* Top: Firm Name & Change Badge */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-text">
                          {customer.firmName || customer.name}
                        </p>
                        {customer.name && customer.name !== customer.firmName ? (
                          <p className="truncate text-xs muted-text">
                            {customer.name}
                          </p>
                        ) : null}
                      </div>
                      {isDecline ? (
                        <span className="shrink-0 rounded-full border border-red-400/40 bg-red-500/10 px-2 py-0.5 text-xs font-bold text-red-500 whitespace-nowrap">
                          -{customer.changePercent}% drop
                        </span>
                      ) : isGrowth ? (
                        <span className="shrink-0 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-2 py-0.5 text-xs font-bold text-emerald-500 whitespace-nowrap">
                          +{customer.changePercent}% growth
                        </span>
                      ) : isNew ? (
                        <span className="shrink-0 rounded-full border border-sky-400/40 bg-sky-500/10 px-2 py-0.5 text-xs font-bold text-sky-500 whitespace-nowrap">
                          New
                        </span>
                      ) : (
                        <span className="shrink-0 rounded-full border border-border bg-bg px-2 py-0.5 text-xs font-semibold muted-text whitespace-nowrap">
                          0% same
                        </span>
                      )}
                    </div>

                    {/* Middle: Previous vs Current comparison */}
                    <div
                      className={`mt-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t pt-2 text-xs ${dividerClass}`}
                    >
                      <span className="muted-text">
                        Prev:{" "}
                        <span className="font-semibold text-text">
                          {customer.previousLot} LOT
                        </span>
                        <span className="text-[11px] opacity-75">
                          {" "}
                          ({customer.previousOrders}{" "}
                          {customer.previousOrders === 1 ? "order" : "orders"})
                        </span>
                      </span>
                      <span className="muted-text">
                        Curr:{" "}
                        <span className="font-semibold text-text">
                          {customer.currentLot} LOT
                        </span>
                        <span className="text-[11px] opacity-75">
                          {" "}
                          ({customer.currentOrders}{" "}
                          {customer.currentOrders === 1 ? "order" : "orders"})
                        </span>
                      </span>
                    </div>

                    {/* Optional Multi-Year Row (when 3+ years of history exist) */}
                    {Array.isArray(customer.yearlyHistory) &&
                    customer.yearlyHistory.length >= 3 ? (
                      <div
                        className={`mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 border-t pt-1.5 text-[11px] muted-text ${dividerClass}`}
                      >
                        <span className="font-medium">Yearly:</span>
                        {customer.yearlyHistory.map((yr) => (
                          <span key={yr.fyStartYear} className="whitespace-nowrap">
                            {yr.shortLabel}:{" "}
                            <span className="font-semibold text-text">
                              {yr.lot}
                            </span>
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 ? (
              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-border pt-3 text-xs">
                <span className="muted-text">
                  Showing {(page - 1) * PAGE_SIZE + 1} -{" "}
                  {Math.min(page * PAGE_SIZE, filteredItems.length)} of{" "}
                  {filteredItems.length} customers
                </span>
                <div className="flex items-center gap-1.5 self-end sm:self-auto">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-border bg-bg px-2.5 py-1 font-medium transition hover:bg-surface disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Prev
                  </button>
                  <span className="px-2 font-medium muted-text">
                    {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="rounded-lg border border-border bg-bg px-2.5 py-1 font-medium transition hover:bg-surface disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

function KeyMetricCard({ label, value, suffix, subtitle, subtitleTitle }) {
  return (
    <div className="rounded-2xl border border-border bg-bg p-3 sm:p-4 flex flex-col justify-between">
      <div>
        <p className="text-xs uppercase tracking-wide muted-text font-medium">
          {label}
        </p>
        <p className="mt-1 text-2xl font-semibold">
          {value}
          {suffix ? (
            <span className="text-base font-normal muted-text">{suffix}</span>
          ) : null}
        </p>
      </div>
      {subtitle ? (
        typeof subtitle === "string" ? (
          <p
            className="mt-1 text-xs muted-text truncate"
            title={subtitleTitle || subtitle}
          >
            {subtitle}
          </p>
        ) : (
          <div
            className="mt-1 text-xs muted-text"
            title={subtitleTitle}
          >
            {subtitle}
          </div>
        )
      ) : null}
    </div>
  );
}

function DashboardOverviewPage() {
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);

  const currentPlan = String(user?.subscriptionPlan || "TRIAL").toUpperCase();
  const isVip =
    user?.subscriptionPlan === "COMPLIMENTARY" ||
    (user?.subscriptionPlan === "PREMIUM" && user?.billingCycle === "LIFETIME") ||
    (user?.subscriptionPlan === "PREMIUM" && !user?.planExpiresAt);

  const now = new Date();
  const trialEnd = user?.trialEndsAt ? new Date(user.trialEndsAt) : null;
  const isTrialExpired = currentPlan === "TRIAL" && trialEnd && trialEnd <= now;
  const isPlanExpired = user?.planExpiresAt && new Date(user.planExpiresAt) <= now;

  const hasAccess =
    user?.role === "ADMIN" ||
    isVip ||
    (currentPlan === "TRIAL" && !isTrialExpired) ||
    (currentPlan === "PREMIUM" && !isPlanExpired);

  usePageTour("dashboard", { autoStart: hasAccess });

  if (!hasAccess) {
    return (
      <FeatureGateCard
        featureKey="ANALYTICS"
        title="Unlock Deep Visual Analytics"
        subtitle="Gain real-time visibility into brokerage turnover, party rankings, and quality velocities."
        requiredTier="Premium"
        currentPlan={currentPlan}
        bulletPoints={[
          "Interactive turnover charts and quarterly comparisons",
          "Customer & manufacturer brokerage volume rankings",
          "Quality dispatch velocities and monthly trend lines",
          "Printable executive business insights",
        ]}
      />
    );
  }

  const [dashboardSummary, setDashboardSummary] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");
  const [analyticsData, setAnalyticsData] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  // Period selectors
  const [customerPeriod, setCustomerPeriod] = useState("all");
  const [manufacturerPeriod, setManufacturerPeriod] = useState("all");
  const [decliningMonth, setDecliningMonth] = useState("");

  const [selectedFinancialYearStart, setSelectedFinancialYearStart] = useState(
    () =>
      getStoredFinancialYearStart() ||
      String(user?.selectedFinancialYearStart || getCurrentFinancialYearStart()),
  );

  useEffect(() => {
    let active = true;

    async function loadDashboardSummary(fyStartYear) {
      setDashboardLoading(true);
      setDashboardError("");
      try {
        const data = await getDashboardSummary(
          fyStartYear ? { fyStartYear: Number(fyStartYear) } : {},
        );
        if (active) {
          setDashboardSummary(data);
          if (!fyStartYear && data?.financialYearStart) {
            setSelectedFinancialYearStart(
              String(data?.financialYearStart || ""),
            );
          }
        }
      } catch (error) {
        const message =
          error?.response?.data?.message ||
          error?.message ||
          "Unable to load dashboard data.";
        if (active) {
          setDashboardError(message);
        }
        toast.error(message);
      } finally {
        if (active) {
          setDashboardLoading(false);
        }
      }
    }

    loadDashboardSummary(selectedFinancialYearStart);

    return () => {
      active = false;
    };
  }, [selectedFinancialYearStart]);

  useEffect(() => {
    let active = true;

    async function loadAnalytics(fyStartYear) {
      setAnalyticsLoading(true);
      try {
        const data = await getAnalytics(
          fyStartYear ? { fyStartYear: Number(fyStartYear) } : {},
        );
        if (active) {
          setAnalyticsData(data);
          // Set initial default period selections from server response
          if (data?.defaultMonthKey) {
            setCustomerPeriod(data.defaultMonthKey);
            setManufacturerPeriod(data.defaultMonthKey);
          }
          if (data?.defaultDecliningMonthKey) {
            setDecliningMonth(data.defaultDecliningMonthKey);
          }
        }
      } catch (error) {
        if (active) {
          setAnalyticsData(null);
        }
      } finally {
        if (active) {
          setAnalyticsLoading(false);
        }
      }
    }

    loadAnalytics(selectedFinancialYearStart);

    return () => {
      active = false;
    };
  }, [selectedFinancialYearStart]);

  useEffect(() => {
    setStoredFinancialYearStart(selectedFinancialYearStart);
  }, [selectedFinancialYearStart]);

  const dailyOrdersChart = useMemo(
    () =>
      (dashboardSummary?.dailyOrders || []).map((item) => ({
        ...item,
        value: Number(item.value || 0),
      })),
    [dashboardSummary],
  );

  const monthlyOrdersChart = useMemo(
    () =>
      (dashboardSummary?.monthlyOrders || []).map((item) => ({
        ...item,
        value: Number(item.value || 0),
      })),
    [dashboardSummary],
  );

  const yearlyOrdersChart = useMemo(
    () =>
      (dashboardSummary?.yearlyOrders || []).map((item) => ({
        ...item,
        value: Number(item.value || 0),
      })),
    [dashboardSummary],
  );

  const commissionTrendChart = useMemo(
    () =>
      (analyticsData?.commissionTrend || []).map((item) => ({
        ...item,
        commission: Number(item.commission || 0),
        orders: Number(item.orders || 0),
        lot: Number(item.lot || 0),
      })),
    [analyticsData],
  );

  const totalOrders = dashboardSummary?.totalOrdersInFinancialYear || 0;
  const pendingOrders = dashboardSummary?.pendingOrderCount || 0;
  const completedOrders = dashboardSummary?.completedOrderCount || 0;
  const pendingCommission = dashboardSummary?.pendingCommissionAmount || 0;
  const availableFinancialYears =
    dashboardSummary?.availableFinancialYears || [];
  const hasDailyLots = dailyOrdersChart.some(
    (item) => Number(item.value || 0) > 0,
  );
  const hasMonthlyLots = monthlyOrdersChart.some(
    (item) => Number(item.value || 0) > 0,
  );
  const hasYearlyLots = yearlyOrdersChart.some(
    (item) => Number(item.value || 0) > 0,
  );
  const hasCommissionTrend = commissionTrendChart.some(
    (item) => Number(item.commission || 0) > 0,
  );

  const keyMetrics = analyticsData?.keyMetrics || {};
  const availableMonths = analyticsData?.availableMonths || [];
  const comparisonMonths = analyticsData?.comparisonMonths || [];

  const topCustomers = analyticsData?.topCustomers?.[customerPeriod] || [];
  const topManufacturers =
    analyticsData?.topManufacturers?.[manufacturerPeriod] || [];
  const decliningMap = analyticsData?.decliningCustomers || {};

  const totalCommissionInFy = useMemo(
    () => commissionTrendChart.reduce((sum, item) => sum + item.commission, 0),
    [commissionTrendChart],
  );

  const totalCommissionAmount =
    keyMetrics.totalCommission ?? dashboardSummary?.totalCommissionAmount ?? totalCommissionInFy;
  const customerCommissionAmount =
    keyMetrics.customerTotalCommission ?? dashboardSummary?.totalCustomerCommission ?? 0;
  const manufacturerCommissionAmount =
    keyMetrics.manufacturerTotalCommission ?? dashboardSummary?.totalManufacturerCommission ?? 0;
  const customerPendingCommission =
    dashboardSummary?.customerPendingCommissionAmount || 0;
  const manufacturerPendingCommission =
    dashboardSummary?.manufacturerPendingCommissionAmount || 0;

  const openPendingOrders = () => {
    navigate("/order-progress?status=PENDING");
  };

  return (
    <section className="auth-card p-4 sm:p-6">
      {/* Header & Financial Year Selector */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-border">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold tracking-tight">Analytics</h2>
          <span className="inline-flex items-center rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent">
            FY {dashboardSummary?.financialYearLabel || "..."}
          </span>
        </div>

        <div className="flex items-center gap-2" data-tour="analytics-fy-selector">
          <span className="text-xs font-medium muted-text whitespace-nowrap">
            Financial Year:
          </span>
          <select
            className="form-input py-1.5 px-3 text-xs w-full sm:w-auto sm:min-w-[10rem]"
            value={selectedFinancialYearStart}
            onChange={(event) =>
              setSelectedFinancialYearStart(event.target.value)
            }
            disabled={dashboardLoading || availableFinancialYears.length === 0}
          >
            {availableFinancialYears.map((financialYear) => (
              <option
                key={financialYear.startYear}
                value={String(financialYear.startYear)}
              >
                {financialYear.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {dashboardError ? (
        <div className="mt-4 rounded-xl border border-red-400/30 bg-red-50 p-3 text-sm text-red-700">
          {dashboardError}
        </div>
      ) : null}

      {/* Primary Order Metrics (4 cards) */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4" data-tour="analytics-summary-cards">
        <KeyMetricCard
          label="Total Orders"
          value={dashboardLoading ? "..." : totalOrders}
          subtitle="Total in FY"
        />
        <button
          type="button"
          className="rounded-2xl border border-border bg-bg p-3 sm:p-4 text-left transition hover:border-accent/50 hover:bg-accent/5 flex flex-col justify-between"
          onClick={openPendingOrders}
        >
          <div>
            <p className="text-xs uppercase tracking-wide muted-text font-medium">
              Pending Orders
            </p>
            <p className="mt-1 text-2xl font-semibold">
              {dashboardLoading ? "..." : pendingOrders}
            </p>
          </div>
          <span className="mt-1 text-xs font-medium text-accent">
            View pending →
          </span>
        </button>
        <KeyMetricCard
          label="Completed Orders"
          value={dashboardLoading ? "..." : completedOrders}
          subtitle="Delivered orders"
        />
        <KeyMetricCard
          label="Completion Rate"
          value={analyticsLoading ? "..." : `${keyMetrics.completionRate || 0}`}
          suffix="%"
          subtitle="Order fulfillment"
        />
      </div>

      {/* Revenue & Relationship Metrics (6 cards) */}
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" data-tour="analytics-revenue-cards">
        <KeyMetricCard
          label="Total Commission"
          value={
            analyticsLoading && dashboardLoading
              ? "..."
              : `Rs. ${formatCompactAmount(totalCommissionAmount)}`
          }
          subtitle={
            <div className="flex flex-col text-[11px] leading-tight text-muted-text">
              <span className="truncate">Cust: Rs. {formatCompactAmount(customerCommissionAmount)}</span>
              <span className="truncate">Mfr: Rs. {formatCompactAmount(manufacturerCommissionAmount)}</span>
            </div>
          }
          subtitleTitle={`Customer: Rs. ${Number(customerCommissionAmount).toLocaleString("en-IN")} | Manufacturer: Rs. ${Number(manufacturerCommissionAmount).toLocaleString("en-IN")}`}
        />
        <KeyMetricCard
          label="Pending Commission"
          value={
            dashboardLoading
              ? "..."
              : `Rs. ${formatCompactAmount(pendingCommission)}`
          }
          subtitle={
            <div className="flex flex-col text-[11px] leading-tight text-muted-text">
              <span className="truncate">Cust: Rs. {formatCompactAmount(customerPendingCommission)}</span>
              <span className="truncate">Mfr: Rs. {formatCompactAmount(manufacturerPendingCommission)}</span>
            </div>
          }
          subtitleTitle={`Customer Pending: Rs. ${Number(customerPendingCommission).toLocaleString("en-IN")} | Manufacturer Pending: Rs. ${Number(manufacturerPendingCommission).toLocaleString("en-IN")}`}
        />
        <KeyMetricCard
          label="Avg Commission"
          value={
            analyticsLoading
              ? "..."
              : `Rs. ${formatCompactAmount(keyMetrics.avgOrderValue || 0)}`
          }
          subtitle="Per order average"
        />
        <KeyMetricCard
          label="Customers Served"
          value={
            analyticsLoading ? "..." : keyMetrics.totalCustomersServed || 0
          }
          subtitle="Active this FY"
        />
        <KeyMetricCard
          label="Repeat Customers"
          value={
            analyticsLoading ? "..." : `${keyMetrics.repeatCustomerRate || 0}`
          }
          suffix="%"
          subtitle="Customer loyalty"
        />
        <KeyMetricCard
          label="Manufacturers Used"
          value={
            analyticsLoading ? "..." : keyMetrics.totalManufacturersUsed || 0
          }
          subtitle="Supply diversity"
        />
      </div>

      {/* Top Contenders: Top Customers & Top Manufacturers Leaderboards */}
      <div className="mt-5 grid min-w-0 gap-4 xl:grid-cols-2" data-tour="analytics-top-contenders">
        <PartyLeaderboard
          title="Top Customers"
          parties={topCustomers}
          availableMonths={availableMonths}
          selectedPeriod={customerPeriod}
          onPeriodChange={setCustomerPeriod}
          loading={analyticsLoading}
        />
        <PartyLeaderboard
          title="Top Manufacturers"
          parties={topManufacturers}
          availableMonths={availableMonths}
          selectedPeriod={manufacturerPeriod}
          onPeriodChange={setManufacturerPeriod}
          loading={analyticsLoading}
        />
      </div>

      {/* Customer Performance (Full Year YoY, Same Month YoY, Month vs Prev Month) */}
      <div data-tour="analytics-declining-customers">
        <DecliningCustomersSection
          customerPerformance={analyticsData?.customerPerformance}
          decliningMap={decliningMap}
          comparisonMonths={comparisonMonths}
          selectedMonth={decliningMonth}
          onMonthChange={setDecliningMonth}
          loading={analyticsLoading}
        />
      </div>

      {/* All Graphs at the Bottom */}
      {/* 1. Monthly Commission Trend */}
      <div className="mt-5 min-w-0 rounded-2xl border border-border bg-surface p-4" data-tour="analytics-charts">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-semibold">Monthly Commission Trend</h3>
            <p className="text-xs muted-text">
              Commission generated per month in FY{" "}
              {dashboardSummary?.financialYearLabel || ""}.
            </p>
          </div>
          {totalCommissionInFy > 0 ? (
            <span className="inline-flex items-center rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
              Total: Rs. {formatCompactAmount(totalCommissionInFy)}
            </span>
          ) : null}
        </div>

        <div className="mt-4 h-72 sm:h-80 w-full">
          {analyticsLoading ? (
            <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-border text-sm muted-text">
              Loading chart...
            </div>
          ) : !hasCommissionTrend ? (
            <EmptyChartState
              title="No commission data"
              description="Monthly commission activity will appear here once orders are created."
            />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={commissionTrendChart}
                margin={{ top: 10, right: 10, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  fontSize={11}
                  tickFormatter={(v) => String(v || "").replace(/ 20\d\d$/, "")}
                />
                <YAxis
                  width={70}
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  fontSize={11}
                  tickFormatter={formatYAxisCurrency}
                />
                <Tooltip content={<CommissionTooltip />} />
                <Bar
                  dataKey="commission"
                  name="Commission"
                  fill="#0f766e"
                  radius={[6, 6, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 2. LOT Trend Charts */}
      <div className="mt-5 grid min-w-0 gap-4 xl:grid-cols-3">
        <div className="min-w-0 rounded-2xl border border-border bg-surface p-4">
          <div>
            <h3 className="font-semibold">Daily LOT</h3>
            <p className="text-xs muted-text">Recent daily LOT trend.</p>
          </div>
          <div className="mt-4 h-72">
            {dashboardLoading ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-border text-sm muted-text">
                Loading chart...
              </div>
            ) : !hasDailyLots ? (
              <EmptyChartState
                title="No daily LOT data"
                description="There are no LOT totals in this financial year yet, so the daily trend is empty."
              />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyOrdersChart}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend content={<ChartLegend />} />
                  <Line
                    type="monotone"
                    dataKey="value"
                    name="LOT"
                    stroke="#0f766e"
                    strokeWidth={3}
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="min-w-0 rounded-2xl border border-border bg-surface p-4">
          <div>
            <h3 className="font-semibold">Monthly LOT</h3>
            <p className="text-xs muted-text">
              Last 12 months inside the selected FY.
            </p>
          </div>
          <div className="mt-4 h-72">
            {dashboardLoading ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-border text-sm muted-text">
                Loading chart...
              </div>
            ) : !hasMonthlyLots ? (
              <EmptyChartState
                title="No monthly LOT data"
                description="Monthly LOT activity will appear here once orders exist for this financial year."
              />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyOrdersChart}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar
                    dataKey="value"
                    name="LOT"
                    fill="#0ea5e9"
                    radius={[8, 8, 0, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="min-w-0 rounded-2xl border border-border bg-surface p-4">
          <div>
            <h3 className="font-semibold">Yearly LOT</h3>
            <p className="text-xs muted-text">Financial year LOT trend.</p>
          </div>
          <div className="mt-4 h-72">
            {dashboardLoading ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-border text-sm muted-text">
                Loading chart...
              </div>
            ) : !hasYearlyLots ? (
              <EmptyChartState
                title="No yearly LOT data"
                description="Yearly trend lines will appear after LOT totals exist for one or more financial years."
              />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={yearlyOrdersChart}>
                  <defs>
                    <linearGradient
                      id="yearlyOrdersFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#8b5cf6"
                        stopOpacity={0.35}
                      />
                      <stop
                        offset="95%"
                        stopColor="#8b5cf6"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="value"
                    name="LOT"
                    stroke="#8b5cf6"
                    fill="url(#yearlyOrdersFill)"
                    strokeWidth={3}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Analytics Page Bottom Ad Slot */}
      <AdBanner
        format="horizontal"
        slot={ADSENSE_CONFIG.slots.dashboardBottom}
        className="mt-6"
      />
    </section>
  );
}

export default DashboardOverviewPage;
