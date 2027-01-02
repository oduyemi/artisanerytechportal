"use client";
import { Activity, BriefcaseBusiness, LayoutGrid } from "lucide-react";


export type ClientDetailTab = "overview" | "projects" | "activity";


interface ClientDetailTabsProps {
  activeTab: ClientDetailTab;
  onChange: (tab: ClientDetailTab) => void;
}


const tabs: {
  id: ClientDetailTab;
  label: string;
  icon: typeof LayoutGrid;
}[] = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "projects", label: "Projects", icon: BriefcaseBusiness },
  { id: "activity", label: "Activity", icon: Activity },
];

export const ClientDetailTabs = ({
  activeTab,
  onChange,
}: ClientDetailTabsProps) => {
  return (
    <div
      role="tablist"
      aria-label="Client workspace sections"
      className="flex min-w-max items-center gap-1"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`client-tab-${tab.id}`}
            aria-selected={active}
            aria-controls={`client-panel-${tab.id}`}
            onClick={() => onChange(tab.id)}
            className={[
              "relative inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-xs font-semibold transition-all duration-150",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2] focus-visible:ring-offset-2",
              active
                ? "bg-[#EAF4F1] text-[#0F172A]"
                : "text-[#667085] hover:bg-[#F4F2EE] hover:text-[#0F172A]",
            ].join(" ")}
          >
            <Icon
              size={15}
              strokeWidth={1.8}
              className={active ? "text-[#397B62]" : "text-[#98A2B3]"}
              aria-hidden="true"
            />

            {tab.label}

            {active && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-4 right-4 h-[2px] rounded-full bg-[#5FB3A2]"
              />
            )}
          </button>
        );
      })}
    </div>
  );
};