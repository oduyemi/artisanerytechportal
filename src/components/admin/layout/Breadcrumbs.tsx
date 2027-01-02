
"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { usePathname } from "next/navigation";

const labels: Record<string, string> = {
  admin: "Dashboard",
  client: "Clients",
  clients: "Clients",
  projects: "Projects",
  tasks: "Tasks",
  files: "Files",
  messages: "Messages",
  notifications: "Notifications",
  activity: "Activity",
  profile: "Profile",
  settings: "Settings",
  search: "Search",
};

function formatSegment(segment: string) {
  return (
    labels[segment] ??
    segment
      .replace(/-/g, " ")
      .replace(/\b\w/g, (character) => character.toUpperCase())
  );
}

export default function AdminBreadcrumbs() {
  const pathname = usePathname();

  const segments = pathname.split("/").filter(Boolean);

  const crumbs = segments.map((segment, index) => ({
    href: `/${segments.slice(0, index + 1).join("/")}`,
    label: formatSegment(segment),
    isLast: index === segments.length - 1,
  }));

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex min-w-0 items-center"
    >
      {/* Home */}
      <Link
        href="/admin"
        aria-label="Admin dashboard"
        className="
          flex h-8 w-8 shrink-0 items-center justify-center
          rounded-lg text-[#8190A5]
          transition-all duration-200
          hover:bg-[#EAF4F1] hover:text-[#4C9F8E]
          focus-visible:outline-none focus-visible:ring-2
          focus-visible:ring-[#5FB3A2]
        "
      >
        <Home size={15} strokeWidth={1.8} />
      </Link>

      {crumbs
        .filter((crumb) => crumb.href !== "/admin")
        .map((crumb) => (
          <span
            key={crumb.href}
            className="flex min-w-0 items-center"
          >
            <ChevronRight
              size={14}
              className="mx-1.5 shrink-0 text-[#C2C9D2]"
            />

            {crumb.isLast ? (
              <span
                aria-current="page"
                className="
                  min-w-0 truncate text-[12px]
                  font-semibold tracking-[-0.01em]
                  text-[#0F172A]
                "
              >
                {crumb.label}
              </span>
            ) : (
              <Link
                href={crumb.href}
                className="
                  min-w-0 truncate text-[11px]
                  font-medium text-[#8A94A5]
                  transition-colors duration-200
                  hover:text-[#4C9F8E]
                "
              >
                {crumb.label}
              </Link>
            )}
          </span>
        ))}
    </nav>
  );
}
