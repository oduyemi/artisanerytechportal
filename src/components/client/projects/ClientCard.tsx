
import { UserRound, CalendarDays } from "lucide-react";
import { Project } from "./types";

interface ProjectClientCardProps {
  project: Project;
}

const formatDate = (date: string) => {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(parsed);
};

export function ProjectClientCard({
  project,
}: ProjectClientCardProps) {
  const clientName =
    `${project.client.fname} ${project.client.lname}`.trim();

  return (
    <section className="rounded-[18px] border border-[#E9E6E0] bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.035)] sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[14px] font-semibold tracking-[-0.02em] text-[#0F172A]">
            Project client
          </p>
          <p className="mt-1 text-[11px] text-[#98A2B3]">
            Primary project contact
          </p>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#397B62]">
          <UserRound size={17} strokeWidth={1.7} />
        </div>
      </div>

      {/* Client details */}
      <div className="mt-5 flex items-center gap-3 rounded-xl bg-[#F9F8F6] p-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#E9E6E0]">
          {project.client.image ? (
            <img
              src={project.client.image}
              alt={clientName}
              className="h-full w-full object-cover"
            />
          ) : (
            <UserRound
              className="h-5 w-5 text-[#667085]"
              strokeWidth={1.6}
            />
          )}
        </div>

        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold text-[#0F172A]">
            {clientName || "Client"}
          </p>

          <p className="mt-1 truncate text-[11px] text-[#667085]">
            {project.client.email}
          </p>
        </div>
      </div>

      {/* Timeline */}
      <div className="mt-6">
        <div className="mb-4 flex items-center gap-2">
          <CalendarDays
            size={15}
            className="text-[#5FB3A2]"
            strokeWidth={1.8}
          />
          <p className="text-[11px] font-semibold text-[#344054]">
            Project timeline
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-[#E9E6E0] p-3.5">
            <p className="text-[10px] text-[#98A2B3]">
              Start date
            </p>

            <p className="mt-2 text-[12px] font-semibold text-[#0F172A]">
              {formatDate(project.startDate)}
            </p>
          </div>

          <div className="rounded-xl border border-[#E9E6E0] p-3.5">
            <p className="text-[10px] text-[#98A2B3]">
              Deadline
            </p>

            <p className="mt-2 text-[12px] font-semibold text-[#0F172A]">
              {formatDate(project.deadline)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
