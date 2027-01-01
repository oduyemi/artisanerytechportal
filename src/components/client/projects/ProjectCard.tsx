
"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, FolderKanban } from "lucide-react";
import { motion } from "framer-motion";
import { Project } from "./types";

interface ProjectCardProps {
  project: Project;
  compact?: boolean;
}

export function ProjectCard({
  project,
  compact = false,
}: ProjectCardProps) {
  const isCompleted = project.status === "Completed";

  const statusStyles: Record<string, string> = {
    Completed: "bg-[#EDF5F0] text-[#397B62]",
    "In Progress": "bg-[#EAF4F1] text-[#397B62]",
    Planning: "bg-[#EEF3F6] text-[#587F9B]",
    "On Hold": "bg-[#F8F2E7] text-[#A77B32]",
    Cancelled: "bg-[#F8EEEE] text-[#B65B58]",
  };

  const statusClass =
    statusStyles[project.status] ??
    "bg-[#F4F2EE] text-[#667085]";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="group"
    >
      <Link
        href={`/client/projects/${project.id}`}
        className="block overflow-hidden rounded-[18px] border border-[#E9E6E0] bg-white shadow-[0_3px_14px_rgba(15,23,42,0.035)] transition-all duration-300 hover:border-[#D8E6E1] hover:shadow-[0_12px_32px_rgba(15,23,42,0.08)]"
      >
        {/* Image */}
        <div
          className={[
            "relative overflow-hidden bg-[#F4F2EE]",
            compact ? "aspect-[1.7/1]" : "aspect-[1.8/1]",
          ].join(" ")}
        >
          {project.image ? (
            <Image
              src={project.image}
              alt={project.title}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className={[
                "object-cover transition-transform duration-700",
                "group-hover:scale-[1.04]",
                isCompleted ? "grayscale-[0.12]" : "",
              ].join(" ")}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#98A2B3]">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/80">
                <FolderKanban size={20} strokeWidth={1.5} />
              </div>
              <span className="text-[10px] font-medium">
                Project workspace
              </span>
            </div>
          )}

          {/* Image overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/30 via-transparent to-transparent opacity-60" />

          {/* Status */}
          <span
            className={[
              "absolute right-3 top-3 rounded-full px-3 py-1.5",
              "text-[10px] font-semibold shadow-sm backdrop-blur-md",
              statusClass,
            ].join(" ")}
          >
            {project.status}
          </span>

          {/* Progress */}
          {!isCompleted && (
            <div className="absolute bottom-0 left-0 right-0 h-[4px] bg-white/40">
              <motion.div
                initial={{ width: 0 }}
                animate={{
                  width: `${project.progress}%`,
                }}
                transition={{
                  duration: 0.8,
                  ease: [0.22, 1, 0.36, 1] as const,
                }}
                className="h-full bg-[#5FB3A2]"
              />
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate text-[14px] font-semibold tracking-[-0.02em] text-[#0F172A] transition-colors group-hover:text-[#397B62]">
                {project.title}
              </h3>

              <p className="mt-1.5 text-[11px] text-[#98A2B3]">
                {project.type}
              </p>
            </div>

            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#E9E6E0] text-[#667085] transition-all duration-200 group-hover:border-[#5FB3A2] group-hover:bg-[#EAF4F1] group-hover:text-[#397B62]">
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={1.7}
              />
            </span>
          </div>

          {!isCompleted && (
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[10px] font-medium text-[#98A2B3]">
                  Project progress
                </span>

                <span className="text-[11px] font-semibold tabular-nums text-[#344054]">
                  {project.progress}%
                </span>
              </div>

              <div className="h-1.5 overflow-hidden rounded-full bg-[#F0EEE9]">
                <div
                  className="h-full rounded-full bg-[#5FB3A2] transition-all duration-500"
                  style={{
                    width: `${project.progress}%`,
                  }}
                />
              </div>
            </div>
          )}

          {isCompleted && (
            <div className="mt-5 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#397B62]" />
              <span className="text-[10px] font-medium text-[#397B62]">
                Project completed
              </span>
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
