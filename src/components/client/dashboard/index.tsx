
"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock3,
  FolderKanban,
  FolderOpen,
  RefreshCw,
  Sparkles,
  Activity,
} from "lucide-react";

import { DashboardHeader } from "@/components/client/layout/Header";
import { StatCard } from "@/components/client/layout/StatsCard";
import { ProjectCard } from "@/components/client/layout/ProjectCard";
import { ActionRequired } from "@/components/client/layout/ActionRequired";
import { RecentActivity } from "@/components/client/layout/RecentActivities";
import ProjectActionDialogs from "@/components/client/projects/ActionDialogs";
import { useAuth } from "@/context/AuthContext";

type ProjectStatus =
  | "Planning"
  | "In Progress"
  | "Completed"
  | "On Hold"
  | "Cancelled";

type UserRole = "user" | "admin";

interface Project {
  _id: string;
  title: string;
  type: string;
  image?: string | null;
  progress: number;
  status: ProjectStatus;
  startDate: string;
  deadline: string;
  description?: string;
  cloudinaryFolder?: string;
  client: {
    _id: string;
    fname: string;
    lname: string;
    email: string;
    image?: string | null;
    role: UserRole;
  };
  createdAt?: string;
  updatedAt?: string;
}

const formatDate = (date: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.075,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 14,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut" as const,
    },
  },
};

const SectionHeading = ({
  eyebrow,
  title,
  description,
  count,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  count?: number;
  action?: React.ReactNode;
}) => (
  <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div className="min-w-0">
      {eyebrow && (
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#568F83]">
          {eyebrow}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-[22px] font-semibold tracking-[-0.045em] text-[#172338] sm:text-[25px]">
          {title}
        </h2>

        {typeof count === "number" && (
          <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg border border-[#DCE9E1] bg-[#EDF4EF] px-2 text-[12px] font-bold tabular-nums text-[#397B62]">
            {count}
          </span>
        )}
      </div>

      <p className="mt-2 text-[14px] leading-6 text-[#737E8B]">
        {description}
      </p>
    </div>

    {action}
  </div>
);

const SectionLink = ({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) => (
  <Link
    href={href}
    className="group inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#E7E9E4] bg-white px-4 text-[13px] font-semibold text-[#344253] shadow-sm transition-all duration-200 hover:border-[#BBD4C8] hover:bg-[#F2F7F3] hover:text-[#397B62] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2] focus-visible:ring-offset-2"
  >
    {children}

    <ArrowRight
      size={15}
      strokeWidth={2}
      className="transition-transform duration-200 group-hover:translate-x-1"
    />
  </Link>
);

const LoadingProjectCard = () => (
  <div className="animate-pulse rounded-2xl border border-[#E8E9E4] bg-white p-5 shadow-sm sm:p-6">
    <div className="flex gap-4">
      <div className="h-24 w-28 shrink-0 rounded-xl bg-[#F0F1ED] sm:h-28 sm:w-32" />

      <div className="min-w-0 flex-1 space-y-4 py-1">
        <div className="h-4 w-2/5 rounded bg-[#ECEEE9]" />
        <div className="h-3 w-4/5 rounded bg-[#F0F1ED]" />
        <div className="mt-5 h-2 w-full rounded-full bg-[#ECEEE9]" />
      </div>
    </div>
  </div>
);

export function ClientDashboard() {
  const { user, loading: userLoading } = useAuth();

  const firstName = user?.fname?.trim();

  const role: UserRole | null =
    user?.role === "admin" || user?.role === "user"
      ? user.role
      : null;

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [unreadCount, setUnreadCount] = useState(0);
  const [pendingActionCount, setPendingActionCount] = useState(0);

  const projectRequestRef = useRef<AbortController | null>(null);

  // Fetch projects
  const fetchProjects = useCallback(async () => {
    projectRequestRef.current?.abort();

    const controller = new AbortController();
    projectRequestRef.current = controller;

    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/projects", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        signal: controller.signal,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error || "Unable to load your projects."
        );
      }

      if (!controller.signal.aborted) {
        setProjects(
          Array.isArray(data.projects) ? data.projects : []
        );
      }
    } catch (err) {
      if (
        err instanceof Error &&
        err.name === "AbortError"
      ) {
        return;
      }

      console.error("FETCH DASHBOARD PROJECTS ERROR:", err);

      if (!controller.signal.aborted) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your projects."
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchProjects();

    return () => {
      projectRequestRef.current?.abort();
    };
  }, [fetchProjects]);

  // Project groupings
  const activeProjects = useMemo(
    () =>
      projects.filter(
        (project) =>
          project.status !== "Completed" &&
          project.status !== "Cancelled"
      ),
    [projects]
  );

  const pastProjects = useMemo(
    () =>
      projects.filter(
        (project) => project.status === "Completed"
      ),
    [projects]
  );

  // Notifications and pending actions
  useEffect(() => {
    const controller = new AbortController();

    const fetchDashboardCounts = async () => {
      const [notificationsResult, actionsResult] =
        await Promise.allSettled([
          fetch("/api/notifications/unread-count", {
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }),

          fetch("/api/tasks/action-required", {
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }),
        ]);

      if (controller.signal.aborted) return;

      if (notificationsResult.status === "fulfilled") {
        try {
          const response = notificationsResult.value;

          if (response.ok) {
            const data = await response.json();

            if (
              !controller.signal.aborted &&
              data.success &&
              typeof data.unreadCount === "number"
            ) {
              setUnreadCount(
                Math.max(0, data.unreadCount)
              );
            }
          }
        } catch (err) {
          if (!controller.signal.aborted) {
            console.error(
              "FETCH DASHBOARD NOTIFICATIONS ERROR:",
              err
            );
          }
        }
      }

      if (actionsResult.status === "fulfilled") {
        try {
          const response = actionsResult.value;

          if (response.ok) {
            const data = await response.json();

            if (
              !controller.signal.aborted &&
              data.success &&
              typeof data.count === "number"
            ) {
              setPendingActionCount(
                Math.max(0, data.count)
              );
            }
          }
        } catch (err) {
          if (!controller.signal.aborted) {
            console.error(
              "FETCH PENDING ACTIONS ERROR:",
              err
            );
          }
        }
      }
    };

    const refresh = () => {
      if (document.visibilityState === "visible") {
        void fetchDashboardCounts();
      }
    };

    void fetchDashboardCounts();

    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);

    return () => {
      controller.abort();

      window.removeEventListener("focus", refresh);

      document.removeEventListener(
        "visibilitychange",
        refresh
      );
    };
  }, []);

  const today = formatDate(new Date());

  return (
    <div className="min-h-screen bg-[#F7F7F3]">
      <DashboardHeader />

      <main className="mx-auto w-full max-w-[1600px] px-4 pb-20 pt-6 sm:px-7 sm:pt-8 lg:px-10 lg:pt-10 xl:px-12">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-11 sm:space-y-14"
        >
          {/* Welcome Hero */}
          <motion.section
            variants={itemVariants}
            className="relative isolate overflow-hidden rounded-[24px] bg-[#0F172A] shadow-[0_18px_55px_rgba(15,23,42,0.12)] sm:rounded-[28px]"
          >
            {/* Decorative background */}
            <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
              <div className="absolute -right-24 -top-36 h-[420px] w-[420px] rounded-full border border-white/[0.07]" />

              <div className="absolute -right-10 -top-20 h-[320px] w-[320px] rounded-full border border-white/[0.07]" />

              <div className="absolute -bottom-48 right-[15%] h-[400px] w-[400px] rounded-full bg-[#5FB3A2]/10 blur-[90px]" />

              <div className="absolute right-[38%] top-0 h-full w-px bg-gradient-to-b from-transparent via-white/[0.05] to-transparent" />
            </div>

            <div className="relative px-6 py-9 sm:px-9 sm:py-11 lg:px-12 lg:py-14">
              <div className="flex flex-col justify-between gap-9 lg:flex-row lg:items-end">
                <div className="max-w-2xl">
                  <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#5FB3A2]/25 bg-[#5FB3A2]/10 px-3.5 py-2">
                    <Sparkles
                      size={14}
                      className="text-[#8ED2C0]"
                    />

                    <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-gray-400">
                      Your workspace
                    </span>
                  </div>

                  <h1 className="text-[34px] font-semibold leading-[1.12] tracking-[-0.055em] text-white sm:text-[43px] lg:text-[52px]">
                    {userLoading
                      ? "Welcome back"
                      : `Hello${firstName ? `, ${firstName}` : ""}`}

                    <span className="text-[#76C6B3]">.</span>
                  </h1>

                  <p className="mt-5 max-w-xl text-[15px] leading-7 text-gray-400 sm:text-[16px]">
                    Everything you need to keep your projects
                    moving. Follow progress, manage outstanding
                    tasks and stay connected with your team.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
                  <div className="inline-flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur-md">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#76C6B3] opacity-30" />

                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#76C6B3]" />
                    </span>

                    <span className="text-[13px] font-medium text-gray-400">
                      Workspace overview
                    </span>
                  </div>

                  <p className="text-[13px] font-medium text-[#A0ACBC]">
                    {today}
                  </p>
                </div>
              </div>
            </div>

            {/* Brand accent */}
            <div className="h-1 bg-gradient-to-r from-[#5FB3A2] via-[#8CCABD] to-transparent" />
          </motion.section>

          {/* Statistics */}
          <motion.section variants={itemVariants}>
            {/* <SectionHeading
              eyebrow="Your workspace"
              title="At a glance"
              description="A clear overview of your projects and what's happening."
            /> */}

            <div className="my-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="min-w-0">
                <StatCard
                  value={loading ? "—" : activeProjects.length}
                  label="Active projects"
                  icon={
                    <FolderKanban
                      size={21}
                      strokeWidth={1.8}
                    />
                  }
                />
              </div>

              <Link
                href="/client/tasks"
                aria-label={`${pendingActionCount} tasks requiring action`}
                className="min-w-0 rounded-2xl outline-none transition-transform hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[#5FB3A2] focus-visible:ring-offset-2"
              >
                <StatCard
                  value={pendingActionCount}
                  label="Pending actions"
                  icon={
                    <Clock3
                      size={21}
                      strokeWidth={1.8}
                    />
                  }
                />
              </Link>

              <Link
                href="/client/notifications"
                aria-label={`${unreadCount} unread notifications`}
                className="min-w-0 rounded-2xl outline-none transition-transform hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[#5FB3A2] focus-visible:ring-offset-2"
              >
                <StatCard
                  value={unreadCount}
                  label="Unread notifications"
                  icon={
                    <Bell
                      size={21}
                      strokeWidth={1.8}
                    />
                  }
                />
              </Link>

              <div className="min-w-0">
                <StatCard
                  value={loading ? "—" : pastProjects.length}
                  label="Completed projects"
                  icon={
                    <CheckCircle2
                      size={21}
                      strokeWidth={1.8}
                    />
                  }
                />
              </div>
            </div>
          </motion.section>

          {/* Current projects */}
          <motion.section variants={itemVariants}>
            <SectionHeading
              eyebrow="Your work"
              title="Current projects"
              description="Track progress and stay up to date with your ongoing work."
              count={loading ? undefined : activeProjects.length}
              action={
                <SectionLink href="/client/projects">
                  All projects
                </SectionLink>
              }
            />

            {loading ? (
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                {[1, 2].map((item) => (
                  <LoadingProjectCard key={item} />
                ))}
              </div>
            ) : error ? (
              <div className="rounded-[22px] border border-[#E8E9E4] bg-white px-6 py-14 text-center shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F8F2E9] text-[#A47736]">
                  <RefreshCw size={22} />
                </div>

                <h3 className="mt-5 text-[18px] font-semibold tracking-tight text-[#172338]">
                  We couldn't load your projects
                </h3>

                <p className="mx-auto mt-3 max-w-md text-[14px] leading-6 text-[#737E8B]">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={() => void fetchProjects()}
                  className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 text-[13px] font-semibold text-white transition hover:bg-[#263750] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2] focus-visible:ring-offset-2"
                >
                  <RefreshCw size={15} />
                  Try again
                </button>
              </div>
            ) : activeProjects.length > 0 ? (
              <div
                className={`grid grid-cols-1 gap-5 ${
                  activeProjects.length > 1
                    ? "xl:grid-cols-2"
                    : "max-w-4xl"
                }`}
              >
                {activeProjects.map((project) => (
                  <ProjectCard
                    key={project._id}
                    id={project._id}
                    title={project.title}
                    type={project.type}
                    image={project.image}
                    progress={project.progress}
                    status={project.status}
                    deadline={project.deadline}
                    featured={activeProjects.length === 1}
                  />
                ))}
              </div>
            ) : (
              <div className="relative overflow-hidden rounded-[22px] border border-dashed border-[#D8DED8] bg-white px-6 py-14 text-center sm:py-16">
                <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-[#EDF4EF] blur-3xl" />

                <div className="relative">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[20px] bg-[#EDF4EF] text-[#568F83]">
                    <FolderOpen
                      size={27}
                      strokeWidth={1.6}
                    />
                  </div>

                  <h3 className="mt-6 text-[19px] font-semibold tracking-tight text-[#172338]">
                    No active projects yet
                  </h3>

                  <p className="mx-auto mt-3 max-w-md text-[14px] leading-7 text-[#737E8B]">
                    When a project is assigned to you, it will
                    appear here. You can also submit a request
                    to get started.
                  </p>

                  <Link
                    href="/client/projects"
                    className="group mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 text-[13px] font-semibold text-white shadow-sm transition-all hover:bg-[#263750] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2] focus-visible:ring-offset-2"
                  >
                    Explore projects

                    <ArrowRight
                      size={16}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              </div>
            )}
          </motion.section>

          <motion.section
            variants={itemVariants}
            className="mt-6 grid grid-cols-1 items-start gap-6 xl:grid-cols-2"
          >
            <div className="min-w-0">
              <ActionRequired />
            </div>

            <div className="min-w-0 overflow-hidden rounded-[22px] border border-[#E8E9E4] bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.025)] sm:p-6">
              <RecentActivity />
            </div>
          </motion.section>

          {/* Completed projects */}
          {!loading && pastProjects.length > 0 && (
            <motion.section variants={itemVariants}>
              <SectionHeading
                eyebrow="Your achievements"
                title="Completed projects"
                description="A record of the work you've successfully completed."
                count={pastProjects.length}
                action={
                  <SectionLink href="/client/projects">
                    View archive
                  </SectionLink>
                }
              />

              <div className="space-y-4">
                {pastProjects.map((project) => (
                  <ProjectCard
                    key={project._id}
                    id={project._id}
                    title={project.title}
                    type={project.type}
                    image={project.image}
                    progress={project.progress}
                    status={project.status}
                    deadline={project.deadline}
                    compact
                  />
                ))}
              </div>
            </motion.section>
          )}
        </motion.div>
      </main>

      <ProjectActionDialogs
        role={role}
        onProjectCreated={fetchProjects}
      />
    </div>
  );
}
