import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";

interface DashboardStatCardProps {
  label: string;
  value: number | string;
  description: string;
  icon: LucideIcon;
  loading?: boolean;
  href?: string;
}

export default function DashboardStatCard({
  label,
  value,
  description,
  icon: Icon,
  loading = false,
  href,
}: DashboardStatCardProps) {
  const content = (
    <div className="group relative flex h-full min-h-[156px] flex-col justify-between overflow-hidden rounded-2xl border border-[#E9E6E0] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C9DED8] hover:shadow-[0_12px_32px_rgba(15,23,42,0.06)] sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#667085]">
            {label}
          </p>
        </div>

        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EAF4F1] bg-[#EAF4F1] text-[#438F80] transition-colors duration-200 group-hover:border-[#5FB3A2] group-hover:bg-[#5FB3A2] group-hover:text-white">
          <Icon size={17} strokeWidth={1.8} />
        </span>
      </div>

      <div className="mt-5">
        {loading ? (
          <div
            role="status"
            aria-label={`Loading ${label.toLowerCase()}`}
            className="h-9 w-20 animate-pulse rounded-lg bg-[#F1F3F1]"
          />
        ) : (
          <p className="text-[32px] font-semibold leading-none tracking-[-0.055em] text-[#0F172A] tabular-nums sm:text-[36px]">
            {value}
          </p>
        )}

        <div className="mt-3 flex items-end justify-between gap-3">
          <p className="max-w-[90%] text-[11px] leading-[1.6] text-[#98A2B3]">
            {description}
          </p>

          {href && (
            <span className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#98A2B3] transition-all duration-200 group-hover:bg-[#EAF4F1] group-hover:text-[#438F80]">
              <ArrowUpRight size={15} />
            </span>
          )}
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-0 left-5 right-5 h-px bg-gradient-to-r from-transparent via-[#5FB3A2]/30 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
    </div>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      aria-label={`${label}: ${loading ? "Loading" : value}. ${description}`}
      className="block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2] focus-visible:ring-offset-2"
    >
      {content}
    </Link>
  );
}