import type { ReactNode } from "react";


interface StatCardProps {
  value: string | number;
  label: string;
  icon?: ReactNode;
}


export const StatCard = ({ value, label, icon }: StatCardProps) => {
  return (
    <div className="group flex min-h-[112px] flex-1 items-center gap-3 rounded-xl border border-[#EAE9E5] bg-white px-4 py-4 transition-all duration-200 hover:border-[#D8E5E0] hover:shadow-[0_5px_20px_rgba(15,23,42,0.04)] sm:gap-4 sm:px-5">
      {icon && (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0F5F2] text-[#568F83] transition-colors duration-200 group-hover:bg-[#E5F0EB]">
          {icon}
        </div>
      )}

      <div className="min-w-0">
        <p className="text-[23px] font-semibold leading-none tracking-[-0.045em] text-[#172338] sm:text-[25px]">
          {value}
        </p>

        <p className="mt-2 text-[11px] font-medium tracking-[0.01em] text-[#89919D]">
          {label}
        </p>
      </div>
    </div>
  );
};
