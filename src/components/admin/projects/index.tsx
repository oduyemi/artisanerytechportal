"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  CircleDot,
  Clock3,
  FolderKanban,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ProjectsTable } from "./ProjectsTable";
import type { AdminProject } from "./types";

type ProjectFilter = "All" | "In Progress" | "Client Review" | "Completed";

interface ProjectsResponse {
  projects?: AdminProject[];
  data?: AdminProject[] | { projects?: AdminProject[] };
  error?: string;
  message?: string;
}

const filters: ProjectFilter[] = [
  "All",
  "In Progress",
  "Client Review",
  "Completed",
];

function extractProjects(response: ProjectsResponse): AdminProject[] {
  if (Array.isArray(response.projects)) return response.projects;
  if (Array.isArray(response.data)) return response.data;

  if (response.data && !Array.isArray(response.data)) {
    return response.data.projects ?? [];
  }

  return [];
}

const statConfig = [
  {
    key: "total",
    label: "Total projects",
    description: "Across your workspace",
    icon: FolderKanban,
    iconClass: "bg-[#F4F2EE] text-[#0F172A]",
  },
  {
    key: "active",
    label: "In progress",
    description: "Currently being worked on",
    icon: CircleDot,
    iconClass: "bg-[#EEF3F6] text-[#587F9B]",
  },
  {
    key: "review",
    label: "Client review",
    description: "Awaiting client feedback",
    icon: Clock3,
    iconClass: "bg-[#F8F2E7] text-[#A77B32]",
  },
  {
    key: "completed",
    label: "Completed",
    description: "Successfully delivered",
    icon: CheckCircle2,
    iconClass: "bg-[#EDF5F0] text-[#397B62]",
  },
] as const;

export const ProjectsOverview = () => {
  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ProjectFilter>("All");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadProjects = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await fetch("/api/projects", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const result = (await response.json()) as ProjectsResponse;

      if (!response.ok) {
        throw new Error(
          result.error || result.message || "Unable to load projects."
        );
      }

      setProjects(extractProjects(result));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load projects."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    return projects.filter((project) => {
      const clientName =
        typeof project.client === "string"
          ? ""
          : `${project.client?.fname ?? ""} ${project.client?.lname ?? ""}`;

      const matchesSearch = [
        project.title,
        project.type,
        clientName,
        project.status,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      );

      const matchesFilter =
        filter === "All" || project.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [projects, search, filter]);

  const stats = useMemo(
    () => ({
      total: projects.length,
      active: projects.filter(
        (project) => project.status === "In Progress"
      ).length,
      review: projects.filter(
        (project) => project.status === "Client Review"
      ).length,
      completed: projects.filter(
        (project) => project.status === "Completed"
      ).length,
    }),
    [projects]
  );

  const hasActiveFilters = search.trim().length > 0 || filter !== "All";

  const clearFilters = () => {
    setSearch("");
    setFilter("All");
  };

  return (
    <main className="min-w-0 space-y-7 pb-8 text-[#0F172A] sm:space-y-8">
      {/* Page heading */}
      <header className="relative isolate overflow-hidden rounded-2xl border border-[#E9E6E0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.025)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-[65%] opacity-70"
          style={{
            backgroundImage:
              "linear-gradient(to right, #E9E6E0 1px, transparent 1px), linear-gradient(to bottom, #E9E6E0 1px, transparent 1px)",
            backgroundSize: "34px 34px",
            maskImage:
              "linear-gradient(to left, black, transparent 90%)",
          }}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-28 -z-10 h-72 w-72 rounded-full bg-[#EAF4F1] blur-3xl"
        />

        <div className="relative flex flex-col gap-6 p-5 sm:p-7 lg:flex-row lg:items-end lg:justify-between lg:p-8">
          <div className="min-w-0">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E9E6E0] bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-[#667085] shadow-sm">
              <BriefcaseBusiness size={13} className="text-[#5FB3A2]" />
              Workspace
              <span className="h-1 w-1 rounded-full bg-[#98A2B3]" />
              Projects
            </div>

            <h1 className="text-2xl font-semibold tracking-[-0.045em] text-[#0F172A] sm:text-3xl">
              Projects overview
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#667085]">
              Keep track of active work, client reviews, and completed
              deliverables — all in one place.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#667085]">
              <span className="inline-flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#5FB3A2] opacity-30" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#5FB3A2]" />
                </span>
                Project workspace
              </span>

              <span className="hidden h-3 w-px bg-[#E9E6E0] sm:block" />

              <span>
                {loading
                  ? "Updating project data..."
                  : `${projects.length} ${
                      projects.length === 1 ? "project" : "projects"
                    } in your workspace`}
              </span>
            </div>
          </div>

          <div className="relative flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void loadProjects(true)}
              disabled={loading || refreshing}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#E5E3DE] bg-white px-4 text-sm font-semibold text-[#475467] transition duration-200 hover:border-[#C9D8D3] hover:bg-[#F9F8F6] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#EAF4F1] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <Link
              href="/admin/projects/new"
              className="group inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 text-sm font-semibold text-white shadow-[0_3px_10px_rgba(15,23,42,0.12)] transition duration-200 hover:bg-[#1D2B46] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#DCEBE7] focus-visible:ring-offset-2"
            >
              <Plus size={16} />
              Create project
              <ArrowRight
                size={14}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </header>

      {/* Statistics */}
      <section aria-label="Project statistics">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-[#0F172A]">
              At a glance
            </h2>
            <p className="mt-1 text-xs leading-5 text-[#667085]">
              A quick snapshot of your project portfolio.
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 pb-0.5 text-[11px] font-medium text-[#98A2B3]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
            Live overview
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">
          {statConfig.map((stat) => {
            const Icon = stat.icon;
            const value = stats[stat.key];

            return (
              <article
                key={stat.key}
                className="group rounded-2xl border border-[#E9E6E0] bg-white p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#D8E4DF] hover:shadow-[0_10px_30px_rgba(15,23,42,0.055)] sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#344054]">
                      {stat.label}
                    </p>
                    <p className="mt-1.5 text-xs leading-5 text-[#98A2B3]">
                      {stat.description}
                    </p>
                  </div>

                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.iconClass}`}
                  >
                    <Icon size={18} strokeWidth={1.8} />
                  </div>
                </div>

                <div className="mt-6 flex items-end justify-between gap-3">
                  <p className="text-3xl font-semibold leading-none tracking-[-0.055em] text-[#0F172A] tabular-nums">
                    {loading ? (
                      <span className="inline-block h-8 w-12 animate-pulse rounded-md bg-[#F4F2EE]" />
                    ) : (
                      value.toLocaleString()
                    )}
                  </p>

                  <span className="mb-0.5 text-[11px] font-medium text-[#98A2B3]">
                    {stat.key === "total"
                      ? "Overall"
                      : stats.total > 0
                        ? `${Math.round((value / stats.total) * 100)}%`
                        : "0%"}
                  </span>
                </div>

                {stat.key !== "total" && (
                  <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-[#F4F2EE]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        stat.key === "active"
                          ? "bg-[#587F9B]"
                          : stat.key === "review"
                            ? "bg-[#C39A52]"
                            : "bg-[#5FB3A2]"
                      }`}
                      style={{
                        width: `${
                          stats.total > 0
                            ? Math.min((value / stats.total) * 100, 100)
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Project library */}
      <section className="overflow-hidden rounded-2xl border border-[#E9E6E0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.025)]">
        <div className="border-b border-[#E9E6E0] px-4 py-5 sm:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#397B6D]">
                  <FolderKanban size={17} />
                </div>

                <h2 className="text-base font-semibold tracking-tight text-[#0F172A]">
                  Project library
                </h2>

                {!loading && (
                  <span className="rounded-full border border-[#E9E6E0] bg-[#F8F7F4] px-2.5 py-1 text-[11px] font-semibold tabular-nums text-[#667085]">
                    {filteredProjects.length}
                  </span>
                )}
              </div>

              <p className="mt-2 text-xs leading-5 text-[#667085]">
                Search, filter, and manage your projects.
              </p>
            </div>

            <label className="relative block w-full lg:max-w-[320px]">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#98A2B3]"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by project, client..."
                aria-label="Search projects"
                className="h-11 w-full rounded-xl border border-[#E5E3DE] bg-[#F9F8F6] pl-10 pr-10 text-sm text-[#0F172A] outline-none transition placeholder:text-[#98A2B3] hover:border-[#D5D2CB] focus:border-[#5FB3A2] focus:bg-white focus:ring-4 focus:ring-[#EAF4F1]"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#98A2B3] transition hover:bg-[#F4F2EE] hover:text-[#344054]"
                >
                  <X size={14} />
                </button>
              )}
            </label>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#667085]">
              <SlidersHorizontal size={14} className="text-[#98A2B3]" />
              Filter by status
            </div>

            <div
              className="flex max-w-full flex-wrap items-center gap-2"
              role="group"
              aria-label="Filter projects by status"
            >
              {filters.map((item) => {
                const count =
                  item === "All"
                    ? projects.length
                    : projects.filter(
                        (project) => project.status === item
                      ).length;

                const isActive = filter === item;

                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setFilter(item)}
                    aria-pressed={isActive}
                    className={`inline-flex h-9 items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition duration-150 ${
                      isActive
                        ? "border-[#0F172A] bg-[#0F172A] text-white shadow-sm"
                        : "border-[#E9E6E0] bg-white text-[#667085] hover:border-[#C9D8D3] hover:bg-[#F9F8F6] hover:text-[#0F172A]"
                    }`}
                  >
                    {item}
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] tabular-nums ${
                        isActive
                          ? "bg-white/10 text-[#DCEBE7]"
                          : "bg-[#F4F2EE] text-[#98A2B3]"
                      }`}
                    >
                      {loading ? "—" : count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mx-4 mt-4 flex flex-col gap-3 rounded-xl border border-[#EBD8D6] bg-[#F8EEEE] p-4 sm:mx-6 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#B65B58]">
                <RefreshCw size={15} />
              </div>

              <div>
                <p className="text-sm font-semibold text-[#8F4543]">
                  Could not load projects
                </p>
                <p className="mt-1 text-xs leading-5 text-[#A45B58]">
                  {error}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void loadProjects()}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-[#EBD8D6] bg-white px-3 text-xs font-semibold text-[#8F4543] transition hover:bg-[#FDF8F7] sm:self-center"
            >
              <RefreshCw size={13} />
              Try again
            </button>
          </div>
        )}

        <div className="min-w-0 p-2 sm:p-4">
          <ProjectsTable projects={filteredProjects} loading={loading} />
        </div>

        <div className="flex flex-col gap-2 border-t border-[#E9E6E0] bg-[#F8F7F4]/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-xs text-[#667085]">
            {loading
              ? "Loading your project library..."
              : error
                ? "Project data may be temporarily unavailable."
                : hasActiveFilters
                  ? `Showing ${filteredProjects.length} of ${projects.length} projects`
                  : `${projects.length} ${
                      projects.length === 1 ? "project" : "projects"
                    } in total`}
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-[#667085] transition hover:text-[#397B6D] sm:self-auto"
            >
              <X size={13} />
              Clear filters
            </button>
          )}
        </div>
      </section>
    </main>
  );
};