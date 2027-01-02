"use client";
import type { ClientAccountStatus } from "./ClientDetailTypes";


interface ClientStatusBadgeProps {
  status: ClientAccountStatus;
}


export type ClientStatus = "Active" | "Invited" | "Disabled";
const styles: Record<
  ClientAccountStatus,
  {
    container: string;
    dot: string;
    label: string;
  }
> = {
  Active: {
    container: "border-[#DDECE7] bg-[#EAF4F1] text-[#397B62]",
    dot: "bg-[#397B62]",
    label: "Active",
  },
  Invited: {
    container: "border-[#EFE5CD] bg-[#F8F2E7] text-[#8A682D]",
    dot: "bg-[#A77B32]",
    label: "Invited",
  },
  Disabled: {
    container: "border-[#E9E6E0] bg-[#F4F2EE] text-[#667085]",
    dot: "bg-[#98A2B3]",
    label: "Disabled",
  },
};

export const ClientStatusBadge = ({
  status,
}: ClientStatusBadgeProps) => {
  const style = styles[status];

  return (
    <span
      className={`inline-flex min-h-[23px] items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold ${style.container}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`}
      />
      {style.label}
    </span>
  );
};