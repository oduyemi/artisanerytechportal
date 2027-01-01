
"use client";

import { ArrowUpRight, CircleAlert } from "lucide-react";
import { ActionItem } from "./types";

interface ActionRequiredProps {
  items: ActionItem[];
}

export function ActionRequired({
  items,
}: ActionRequiredProps) {
  return (
    <section className="overflow-hidden rounded-[18px] border border-[#E9E6E0] bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.035)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#A77B32]" />
            <h2 className="text-[15px] font-semibold tracking-[-0.02em] text-[#0F172A]">
              Action Required
            </h2>
          </div>

          <p className="mt-1 text-[11px] text-[#98A2B3]">
            Items that may need your attention.
          </p>
        </div>

        {items.length > 0 && (
          <span className="flex h-7 min-w-7 items-center justify-center rounded-lg bg-[#F8F2E7] px-2 text-[11px] font-semibold text-[#A77B32]">
            {items.length}
          </span>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-6 flex items-center gap-3 rounded-xl bg-[#F9F8F6] px-4 py-5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#397B62]">
            <CircleAlert size={17} strokeWidth={1.7} />
          </div>

          <div>
            <p className="text-[12px] font-semibold text-[#344054]">
              You're all caught up
            </p>
            <p className="mt-0.5 text-[11px] text-[#98A2B3]">
              There are no outstanding actions at the moment.
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-5 divide-y divide-[#F0EEE9]">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-3 py-4 first:pt-0 last:pb-0"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F8F2E7] text-[#A77B32]">
                <CircleAlert
                  className="h-[17px] w-[17px]"
                  strokeWidth={1.7}
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold text-[#344054]">
                  {item.title}
                </p>

                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#98A2B3]">
                  {item.description}
                </p>
              </div>

              <button
                type="button"
                className="group inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#E9E6E0] bg-white px-3 text-[11px] font-semibold text-[#667085] transition-all hover:border-[#5FB3A2] hover:bg-[#EAF4F1] hover:text-[#397B62]"
              >
                View
                <ArrowUpRight
                  size={13}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
