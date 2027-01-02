"use client";
import { Search, UserPlus, X, SlidersHorizontal } from "lucide-react";
import type { ClientStatus } from "./ClientStatusBadge";


export type ClientFilter = "All" | ClientStatus;


interface ClientsToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  filter: ClientFilter;
  onFilterChange: (value: ClientFilter) => void;
  onAddClient: () => void;
}

const filters: ClientFilter[] = [
  "All",
  "Active",
  "Invited",
  "Disabled",
];

export const ClientsToolbar = ({
  search,
  onSearchChange,
  filter,
  onFilterChange,
  onAddClient,
}: ClientsToolbarProps) => {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex min-w-0 flex-col gap-3">
        {/* Search */}
        <label className="group flex h-11 min-w-0 items-center gap-3 rounded-xl border border-[#E9E6E0] bg-white px-3.5 transition-all focus-within:border-[#5FB3A2] focus-within:ring-2 focus-within:ring-[#5FB3A2]/10 sm:w-[310px]">
          <Search
            size={16}
            className="shrink-0 text-[#98A2B3] transition-colors group-focus-within:text-[#397B62]"
          />

          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search clients..."
            aria-label="Search clients"
            className="min-w-0 flex-1 bg-transparent text-xs font-medium text-[#0F172A] outline-none placeholder:font-normal placeholder:text-[#98A2B3]"
          />

          {search && (
            <button
              type="button"
              aria-label="Clear client search"
              onClick={() => onSearchChange("")}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#98A2B3] transition hover:bg-[#F4F2EE] hover:text-[#0F172A]"
            >
              <X size={13} />
            </button>
          )}
        </label>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#98A2B3]">
            <SlidersHorizontal size={12} />
            Status
          </span>

          <div
            role="group"
            aria-label="Filter clients by status"
            className="flex flex-wrap items-center gap-1.5"
          >
            {filters.map((item) => {
              const active = filter === item;

              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => onFilterChange(item)}
                  aria-pressed={active}
                  className={[
                    "inline-flex min-h-8 items-center rounded-lg border px-3 text-[10px] font-semibold transition-all duration-150",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2] focus-visible:ring-offset-1",
                    active
                      ? "border-[#0F172A] bg-[#0F172A] text-white shadow-sm"
                      : "border-[#E9E6E0] bg-white text-[#667085] hover:border-[#C8DED7] hover:bg-[#F8FAF9] hover:text-[#0F172A]",
                  ].join(" ")}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Add client */}
      <button
        type="button"
        onClick={onAddClient}
        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-[#0F172A] px-4 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(15,23,42,0.12)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#1D2A45] hover:shadow-[0_7px_18px_rgba(15,23,42,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2] focus-visible:ring-offset-2 lg:self-auto"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/10">
          <UserPlus size={14} strokeWidth={2} />
        </span>
        Add client
      </button>
    </div>
  );
};