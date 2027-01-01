
"use client";

import {
  FolderKanban,
  Search,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  RefreshCw,
  Layers3,
  CircleDot,
  BriefcaseBusiness,
} from "lucide-react";
import { motion, type Variants } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";

import { ProjectCard } from "@/components/client/projects/ProjectCard";
import { Project, ProjectStatus } from "@/components/client/projects/types";
import ProjectSearch from "@/components/client/dashboard/Search";
import ProjectActionDialogs from "@/components/client/projects/ActionDialogs";

type UserRole = "user" | "admin";
type Filter = "All" | "In Progress" | "Completed";

interface ApiProject {
  _id: string;
  title: string;
  type: string;
  image?: string | null;
  progress: number;
  status: ProjectStatus;
  startDate: string;
  deadline: string;
  description: string;
  client?: {
    _id?: string;
    fname?: string;
    lname?: string;
    image?: string | null;
    email?: string;
  } | null;
}

const filters: Filter[] = ["All", "In Progress", "Completed"];

const pageEase = [0.22, 1, 0.36, 1] as const;

const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: pageEase },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: pageEase },
  },
};

export default function ProjectsPage() {
  const [role, setRole] = useState<UserRole | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [filter, setFilter] = useState<Filter>("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProjects = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/projects", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        signal,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Failed to load projects.");
      }

      const normalizedProjects: Project[] = (
        data.projects ?? []
      ).map((project: ApiProject) => ({
        id: project._id,
        title: project.title,
        type: project.type,
        image: project.image ?? null,
        progress: project.progress,
        status: project.status,
        startDate: project.startDate,
        deadline: project.deadline,
        description: project.description ?? "",
        client: {
          id: project.client?._id,
          fname: project.client?.fname ?? "",
          lname: project.client?.lname ?? "",
          image: project.client?.image ?? undefined,
          email: project.client?.email ?? "",
        },
      }));

      setProjects(normalizedProjects);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load projects."
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  // Current session
  useEffect(() => {
    const controller = new AbortController();

    async function fetchSession() {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          setRole(null);
          return;
        }

        const data = await response.json();
        const sessionRole = data?.user?.role;

        setRole(
          sessionRole === "admin" || sessionRole === "user"
            ? sessionRole
            : null
        );
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        console.error("Failed to load the current user:", err);
        setRole(null);
      }
    }

    void fetchSession();

    return () => controller.abort();
  }, []);

  // Projects
  useEffect(() => {
    const controller = new AbortController();
    void fetchProjects(controller.signal);

    return () => controller.abort();
  }, [fetchProjects]);

  const completedProjects = useMemo(
    () => projects.filter((project) => project.status === "Completed"),
    [projects]
  );

  const inProgressProjects = useMemo(
    () => projects.filter((project) => project.status === "In Progress"),
    [projects]
  );

  const activeProjects = useMemo(
    () => projects.filter((project) => project.status !== "Completed"),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    return projects.filter((project) => {
      const matchesFilter =
        filter === "All" || project.status === filter;

      const matchesSearch =
        !query ||
        project.title.toLowerCase().includes(query) ||
        project.type.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [projects, filter, search]);

  const filteredActive = filteredProjects.filter(
    (project) => project.status !== "Completed"
  );

  const filteredCompleted = filteredProjects.filter(
    (project) => project.status === "Completed"
  );

  const hasActiveFilters = Boolean(search.trim()) || filter !== "All";

  const clearFilters = () => {
    setSearch("");
    setFilter("All");
  };

  return (
    <main className="min-h-full bg-[#F8F7F4] pb-28 text-[#0F172A] sm:pb-32">
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-9">
        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: pageEase }}
          className="relative isolate overflow-hidden rounded-[24px] bg-[#0F172A] px-5 py-7 shadow-[0_12px_35px_rgba(15,23,42,0.12)] sm:px-8 sm:py-9 lg:px-10 lg:py-10"
        >
          {/* Decorative rings */}
          <div className="pointer-events-none absolute -right-20 -top-36 -z-10 h-[420px] w-[420px] rounded-full border border-white/[0.07]" />
          <div className="pointer-events-none absolute -right-5 -top-24 -z-10 h-[310px] w-[310px] rounded-full border border-white/[0.08]" />
          <div className="pointer-events-none absolute right-16 top-5 -z-10 h-[190px] w-[190px] rounded-full border border-[#5FB3A2]/20" />
          <div className="pointer-events-none absolute -right-12 bottom-0 -z-10 h-52 w-52 rounded-full bg-[#5FB3A2]/10 blur-[75px]" />

          <div className="relative">
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[10px] font-medium tracking-wide text-white/65">
                <BriefcaseBusiness className="h-3 w-3 text-[#76C6B3]" />
                Client workspace
              </span>

              <span className="text-white/25">/</span>

              <span className="text-[10px] font-medium text-white/55">
                Projects
              </span>
            </div>

            <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
              <div className="max-w-2xl">
                <div className="mb-3 flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-[#76C6B3]">
                    Your workspace
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.045em] text-white sm:text-[38px] lg:text-[42px]">
                    Projects<span className="text-[#76C6B3]">.</span>
                  </h1>

                  {!loading && !error && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5FB3A2]/25 bg-[#5FB3A2]/10 px-3 py-1.5 text-[10px] font-medium text-[#A8DED1]">
                      <Layers3 className="h-3 w-3" />
                      {projects.length} total
                    </span>
                  )}
                </div>

                <p className="mt-3 max-w-xl text-[13px] leading-6 text-white/55 sm:text-sm">
                  Everything you need to track delivery, monitor progress,
                  and stay on top of your project milestones.
                </p>
              </div>

              <div className="w-full lg:max-w-[320px]">
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-[11px] font-medium text-white/70">
                    Find a project
                  </label>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="text-[10px] font-medium text-white/50 transition-colors hover:text-white"
                    >
                      Clear search
                    </button>
                  )}
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.07] p-1 transition-colors focus-within:border-[#5FB3A2]/60">
                  <ProjectSearch />
                </div>
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 h-[3px] w-full bg-gradient-to-r from-[#5FB3A2] via-[#5FB3A2]/40 to-transparent" />
        </motion.section>

        {/* Summary cards */}
        <motion.section
          aria-label="Project overview"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: pageEase }}
          className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4"
        >
          <Stat
            icon={FolderKanban}
            label="Total projects"
            value={projects.length}
            detail="Across your workspace"
            loading={loading}
            accent="navy"
          />

          <Stat
            icon={Clock3}
            label="In progress"
            value={inProgressProjects.length}
            detail="Currently underway"
            active={inProgressProjects.length > 0}
            loading={loading}
            accent="teal"
          />

          <Stat
            icon={CheckCircle2}
            label="Completed"
            value={completedProjects.length}
            detail="Successfully delivered"
            loading={loading}
            accent="sage"
          />
        </motion.section>

        {/* Project workspace */}
        <section className="mt-7 overflow-hidden rounded-[18px] border border-[#E9E6E0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.025)]">
          {/* Workspace heading */}
          <div className="flex flex-col gap-3 border-b border-[#E9E6E0] px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#98A2B3]">
                  Project management
                </p>
              </div>

              <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-[#0F172A]">
                Your projects
              </h2>

              <p className="mt-1 text-xs text-[#667085]">
                Browse your projects and follow their progress.
              </p>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-[#667085]">
              <CircleDot className="h-3.5 w-3.5 text-[#5FB3A2]" />
              {loading
                ? "Updating projects"
                : `Showing ${filteredProjects.length} of ${projects.length}`}
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-1 overflow-x-auto border-b border-[#E9E6E0] px-3 sm:px-5">
            <div
              className="flex items-center gap-1"
              role="tablist"
              aria-label="Filter projects by status"
            >
              {filters.map((item) => {
                const active = filter === item;

                const count =
                  item === "All"
                    ? projects.length
                    : item === "In Progress"
                      ? inProgressProjects.length
                      : completedProjects.length;

                return (
                  <button
                    key={item}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(item)}
                    className={[
                      "relative inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-3 text-[11px] font-medium transition-colors sm:px-4",
                      active
                        ? "bg-[#0F172A] text-white"
                        : "text-[#667085] hover:bg-[#F4F2EE] hover:text-[#0F172A]",
                    ].join(" ")}
                  >
                    {item}

                    <span
                      className={[
                        "rounded-md px-1.5 py-0.5 text-[9px] tabular-nums",
                        active
                          ? "bg-white/10 text-white/75"
                          : "bg-[#F4F2EE] text-[#98A2B3]",
                      ].join(" ")}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Project content */}
          <div className="p-4 sm:p-6">
            {/* Loading */}
            {loading && (
              <div className="py-3">
                <div className="flex items-center gap-3 rounded-xl border border-[#E9E6E0] bg-[#F9F8F6] p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white">
                    <LoaderCircle className="h-5 w-5 animate-spin text-[#5FB3A2]" />
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[#0F172A]">
                      Loading your projects
                    </p>
                    <p className="mt-1 text-[11px] text-[#98A2B3]">
                      Getting your workspace ready.
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  {[0, 1].map((item) => (
                    <div
                      key={item}
                      className="animate-pulse rounded-2xl border border-[#E9E6E0] p-4"
                    >
                      <div className="h-36 rounded-xl bg-[#F4F2EE]" />
                      <div className="mt-4 h-3 w-2/3 rounded bg-[#F0EEEA]" />
                      <div className="mt-3 h-2 w-1/3 rounded bg-[#F4F2EE]" />
                      <div className="mt-5 h-1.5 rounded-full bg-[#F4F2EE]" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="flex min-h-[280px] flex-col items-center justify-center px-5 py-10 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4F2EE]">
                  <FolderKanban className="h-5 w-5 text-[#98A2B3]" />
                </div>

                <h3 className="mt-4 text-sm font-semibold text-[#0F172A]">
                  We couldn't load your projects
                </h3>

                <p className="mt-2 max-w-xs text-xs leading-5 text-[#667085]">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={() => void fetchProjects()}
                  className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[#0F172A] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1B2944]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Try again
                </button>
              </div>
            )}

            {/* Projects */}
            {!loading && !error && (
              <motion.div
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: {},
                  visible: {
                    transition: { staggerChildren: 0.07 },
                  },
                }}
              >
                {filteredActive.length > 0 && (
                  <motion.section variants={sectionVariants}>
                    <SectionHeading
                      title="Current projects"
                      count={filteredActive.length}
                      description="Projects currently in progress or awaiting their next milestone."
                    />

                    <motion.div
                      initial="hidden"
                      animate="visible"
                      variants={{
                        hidden: {},
                        visible: {
                          transition: { staggerChildren: 0.075 },
                        },
                      }}
                      className={[
                        "mt-5 grid gap-4 lg:gap-5",
                        filteredActive.length === 1
                          ? "max-w-[760px]"
                          : "md:grid-cols-2",
                      ].join(" ")}
                    >
                      {filteredActive.map((project) => (
                        <motion.div
                          key={project.id}
                          variants={cardVariants}
                          className="min-w-0"
                        >
                          <ProjectCard project={project} />
                        </motion.div>
                      ))}
                    </motion.div>
                  </motion.section>
                )}

                {filteredCompleted.length > 0 && (
                  <motion.section
                    variants={sectionVariants}
                    className={filteredActive.length > 0 ? "mt-10 border-t border-[#E9E6E0] pt-8" : ""}
                  >
                    <SectionHeading
                      title="Completed projects"
                      count={filteredCompleted.length}
                      description="A record of the projects you've successfully delivered."
                    />

                    <motion.div
                      initial="hidden"
                      animate="visible"
                      variants={{
                        hidden: {},
                        visible: {
                          transition: { staggerChildren: 0.06 },
                        },
                      }}
                      className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
                    >
                      {filteredCompleted.map((project) => (
                        <motion.div
                          key={project.id}
                          variants={cardVariants}
                          className="min-w-0"
                        >
                          <ProjectCard project={project} compact />
                        </motion.div>
                      ))}
                    </motion.div>
                  </motion.section>
                )}

                {/* Empty state */}
                {filteredProjects.length === 0 && (
                  <div className="flex min-h-[280px] flex-col items-center justify-center px-5 py-10 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E9E6E0] bg-[#F9F8F6]">
                      <Search className="h-5 w-5 text-[#98A2B3]" />
                    </div>

                    <h3 className="mt-4 text-sm font-semibold text-[#0F172A]">
                      {hasActiveFilters
                        ? "No matching projects"
                        : "Your workspace is ready"}
                    </h3>

                    <p className="mt-2 max-w-xs text-xs leading-5 text-[#667085]">
                      {projects.length === 0
                        ? "Your projects will appear here when they become available."
                        : "We couldn't find any projects matching your current search and filters."}
                    </p>

                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl border border-[#E9E6E0] bg-white px-4 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#F4F2EE]"
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </section>

        {/* Workspace footer */}
        {!loading && !error && projects.length > 0 && (
          <motion.footer
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-5 flex flex-col gap-3 rounded-2xl border border-[#E9E6E0] bg-white px-5 py-4 shadow-[0_2px_10px_rgba(15,23,42,0.02)] sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-xs font-semibold text-[#0F172A]">
                Project overview
              </p>
              <p className="mt-1 text-[11px] text-[#98A2B3]">
                Your workspace at a glance.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[#EAF4F1] px-3 py-2 text-[10px] font-medium text-[#397B62]">
                {activeProjects.length} active
              </span>
              <span className="rounded-lg bg-[#F4F2EE] px-3 py-2 text-[10px] font-medium text-[#667085]">
                {completedProjects.length} completed
              </span>
            </div>
          </motion.footer>
        )}
      </div>

      <ProjectActionDialogs
        role={role}
        onProjectCreated={fetchProjects}
      />
    </main>
  );
}

function SectionHeading({
  title,
  count,
  description,
}: {
  title: string;
  count: number;
  description: string;
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-base font-semibold tracking-tight text-[#0F172A]">
            {title}
          </h2>

          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-lg border border-[#E9E6E0] bg-[#F9F8F6] px-2 text-[10px] font-semibold tabular-nums text-[#667085]">
            {count}
          </span>
        </div>

        <p className="mt-1.5 text-xs leading-5 text-[#98A2B3]">
          {description}
        </p>
      </div>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  detail,
  active = false,
  loading = false,
  accent = "navy",
}: {
  icon: typeof FolderKanban;
  label: string;
  value: number;
  detail: string;
  active?: boolean;
  loading?: boolean;
  accent?: "navy" | "teal" | "sage";
}) {
  const accentStyles = {
    navy: {
      strip: "bg-[#0F172A]",
      icon: "bg-[#F1F2F5] text-[#0F172A]",
      value: "text-[#0F172A]",
    },
    teal: {
      strip: "bg-[#5FB3A2]",
      icon: "bg-[#EAF4F1] text-[#397B62]",
      value: "text-[#0F172A]",
    },
    sage: {
      strip: "bg-[#8EAD9B]",
      icon: "bg-[#EDF5F0] text-[#397B62]",
      value: "text-[#0F172A]",
    },
  };

  const styles = accentStyles[accent];

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      className="group relative overflow-hidden rounded-2xl border border-[#E9E6E0] bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.025)] transition-shadow duration-300 hover:shadow-[0_10px_28px_rgba(15,23,42,0.06)] sm:p-5"
    >
      <div className={`absolute inset-x-0 top-0 h-[2px] ${styles.strip}`} />

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${styles.icon}`}>
            <Icon className="h-[17px] w-[17px]" strokeWidth={1.7} />
          </div>

          <span className="text-xs font-medium text-[#667085]">
            {label}
          </span>
        </div>

        {active && !loading && (
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#5FB3A2] opacity-30" />
            <span className="relative h-2 w-2 rounded-full bg-[#5FB3A2]" />
          </span>
        )}
      </div>

      <div className="mt-5 flex items-end justify-between gap-3">
        {loading ? (
          <div className="h-9 w-14 animate-pulse rounded-md bg-[#F4F2EE]" />
        ) : (
          <p className={`text-[29px] font-semibold leading-none tracking-[-0.06em] tabular-nums sm:text-[32px] ${styles.value}`}>
            {value.toString().padStart(2, "0")}
          </p>
        )}

        <span className="pb-0.5 text-right text-[10px] leading-4 text-[#98A2B3]">
          {detail}
        </span>
      </div>
    </motion.div>
  );
}
