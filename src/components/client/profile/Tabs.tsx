
"use client";

import { motion } from "framer-motion";
import {
  LockKeyhole,
  UserRound,
} from "lucide-react";

import type { ProfileTab } from "./index";

interface ProfileTabsProps {
  activeTab: ProfileTab;
  onChange: (tab: ProfileTab) => void;
}

const tabs: {
  id: ProfileTab;
  label: string;
  icon: typeof UserRound;
}[] = [
  {
    id: "personal",
    label: "Personal information",
    icon: UserRound,
  },
  {
    id: "security",
    label: "Security",
    icon: LockKeyhole,
  },
];

export const ProfileTabs = ({
  activeTab,
  onChange,
}: ProfileTabsProps) => {
  return (
    <div className="flex gap-5 sm:gap-7">
      {tabs.map((tab) => {
        const active = activeTab === tab.id;
        const Icon = tab.icon;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            aria-current={active ? "page" : undefined}
            className={`relative inline-flex items-center gap-2.5 py-3.5 text-xs font-medium transition-colors ${
              active
                ? "text-[#0F172A]"
                : "text-[#98A2B3] hover:text-[#475467]"
            }`}
          >
            <Icon
              size={15}
              strokeWidth={active ? 2 : 1.7}
              className={
                active ? "text-[#5FB3A2]" : "text-current"
              }
            />

            {tab.label}

            {active && (
              <motion.div
                layoutId="profile-active-tab"
                className="absolute inset-x-0 bottom-[-1px] h-[2px] rounded-full bg-[#5FB3A2]"
                transition={{
                  duration: 0.25,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
};
