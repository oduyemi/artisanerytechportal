
"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  FolderKanban,
} from "lucide-react";

type ProjectStatus =
  | "Planning"
  | "In Progress"
  | "Completed"
  | "On Hold"
  | "Cancelled";

interface ProjectCardProps {
  id?: string;
  title: string;
  type: string;
  image?: string | null;
  progress: number;
  status: ProjectStatus;
  deadline: string;
  featured?: boolean;
  compact?: boolean;
}

const statusStyles: Record<
  ProjectStatus,
  { dot: string; badge: string }
> = {
  Planning: {
    dot: "bg-[#8195B8]",
    badge: "bg-[#EEF2F8] text-[#607493]",
  },
  "In Progress": {
    dot: "bg-[#568F83]",
    badge: "bg-[#EDF5F1] text-[#477B6F]",
  },
  Completed: {
    dot: "bg-[#89919D]",
    badge: "bg-[#F1F2F3] text-[#69717D]",
  },
  "On Hold": {
    dot: "bg-[#C18C43]",
    badge: "bg-[#FAF3E8] text-[#A47736]",
  },
  Cancelled: {
    dot: "bg-[#BD7373]",
    badge: "bg-[#F9EEEE] text-[#A65F5F]",
  },
};

const formatDeadline = (deadline: string) => {
  const date = new Date(deadline);

  if (Number.isNaN(date.getTime())) return deadline;

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

export const ProjectCard = ({
  id,
  title,
  type,
  image,
  progress,
  status,
  deadline,
  featured = false,
  compact = false,
}: ProjectCardProps) => {
  const formattedDeadline = formatDeadline(deadline);
  const projectHref = id
    ? `/client/projects/${id}`
    : "/client/projects";

  const safeProgress = Math.min(100, Math.max(0, progress));
  const statusStyle = statusStyles[status];

  if (compact) {
    return (
      <Link
        href={projectHref}
        className="group flex min-w-0 items-center gap-3 rounded-xl border border-[#ECEAE6] bg-white p-3 transition-all duration-200 hover:border-[#D7E5DE] hover:bg-[#FDFDFC] hover:shadow-sm"
      >
        <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-lg bg-[#F0EFEC]">
          {image ? (
            <Image
              src={image}
              alt={title}
              fill
              sizes="56px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <FolderKanban
                className="h-5 w-5 text-[#A2A7A5]"
                strokeWidth={1.5}
              />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[12px] font-semibold text-[#202B3D]">
            {title}
          </h3>

          <p className="mt-1 truncate text-[10px] text-[#9299A2]">
            {type}
          </p>

          <span className="mt-2 inline-flex items-center gap-1.5 text-[9px] text-[#7C8792]">
            <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
            {status}
          </span>
        </div>

        <div className="hidden shrink-0 text-right sm:block">
          <p className="text-[10px] font-medium text-[#697482]">
            {formattedDeadline}
          </p>
          <p className="mt-1 text-[9px] text-[#A0A6AE]">
            Deadline
          </p>
        </div>

        <ArrowUpRight
          className="h-4 w-4 shrink-0 text-[#A0A6AE] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#568F83]"
          strokeWidth={1.7}
        />
      </Link>
    );
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      className={[
        "group rounded-xl border border-[#EAE9E5] bg-white transition-shadow duration-200 hover:shadow-[0_8px_26px_rgba(15,23,42,0.05)]",
        featured ? "p-5 sm:p-6" : "p-4",
      ].join(" ")}
    >
      <Link
        href={projectHref}
        className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-[#568F83] focus-visible:ring-offset-4"
      >
        <div className="flex gap-4">
          <div
            className={[
              "relative shrink-0 overflow-hidden rounded-lg bg-[#F0EFEC]",
              featured
                ? "h-[100px] w-[112px] sm:h-[116px] sm:w-[140px]"
                : "h-[78px] w-[88px]",
            ].join(" ")}
          >
            {image ? (
              <Image
                src={image}
                alt={title}
                fill
                sizes={featured ? "(max-width: 640px) 112px, 140px" : "88px"}
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <FolderKanban
                  className="h-7 w-7 text-[#A2A7A5]"
                  strokeWidth={1.3}
                />
              </div>
            )}

            {featured && (
              <span className="absolute left-2 top-2 rounded-md bg-[#172338]/90 px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.08em] text-white backdrop-blur-sm">
                Featured
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="truncate text-[12px] font-semibold tracking-[-0.01em] text-[#202B3D] sm:text-[13px]">
                  {title}
                </h3>

                <p className="mt-1 truncate text-[10px] text-[#9299A2]">
                  {type}
                </p>
              </div>

              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-medium ${statusStyle.badge}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
                {status}
              </span>
            </div>

            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[10px] font-medium text-[#7D8792]">
                  Progress
                </span>

                <span className="text-[11px] font-semibold tabular-nums text-[#28364A]">
                  {safeProgress}%
                </span>
              </div>

              <div
                className="h-1.5 overflow-hidden rounded-full bg-[#EFF0ED]"
                role="progressbar"
                aria-label={`${title} progress`}
                aria-valuenow={safeProgress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${safeProgress}%` }}
                  transition={{
                    duration: 0.8,
                    ease: "easeOut",
                  }}
                  className="h-full rounded-full bg-[#568F83]"
                />
              </div>
            </div>

            <div className="mt-3 flex items-center gap-1.5 text-[10px] text-[#9299A2]">
              <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>Due {formattedDeadline}</span>
            </div>
          </div>
        </div>

        {featured && (
          <div className="mt-5 flex items-center justify-between border-t border-[#F0EFEC] pt-4">
            <span className="text-[10px] text-[#9299A2]">
              Project overview
            </span>

            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#568F83] transition-colors group-hover:text-[#3F7569]">
              Open project
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
            </span>
          </div>
        )}
      </Link>
    </motion.article>
  );
};
