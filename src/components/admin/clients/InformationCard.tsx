"use client";
import { Building2, CalendarDays, Mail, Phone, UserRound } from "lucide-react";
import type { ClientDetail } from "./ClientDetailTypes";
import { formatClientDate, getClientFullName, getClientStatus } from "./ClientDetailTypes";
import { ClientStatusBadge } from "./ClientStatusBadge";


interface ClientInformationCardProps {
  client: ClientDetail;
}


export const ClientInformationCard = ({
  client,
}: ClientInformationCardProps) => {
  const details = [
    {
      label: "Full name",
      value: getClientFullName(client),
      icon: UserRound,
    },
    {
      label: "Email address",
      value: client.email || "—",
      icon: Mail,
    },
    {
      label: "Phone number",
      value: client.phone || "—",
      icon: Phone,
    },
    {
      label: "Company",
      value: client.company || "—",
      icon: Building2,
    },
    {
      label: "Client since",
      value: formatClientDate(client.createdAt),
      icon: CalendarDays,
    },
  ];

  return (
    <section className="overflow-hidden rounded-2xl border border-[#E9E6E0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.025)]">
      <div className="flex items-center justify-between border-b border-[#E9E6E0] px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-[#0F172A]">
            Client information
          </h2>
          <p className="mt-1 text-xs text-[#98A2B3]">
            Personal and account details
          </p>
        </div>

        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#4C9F8E]">
          <UserRound size={17} strokeWidth={1.8} />
        </span>
      </div>

      <div className="grid gap-x-6 gap-y-5 p-5 sm:grid-cols-2">
        {details.map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.label} className="min-w-0">
              <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.07em] text-[#98A2B3]">
                {item.label}
              </p>

              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F4F2EE] text-[#667085]">
                  <Icon size={15} strokeWidth={1.7} />
                </span>

                <p className="min-w-0 break-words text-[13px] font-medium leading-5 text-[#344054]">
                  {item.value}
                </p>
              </div>
            </div>
          );
        })}

        <div className="sm:col-span-2">
          <div className="mb-2 border-t border-[#F0EEEA]" />

          <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.07em] text-[#98A2B3]">
            Account status
          </p>

          <ClientStatusBadge status={getClientStatus(client)} />
        </div>
      </div>
    </section>
  );
};