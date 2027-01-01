"use client";

import { motion } from "framer-motion";

export type ProjectTab =
  | "Overview"
  | "Files"
  | "Messages"
  | "Tasks"
  | "Activity";

interface ProjectTabsProps {
  activeTab: ProjectTab;
  onChange: (tab: ProjectTab) => void;
}

const tabs: ProjectTab[] = [
  "Overview",
  "Files",
  "Messages",
  "Tasks",
  "Activity",
];

export function ProjectTabs({
  activeTab,
  onChange,
}: ProjectTabsProps) {
  return (
    <div className="border-b border-[#E9E6E0]">
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
        {tabs.map((tab) => {
          const active = tab === activeTab;

          return (
            <button
              key={tab}
              type="button"
              onClick={() => onChange(tab)}
              aria-current={active ? "page" : undefined}
              className={[
                "relative shrink-0 rounded-t-xl px-4 py-3.5 text-[13px] font-medium transition-colors duration-200",
                active
                  ? "text-[#0F172A]"
                  : "text-[#98A2B3] hover:bg-[#F4F2EE] hover:text-[#475467]",
              ].join(" ")}
            >
              {tab}

              {active && (
                <motion.span
                  layoutId="project-tab"
                  transition={{
                    type: "spring",
                    stiffness: 380,
                    damping: 32,
                  }}
                  className="absolute inset-x-3 bottom-0 h-[2.5px] rounded-full bg-[#5FB3A2]"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}