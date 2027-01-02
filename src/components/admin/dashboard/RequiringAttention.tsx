
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  CircleAlert,
  Clock3,
  FolderOpen,
} from "lucide-react";

type ProjectStatus =
  | "Planning"
  | "In Progress"
  | "Completed"
  | "On Hold"
  | "Cancelled";

interface AdminProject {
  _id: string;
  title: string;
  type?: string;
  status: ProjectStatus | string;
  progress?: number;
  deadline?: string | null;
  client?: {
    _id?: string;
    fname?: string;
    lname?: string;
    email?: string;
  } | string | null;
  updatedAt?: string;
}

interface ProjectsResponse {
  success?: boolean;
  projects?: AdminProject[];
  data?: AdminProject[] | { projects?: AdminProject[] };
  error?: string;
}

function getProjects(data: ProjectsResponse): AdminProject[] {
  if (Array.isArray(data.projects)) return data.projects;
  if (Array.isArray(data.data)) return data.data;

  if (
    data.data &&
    !Array.isArray(data.data) &&
    Array.isArray(data.data.projects)
  ) {
    return data.data.projects;
  }

  return [];
}

function clientName(client: AdminProject["client"]) {
  if (!client) return "—";
  if (typeof client === "string") return "Client";

  return (
    [client.fname, client.lname].filter(Boolean).join(" ") || "Client"
  );
}

function formatDeadline(value?: string | null) {
  if (!value) return "Not set";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function isOverdue(project: AdminProject) {
  if (
    !project.deadline ||
    project.status === "Completed" ||
    project.status === "Cancelled"
  ) {
    return false;
  }

  const deadline = new Date(project.deadline);
  if (Number.isNaN(deadline.getTime())) return false;

  deadline.setHours(23, 59, 59, 999);
  return deadline.getTime() < Date.now();
}

function statusStyle(status: string, overdue: boolean) {
  if (overdue) {
    return "border-[#E9C9C7] bg-[#F8EEEE] text-[#B65B58]";
  }

  switch (status) {
    case "Completed":
      return "border-[#D6E7DC] bg-[#EDF5F0] text-[#397B62]";

    case "In Progress":
      return "border-[#D6E5EC] bg-[#EEF3F6] text-[#587F9B]";

    case "On Hold":
      return "border-[#E9DEC7] bg-[#F8F2E7] text-[#A77B32]";

    case "Planning":
      return "border-[#E9E6E0] bg-[#F4F2EE] text-[#667085]";

    case "Cancelled":
      return "border-[#E9C9C7] bg-[#F8EEEE] text-[#B65B58]";

    default:
      return "border-[#E9E6E0] bg-white text-[#667085]";
  }
}

function StatusIndicator({
  status,
  overdue,
}: {
  status: string;
  overdue: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusStyle(
        status,
        overdue
      )}`}
    >
      {overdue ? (
        <CircleAlert size={11} />
      ) : (
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
      )}

      {overdue ? "Overdue" : status}
    </span>
  );
}

function ProjectSkeleton() {
  return (
    <div className="space-y-4 p-5">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-4"
        >
          <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-[#F4F2EE]" />

          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-3 w-2/3 animate-pulse rounded bg-[#F4F2EE]" />
            <div className="h-2.5 w-1/3 animate-pulse rounded bg-[#F8F7F4]" />
          </div>

          <div className="hidden h-6 w-20 animate-pulse rounded-full bg-[#F4F2EE] sm:block" />
          <div className="hidden h-3 w-16 animate-pulse rounded bg-[#F4F2EE] lg:block" />
        </div>
      ))}
    </div>
  );
}

export default function ProjectsRequiringAttention() {
  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadProjects() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/projects", {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load projects.");
        }

        const data = (await response.json()) as ProjectsResponse;
        const allProjects = getProjects(data);

        const attentionProjects = allProjects
          .filter(
            (project) =>
              project.status !== "Completed" &&
              project.status !== "Cancelled"
          )
          .sort((a, b) => {
            const overdueDifference =
              Number(isOverdue(b)) - Number(isOverdue(a));

            if (overdueDifference !== 0) {
              return overdueDifference;
            }

            const deadlineA = a.deadline
              ? new Date(a.deadline).getTime()
              : Infinity;

            const deadlineB = b.deadline
              ? new Date(b.deadline).getTime()
              : Infinity;

            return deadlineA - deadlineB;
          })
          .slice(0, 5);

        setProjects(attentionProjects);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load projects."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadProjects();

    return () => controller.abort();
  }, []);

  const overdueCount = projects.filter(isOverdue).length;

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-[#E9E6E0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.025)]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E9E6E0] px-5 py-5 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#397B62]">
            <BriefcaseBusiness size={18} />
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-semibold tracking-tight text-[#0F172A]">
              Projects requiring attention
            </h2>

            <p className="mt-1 text-xs text-[#667085]">
              Keep track of ongoing client work
            </p>
          </div>
        </div>

        <Link
          href="/admin/projects"
          className="group inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#667085] transition-all hover:bg-[#EAF4F1] hover:text-[#397B62]"
        >
          View all
          <ArrowRight
            size={14}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </div>

      {/* Summary */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[#E9E6E0] bg-[#F8F7F4]/70 px-5 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <FolderOpen size={13} className="text-[#667085]" />

          <span className="text-xs text-[#667085]">
            <span className="font-semibold text-[#0F172A]">
              {loading ? "—" : projects.length}
            </span>{" "}
            active projects shown
          </span>
        </div>

        {!loading && overdueCount > 0 && (
          <div className="flex items-center gap-2">
            <CircleAlert size={13} className="text-[#B65B58]" />

            <span className="text-xs font-medium text-[#B65B58]">
              {overdueCount} overdue
            </span>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E9E6E0] bg-[#FCFBF9]">
              {["Project", "Client", "Status", "Deadline", "Progress"].map(
                (heading) => (
                  <th
                    key={heading}
                    className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.09em] text-[#98A2B3] sm:px-6"
                  >
                    {heading}
                  </th>
                )
              )}
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="p-0">
                  <ProjectSkeleton />
                </td>
              </tr>
            )}

            {!loading && error && (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#F8EEEE] text-[#B65B58]">
                    <CircleAlert size={19} />
                  </div>

                  <p className="mt-3 text-sm font-semibold text-[#0F172A]">
                    Projects unavailable
                  </p>

                  <p className="mt-1 text-xs text-[#667085]">
                    {error}
                  </p>

                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="mt-4 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#263550]"
                  >
                    Retry
                  </button>
                </td>
              </tr>
            )}

            {!loading && !error && projects.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-14 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF4F1] text-[#5FB3A2]">
                    <BriefcaseBusiness size={21} />
                  </div>

                  <p className="mt-3 text-sm font-semibold text-[#0F172A]">
                    All caught up
                  </p>

                  <p className="mt-1 text-xs text-[#667085]">
                    No active projects need attention right now.
                  </p>
                </td>
              </tr>
            )}

            {!loading &&
              !error &&
              projects.map((project) => {
                const overdue = isOverdue(project);
                const progress = Math.min(
                  100,
                  Math.max(0, project.progress ?? 0)
                );

                return (
                  <tr
                    key={project._id}
                    className="group border-b border-[#F0EEEB] transition-colors last:border-0 hover:bg-[#FCFBF9]"
                  >
                    <td className="px-5 py-4 sm:px-6">
                      <Link
                        href={`/admin/projects/${project._id}`}
                        className="block max-w-[190px] truncate text-xs font-semibold text-[#0F172A] transition-colors hover:text-[#397B62] hover:underline hover:underline-offset-4"
                      >
                        {project.title}
                      </Link>

                      {project.type && (
                        <p className="mt-1.5 max-w-[190px] truncate text-[11px] text-[#98A2B3]">
                          {project.type}
                        </p>
                      )}
                    </td>

                    <td className="px-5 py-4 text-xs text-[#667085] sm:px-6">
                      {clientName(project.client)}
                    </td>

                    <td className="px-5 py-4 sm:px-6">
                      <StatusIndicator
                        status={project.status}
                        overdue={overdue}
                      />
                    </td>

                    <td className="px-5 py-4 sm:px-6">
                      <div
                        className={`flex items-center gap-2 whitespace-nowrap text-xs ${
                          overdue
                            ? "font-semibold text-[#B65B58]"
                            : "text-[#667085]"
                        }`}
                      >
                        <CalendarDays
                          size={13}
                          className={
                            overdue ? "text-[#B65B58]" : "text-[#98A2B3]"
                          }
                        />

                        {formatDeadline(project.deadline)}
                      </div>
                    </td>

                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex min-w-[110px] items-center gap-3">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F0EEEB]">
                          <div
                            className={`h-full rounded-full transition-all ${
                              progress === 100
                                ? "bg-[#397B62]"
                                : "bg-[#5FB3A2]"
                            }`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>

                        <span className="w-8 text-right text-[11px] font-semibold tabular-nums text-[#667085]">
                          {progress}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      {!loading && !error && projects.length > 0 && (
        <div className="flex items-center justify-between gap-3 border-t border-[#E9E6E0] bg-[#FCFBF9] px-5 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <Clock3 size={13} className="text-[#98A2B3]" />

            <span className="text-[10px] text-[#98A2B3]">
              Sorted by deadline and urgency
            </span>
          </div>

          <Link
            href="/admin/projects"
            className="text-[10px] font-semibold text-[#397B62] transition-colors hover:text-[#0F172A]"
          >
            Manage projects
          </Link>
        </div>
      )}
    </section>
  );
}
