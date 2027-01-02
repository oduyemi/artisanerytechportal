"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ClientsPaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

export const ClientsPagination = ({
  page,
  pageSize,
  total,
  onPageChange,
}: ClientsPaginationProps) => {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-col gap-4 border-t border-[#E9E6E0] pt-5 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-[#667085]">
        Showing{" "}
        <span className="font-semibold tabular-nums text-[#0F172A]">
          {start}–{end}
        </span>{" "}
        of{" "}
        <span className="font-semibold tabular-nums text-[#0F172A]">
          {total}
        </span>{" "}
        clients
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E9E6E0] bg-white text-[#667085] transition-all hover:border-[#5FB3A2] hover:bg-[#EAF4F1] hover:text-[#0F172A] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#E9E6E0] disabled:hover:bg-white disabled:hover:text-[#667085]"
        >
          <ChevronLeft size={16} />
        </button>

        <span className="min-w-[76px] text-center text-xs font-medium tabular-nums text-[#667085]">
          <span className="text-[#0F172A]">{page}</span>
          <span className="mx-1.5 text-[#C4C7CE]">/</span>
          {pageCount}
        </span>

        <button
          type="button"
          aria-label="Next page"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E9E6E0] bg-white text-[#667085] transition-all hover:border-[#5FB3A2] hover:bg-[#EAF4F1] hover:text-[#0F172A] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#E9E6E0] disabled:hover:bg-white disabled:hover:text-[#667085]"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};