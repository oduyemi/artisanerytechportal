
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  CircleDot,
  Layers3,
} from "lucide-react";

import { ProjectHeader } from "./Header";
import { ProjectClientCard } from "./ClientCard";
import { ProjectTabs, ProjectTab } from "./Tabs";
import { ProjectInfo } from "./Info";
import { ActionRequired } from "./ActionRequired";
import { Project } from "./types";
import { actionItems } from "./data";

interface ProjectOverviewProps {
  project: Project;
}

export function ProjectOverview({
  project,
}: ProjectOverviewProps) {
  const [activeTab, setActiveTab] =
    useState<ProjectTab>("Overview");

  return (
    <div className="min-h-full bg-[#F8F7F4]">
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-9">
        {/* Back navigation */}
        <Link
          href="/client/projects"
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E9E6E0] bg-white px-3.5 py-2 text-xs font-medium text-[#667085] shadow-sm transition-all hover:border-[#5FB3A2] hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
          Back to Projects
        </Link>

        {/* Project hero */}
        <section className="relative isolate overflow-hidden rounded-[24px] bg-[#0F172A] px-5 py-7 shadow-[0_12px_35px_rgba(15,23,42,0.12)] sm:px-8 sm:py-9 lg:px-10 lg:py-10">
          {/* Decorative elements */}
          <div className="pointer-events-none absolute -right-16 -top-32 -z-10 h-[390px] w-[390px] rounded-full border border-white/[0.07]" />
          <div className="pointer-events-none absolute -right-4 -top-20 -z-10 h-[270px] w-[270px] rounded-full border border-white/[0.08]" />
          <div className="pointer-events-none absolute right-12 top-8 -z-10 h-[150px] w-[150px] rounded-full border border-[#5FB3A2]/20" />
          <div className="pointer-events-none absolute -right-10 bottom-0 -z-10 h-48 w-48 rounded-full bg-[#5FB3A2]/10 blur-[70px]" />

          <div className="relative">
            {/* Eyebrow */}
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[10px] font-medium tracking-wide text-white/65">
                <BriefcaseBusiness className="h-3 w-3 text-[#76C6B3]" />
                Client workspace
              </span>

              <span className="text-white/25">/</span>

              <span className="text-[10px] font-medium text-white/55">
                Project overview
              </span>
            </div>

            <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
              <div className="max-w-2xl">
                <div className="mb-3 flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-[#76C6B3]">
                    Your project
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.04em] text-white sm:text-[36px] lg:text-[42px]">
                    {project.title}
                    <span className="text-[#76C6B3]">.</span>
                  </h1>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5FB3A2]/25 bg-[#5FB3A2]/10 px-3 py-1.5 text-[10px] font-medium text-[#A8DED1]">
                    <CircleDot className="h-3 w-3" />
                    Active workspace
                  </span>
                </div>

                <p className="mt-3 max-w-xl text-[13px] leading-6 text-white/55 sm:text-sm">
                  Keep track of your project, review important details,
                  and stay up to date with everything happening along
                  the way.
                </p>
              </div>

              <div className="flex items-center gap-3 lg:justify-end">
                <div className="flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-3.5">
                  <Layers3 className="h-4 w-4 text-[#76C6B3]" />
                  <span className="text-xs font-medium text-white/75">
                    Project workspace
                  </span>
                </div>

                <Link
                  href="/client/projects"
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#5FB3A2] px-4 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#76C6B3]"
                >
                  All projects
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom accent */}
          <div className="absolute bottom-0 left-0 h-[3px] w-full bg-gradient-to-r from-[#5FB3A2] via-[#5FB3A2]/40 to-transparent" />
        </section>

        {/* Project summary */}
        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="min-w-0 rounded-[18px] border border-[#E9E6E0] bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#98A2B3]">
                Project details
              </p>
            </div>

            <ProjectHeader project={project} />
          </div>

          <div className="min-w-0">
            <ProjectClientCard project={project} />
          </div>
        </div>

        {/* Project navigation */}
        <section className="mt-7">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#98A2B3]">
                Workspace navigation
              </p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#0F172A]">
                Project workspace
              </h2>
              <p className="mt-1 text-xs text-[#667085]">
                Explore the different areas of your project.
              </p>
            </div>

            <span className="hidden items-center gap-1.5 text-[11px] text-[#667085] sm:inline-flex">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#5FB3A2]" />
              Your project at a glance
            </span>
          </div>

          <div className="rounded-[16px] border border-[#E9E6E0] bg-white p-2 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:p-3">
            <ProjectTabs
              activeTab={activeTab}
              onChange={setActiveTab}
            />
          </div>
        </section>

        {/* Overview content */}
        {activeTab === "Overview" && (
          <div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)] lg:gap-5">
            <div className="min-w-0">
              <ProjectInfo project={project} />
            </div>

            <div className="min-w-0">
              <ActionRequired items={actionItems} />
            </div>
          </div>
        )}

        {/* Other project sections */}
        {activeTab !== "Overview" && (
          <div className="mt-5 flex min-h-[280px] flex-col items-center justify-center rounded-[18px] border border-dashed border-[#DCD8D0] bg-white px-5 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF4F1]">
              <Layers3 className="h-5 w-5 text-[#5FB3A2]" />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-[#0F172A]">
              {activeTab}
            </h3>

            <p className="mt-1.5 max-w-xs text-xs leading-5 text-[#667085]">
              This project section is coming next. You'll be able to
              access more information here as the workspace develops.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
