import { CalendarDays, Clock3, UserRound } from "lucide-react";
import { Project } from "./types";

interface ProjectInfoProps {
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

export function ProjectInfo({
  project,
}: ProjectInfoProps) {
  const clientName =
    `${project.client.fname} ${project.client.lname}`.trim();

  const details = [
    {
      label: "Client",
      value: clientName || "Client",
      icon: UserRound,
    },
    {
      label: "Start Date",
      value: formatDate(project.startDate),
      icon: CalendarDays,
    },
    {
      label: "Deadline",
      value: formatDate(project.deadline),
      icon: Clock3,
    },
  ];

  return (
    <section className="overflow-hidden rounded-[18px] border border-[#E9E6E0] bg-white shadow-[0_3px_12px_rgba(15,23,42,0.025)]">
      {/* Section heading */}
      <div className="border-b border-[#F0EDE8] px-5 py-5 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#98A2B3]">
            Project details
          </p>
        </div>

        <h2 className="mt-2 text-[18px] font-semibold tracking-[-0.03em] text-[#0F172A]">
          Project Information
        </h2>

        <p className="mt-1 text-[13px] leading-relaxed text-[#667085]">
          Key details and timeline for this project.
        </p>
      </div>

      <div className="p-5 sm:p-6">
        {/* Project metadata */}
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {details.map((detail) => {
            const Icon = detail.icon;

            return (
              <div
                key={detail.label}
                className="rounded-[14px] border border-[#E9E6E0] bg-[#F9F8F6] p-4 transition-colors hover:bg-[#F4F2EE]"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#EAF4F1] text-[#4C9F8E]">
                    <Icon size={15} strokeWidth={1.8} />
                  </div>

                  <dt className="text-[12px] font-medium text-[#667085]">
                    {detail.label}
                  </dt>
                </div>

                <dd className="mt-3 break-words text-[14px] font-semibold text-[#0F172A]">
                  {detail.value}
                </dd>
              </div>
            );
          })}
        </dl>

        {/* Description */}
        <div className="mt-5 rounded-[14px] border border-[#E9E6E0] bg-white p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#667085]">
              About this project
            </p>
          </div>

          <p className="mt-3 max-w-3xl whitespace-pre-wrap text-[13px] leading-[1.85] text-[#475467]">
            {project.description || "No description provided."}
          </p>
        </div>
      </div>
    </section>
  );
}