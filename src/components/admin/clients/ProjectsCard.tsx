"use client";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, CalendarDays } from "lucide-react";
import type { ClientProject } from "./ClientDetailTypes";
import { formatClientDate, getProjectProgress } from "./ClientDetailTypes";


interface ClientProjectsCardProps {
  projects: ClientProject[];
  loading?: boolean;
  onViewAll?: () => void;
  compact?: boolean;
}



function ProjectStatus({ status }: { status?: string }) {
  const value = status || "Planning";

  const styles =
    value === "Completed"
      ? "border-[#D7E8DD] bg-[#EDF5F0] text-[#397B62]"
      : value === "On Hold" || value === "Cancelled"
        ? "border-[#E9E6E0] bg-[#F4F2EE] text-[#667085]"
        : value === "In Progress"
          ? "border-[#D5EAE5] bg-[#EAF4F1] text-[#397F70]"
          : "border-[#E5EAF0] bg-[#F4F6F8] text-[#587F9B]";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-medium ${styles}`}
    >
      {value}
    </span>
  );
}

export const ClientProjectsCard = ({
  projects,
  loading = false,
  onViewAll,
  compact = false,
}: ClientProjectsCardProps) => {
  const visibleProjects = compact ? projects.slice(0, 3) : projects;

  return (
    <section className="overflow-hidden rounded-2xl border border-[#E9E6E0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.025)]">
      <div className="flex items-center justify-between border-b border-[#E9E6E0] px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#4C9F8E]">
            <BriefcaseBusiness size={17} strokeWidth={1.8} />
          </span>

          <div>
            <h2 className="text-sm font-semibold tracking-tight text-[#0F172A]">
              Projects
            </h2>
            <p className="mt-0.5 text-xs text-[#98A2B3]">
              {projects.length}{" "}
              {projects.length === 1 ? "project" : "projects"} assigned
            </p>
          </div>
        </div>

        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-[#667085] transition-colors hover:bg-[#EAF4F1] hover:text-[#397F70]"
          >
            View all
            <ArrowRight size={14} />
          </button>
        )}
      </div>

      <div className="divide-y divide-[#F0EEEA] px-5">
        {loading &&
          Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="space-y-3 py-5">
              <div className="h-3.5 w-2/3 animate-pulse rounded-md bg-[#F0EEEA]" />
              <div className="h-2 w-full animate-pulse rounded-full bg-[#F4F2EE]" />
              <div className="h-2.5 w-1/3 animate-pulse rounded-md bg-[#F4F2EE]" />
            </div>
          ))}

        {!loading && visibleProjects.length === 0 && (
          <div className="px-3 py-12 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4F2EE] text-[#98A2B3]">
              <BriefcaseBusiness size={21} strokeWidth={1.5} />
            </span>

            <p className="mt-3 text-sm font-semibold text-[#344054]">
              No projects yet
            </p>

            <p className="mx-auto mt-1 max-w-[230px] text-xs leading-5 text-[#98A2B3]">
              Projects assigned to this client will appear here.
            </p>
          </div>
        )}

        {!loading &&
          visibleProjects.map((project) => {
            const progress = getProjectProgress(project);

            return (
              <div key={project._id} className="py-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E9E6E0] bg-[#F8F7F4] text-[#667085]">
                    <BriefcaseBusiness size={17} strokeWidth={1.7} />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <Link
                        href={`/admin/projects/${project._id}`}
                        className="min-w-0 text-[13px] font-semibold text-[#0F172A] transition-colors hover:text-[#397F70]"
                      >
                        {project.title}
                      </Link>

                      <span className="shrink-0 text-xs font-semibold tabular-nums text-[#344054]">
                        {progress}%
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <ProjectStatus status={project.status} />

                      {project.deadline && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-[#98A2B3]">
                          <CalendarDays size={12} />
                          Due {formatClientDate(project.deadline)}
                        </span>
                      )}
                    </div>

                    <div
                      className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#F0EEEA]"
                      role="progressbar"
                      aria-label={`${project.title} progress`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={progress}
                    >
                      <div
                        className="h-full rounded-full bg-[#5FB3A2] transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </section>
  );
};