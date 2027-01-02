"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Layers3,
  Filter,
  CircleDot,
  Inbox,
  AlertCircle,
  RotateCcw,
  ArrowUpRight,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ActivityTimeline, ActivityItem } from "./Timeline";

const filters = [
  { label: "All activity", value: "all" },
  { label: "Tasks", value: "task" },
  { label: "Messages", value: "message" },
  { label: "Files", value: "file" },
  { label: "Projects", value: "project" },
  { label: "Deliverables", value: "deliverable" },
  { label: "Milestones", value: "milestone" },
];

interface ActivityResponse {
  success: boolean;
  activities?: ActivityItem[];
  error?: string;
  pagination?: {
    page: number;
    total: number;
    totalPages: number;
  };
}

const filterLabel = (value: string) =>
  filters.find((filter) => filter.value === value)?.label ?? "All activity";

function OverviewMetric({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: typeof Activity;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 border-b border-[#E9E6E0] py-4 last:border-b-0 sm:border-b-0 sm:border-r sm:py-1 sm:pr-5 sm:last:border-r-0 sm:last:pr-0">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E9E6E0] bg-[#F8F7F4] text-[#5FB3A2]">
        <Icon size={17} strokeWidth={1.8} />
      </span>

      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#98A2B3]">
          {label}
        </p>
        <p className="mt-1 truncate text-xl font-semibold tracking-[-0.04em] text-[#0F172A] tabular-nums">
          {value}
        </p>
        <p className="mt-0.5 truncate text-[10px] text-[#98A2B3]">
          {detail}
        </p>
      </div>
    </div>
  );
}

export const Activities = () => {
  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadActivities = useCallback(
    async (showRefresh = false) => {
      if (showRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      try {
        const params = new URLSearchParams({
          type: activeFilter,
          search: search.trim(),
          page: String(page),
        });

        const response = await fetch(
          `/api/admin/activity?${params.toString()}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        const data = (await response.json()) as ActivityResponse;

        if (!response.ok || !data.success) {
          throw new Error(data.error || "Unable to load activity.");
        }

        setActivities(data.activities || []);
        setTotal(data.pagination?.total || 0);
        setTotalPages(Math.max(1, data.pagination?.totalPages || 1));
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load activity."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [activeFilter, search, page]
  );

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadActivities();
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [loadActivities]);

  function changeFilter(value: string) {
    setActiveFilter(value);
    setPage(1);
  }

  function changeSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  const hasFilters = activeFilter !== "all" || Boolean(search.trim());

  return (
    <main className="min-h-full bg-[#F8F7F4] px-4 py-6 sm:px-6 sm:py-8 lg:px-9">
      <div className="mx-auto max-w-[1440px]">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-[11px] font-medium text-[#98A2B3]">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E9E6E0] bg-white text-[#667085]">
            <Layers3 size={13} />
          </span>
          <span>Workspace</span>
          <span className="text-[#D0CEC8]">/</span>
          <span className="text-[#0F172A]">Activity</span>
        </div>

        {/* Page introduction */}
        <header className="mb-7 flex flex-col gap-5 border-b border-[#E9E6E0] pb-7 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#DDEBE6] bg-[#EAF4F1] px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
              <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#438F80]">
                Workspace overview
              </span>
            </div>

            <h1 className="text-[30px] font-semibold tracking-[-0.055em] text-[#0F172A] sm:text-[38px]">
              Activity
            </h1>

            <p className="mt-2 max-w-xl text-[13px] leading-6 text-[#667085]">
              Keep track of the work happening across your workspace, from
              project updates to shared files and completed tasks.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadActivities(true)}
            disabled={loading || refreshing}
            className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-xl border border-[#E3E0D9] bg-white px-4 text-[11px] font-semibold text-[#344054] shadow-[0_2px_5px_rgba(15,23,42,0.03)] transition duration-200 hover:border-[#BFD9D1] hover:bg-[#FDFDFC] hover:text-[#438F80] disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              size={13}
              className={refreshing ? "animate-spin" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh activity"}
          </button>
        </header>

        {/* Overview */}
        <section
          aria-label="Activity overview"
          className="mb-6 overflow-hidden rounded-2xl border border-[#E9E6E0] bg-white p-5 shadow-[0_3px_12px_rgba(15,23,42,0.025)] sm:p-6"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[#98A2B3]">
                At a glance
              </p>
              <h2 className="mt-1 text-sm font-semibold tracking-tight text-[#0F172A]">
                Workspace activity
              </h2>
            </div>

            <span className="inline-flex items-center gap-2 rounded-full border border-[#E9E6E0] bg-[#F8F7F4] px-3 py-1.5 text-[10px] font-medium text-[#667085]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
              {activeFilter === "all" ? "All categories" : "Filtered results"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 sm:gap-5">
            <OverviewMetric
              icon={Activity}
              label="Matching events"
              value={loading ? "—" : total.toLocaleString()}
              detail="Results for this view"
            />
            <OverviewMetric
              icon={Layers3}
              label="Category"
              value={filterLabel(activeFilter)}
              detail="Currently selected"
            />
            <OverviewMetric
              icon={CalendarDays}
              label="Current page"
              value={`${page} / ${totalPages}`}
              detail="Activity history pages"
            />
          </div>
        </section>

        {/* Activity history */}
        <section className="overflow-hidden rounded-2xl border border-[#E9E6E0] bg-white shadow-[0_3px_14px_rgba(15,23,42,0.025)]">
          {/* Toolbar */}
          <div className="border-b border-[#E9E6E0] px-5 py-5 sm:px-6">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-[14px] font-semibold tracking-tight text-[#0F172A]">
                    Activity history
                  </h2>
                  <span className="rounded-md border border-[#E9E6E0] bg-[#F8F7F4] px-2 py-1 text-[9px] font-semibold text-[#667085] tabular-nums">
                    {loading ? "Loading" : `${total.toLocaleString()} events`}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-5 text-[#98A2B3]">
                  Search, filter, and review workspace events.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[190px_minmax(220px,300px)]">
                <label className="relative block min-w-0">
                  <span className="sr-only">Filter activity type</span>
                  <Filter
                    size={13}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#98A2B3]"
                  />
                  <select
                    value={activeFilter}
                    onChange={(event) => changeFilter(event.target.value)}
                    className="h-10 w-full appearance-none rounded-xl border border-[#E9E6E0] bg-[#F8F7F4] pl-9 pr-9 text-[11px] font-medium text-[#344054] outline-none transition hover:border-[#D5D1C8] focus:border-[#5FB3A2] focus:bg-white focus:ring-4 focus:ring-[#5FB3A2]/10"
                  >
                    {filters.map((filter) => (
                      <option key={filter.value} value={filter.value}>
                        {filter.label}
                      </option>
                    ))}
                  </select>
                  <ChevronRight
                    size={13}
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rotate-90 text-[#98A2B3]"
                  />
                </label>

                <label className="relative block min-w-0">
                  <span className="sr-only">Search activity</span>
                  <Search
                    size={14}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#98A2B3]"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => changeSearch(event.target.value)}
                    placeholder="Search activity..."
                    className="h-10 w-full rounded-xl border border-[#E9E6E0] bg-[#F8F7F4] pl-9 pr-9 text-[11px] text-[#344054] outline-none transition placeholder:text-[#98A2B3] hover:border-[#D5D1C8] focus:border-[#5FB3A2] focus:bg-white focus:ring-4 focus:ring-[#5FB3A2]/10"
                  />
                  {search && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => changeSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-[#98A2B3] transition hover:bg-[#EAF4F1] hover:text-[#438F80] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2]"
                    >
                      <X size={13} />
                    </button>
                  )}
                </label>
              </div>
            </div>

            {hasFilters && (
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#F0EEE9] pt-4">
                <span className="mr-1 text-[10px] font-medium text-[#98A2B3]">
                  Active filters
                </span>

                {activeFilter !== "all" && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDEBE6] bg-[#EAF4F1] px-2.5 py-1.5 text-[10px] font-semibold text-[#438F80]">
                    <CircleDot size={11} />
                    {filterLabel(activeFilter)}
                    <button
                      type="button"
                      onClick={() => changeFilter("all")}
                      aria-label="Remove category filter"
                      className="ml-1 rounded p-0.5 text-[#438F80]/60 transition hover:bg-white hover:text-[#0F172A]"
                    >
                      <X size={11} />
                    </button>
                  </span>
                )}

                {search.trim() && (
                  <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-[#E9E6E0] bg-[#F8F7F4] px-2.5 py-1.5 text-[10px] font-medium text-[#667085]">
                    <Search size={10} />
                    <span className="max-w-40 truncate">{search.trim()}</span>
                    <button
                      type="button"
                      onClick={() => changeSearch("")}
                      aria-label="Remove search filter"
                      className="ml-1 rounded p-0.5 text-[#98A2B3] transition hover:bg-white hover:text-[#0F172A]"
                    >
                      <X size={11} />
                    </button>
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => {
                    changeFilter("all");
                    changeSearch("");
                  }}
                  className="ml-1 text-[10px] font-semibold text-[#667085] underline-offset-4 transition hover:text-[#438F80] hover:underline"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>

          {/* Timeline content */}
          <div className="p-4 sm:p-6 lg:p-7">
            {error ? (
              <div className="flex flex-col items-center rounded-2xl border border-[#EEDDDD] bg-[#FDF8F7] px-5 py-14 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#EEDDDD] bg-white text-[#B65B58]">
                  <AlertCircle size={20} />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-[#0F172A]">
                  Activity couldn&apos;t be loaded
                </h3>
                <p
                  role="alert"
                  className="mt-2 max-w-md text-[11px] leading-5 text-[#B65B58]"
                >
                  {error}
                </p>
                <button
                  type="button"
                  onClick={() => void loadActivities()}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-[11px] font-semibold text-white transition hover:bg-[#263653]"
                >
                  <RefreshCw size={12} />
                  Try again
                </button>
              </div>
            ) : !loading && activities.length === 0 ? (
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#DEDCD5] bg-[#FAF9F7] px-5 py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E9E6E0] bg-white text-[#98A2B3]">
                  <Inbox size={23} strokeWidth={1.5} />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-[#0F172A]">
                  No activity found
                </h3>
                <p className="mt-2 max-w-sm text-[11px] leading-6 text-[#667085]">
                  {hasFilters
                    ? "Nothing matches your current search or category. Try adjusting your filters."
                    : "Workspace events will appear here as activity is recorded."}
                </p>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      changeFilter("all");
                      changeSearch("");
                    }}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#E9E6E0] bg-white px-3.5 py-2.5 text-[10px] font-semibold text-[#344054] transition hover:border-[#BFD9D1] hover:text-[#438F80]"
                  >
                    <RotateCcw size={12} />
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <ActivityTimeline
                activities={activities}
                loading={loading}
              />
            )}

            {/* Pagination */}
            {!loading && !error && total > 0 && (
              <div className="mt-7 flex flex-col gap-4 border-t border-[#E9E6E0] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-[#344054]">
                    Page {page} of {totalPages}
                  </p>
                  <p className="mt-1 text-[10px] text-[#98A2B3]">
                    {total.toLocaleString()}{" "}
                    {total === 1 ? "event" : "events"} matching your filters
                  </p>
                </div>

                <nav
                  aria-label="Activity pagination"
                  className="flex items-center gap-2"
                >
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() =>
                      setPage((value) => Math.max(1, value - 1))
                    }
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E9E6E0] bg-white px-3 text-[10px] font-semibold text-[#667085] transition hover:border-[#BFD9D1] hover:text-[#438F80] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={13} />
                    Previous
                  </button>

                  <span
                    aria-live="polite"
                    className="flex h-9 min-w-9 items-center justify-center rounded-xl bg-[#0F172A] px-3 text-[11px] font-semibold text-white tabular-nums"
                  >
                    {page}
                  </span>

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() =>
                      setPage((value) => Math.min(totalPages, value + 1))
                    }
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E9E6E0] bg-white px-3 text-[10px] font-semibold text-[#667085] transition hover:border-[#BFD9D1] hover:text-[#438F80] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={13} />
                  </button>
                </nav>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};