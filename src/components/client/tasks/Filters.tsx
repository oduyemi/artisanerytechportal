
"use client";

import type { TaskStatus } from "./index";

export type TaskFilter = "all" | TaskStatus;

interface TaskFiltersProps {
  activeFilter: TaskFilter;
  onChange: (filter: TaskFilter) => void;
}

const filters: {
  id: TaskFilter;
  label: string;
}[] = [
  { id: "all", label: "All tasks" },
  { id: "Pending", label: "Pending" },
  { id: "In Progress", label: "In progress" },
  { id: "Completed", label: "Completed" },
  { id: "On Hold", label: "On hold" },
  { id: "Cancelled", label: "Cancelled" },
];

export const TaskFilters = ({
  activeFilter,
  onChange,
}: TaskFiltersProps) => {
  return (
    <div
      className="flex flex-wrap items-center gap-1.5"
      role="tablist"
      aria-label="Filter tasks"
    >
      {filters.map((filter) => {
        const active = filter.id === activeFilter;

        return (
          <button
            key={filter.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(filter.id)}
            className={[
              "rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-200",
              active
                ? "bg-[#EAF4F1] text-[#0F172A] shadow-[inset_0_0_0_1px_rgba(95,179,162,0.2)]"
                : "text-[#667085] hover:bg-[#F4F2EE] hover:text-[#0F172A]",
            ].join(" ")}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
};
