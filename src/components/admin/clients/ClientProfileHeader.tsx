"use client";
import Image from "next/image";
import { ArrowLeft, Mail, MoreHorizontal, Phone, Send, ShieldOff, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ClientDetail } from "./ClientDetailTypes";
import { getClientFullName, getClientInitials, getClientStatus } from "./ClientDetailTypes";
import { ClientStatusBadge } from "./ClientStatusBadge";

interface ClientProfileHeaderProps {
  client: ClientDetail;
  onSendInvitation?: () => void;
  onToggleAccess?: () => void;
  onEdit?: () => void;
  busy?: boolean;
}

export const ClientProfileHeader = ({
  client,
  onSendInvitation,
  onToggleAccess,
  onEdit,
  busy = false,
}: ClientProfileHeaderProps) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const name = getClientFullName(client);
  const status = getClientStatus(client);

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <section className="relative">
      <div className="mb-6">
        <a
          href="/admin/clients"
          className="group inline-flex items-center gap-2 text-[11px] font-semibold text-[#667085] transition-colors hover:text-[#0F172A]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E9E6E0] bg-white transition-colors group-hover:border-[#C8DED7] group-hover:bg-[#EAF4F1]">
            <ArrowLeft size={14} />
          </span>
          Back to clients
        </a>
      </div>

      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        {/* Client identity */}
        <div className="flex min-w-0 items-center gap-4">
          <div className="relative shrink-0">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-[#DDECE7] bg-[#EAF4F1] shadow-sm sm:h-[72px] sm:w-[72px]">
              {client.image ? (
                <Image
                  src={client.image}
                  alt={name}
                  width={144}
                  height={144}
                  unoptimized
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-lg font-bold tracking-tight text-[#397B62]">
                  {getClientInitials(client)}
                </span>
              )}
            </div>

            <span
              className={`absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-[3px] border-white ${
                status === "Active"
                  ? "bg-[#397B62]"
                  : status === "Invited"
                    ? "bg-[#A77B32]"
                    : "bg-[#B65B58]"
              }`}
            />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="max-w-full truncate text-xl font-semibold tracking-[-0.045em] text-[#0F172A] sm:text-2xl">
                {name}
              </h1>
              <ClientStatusBadge status={status} />
            </div>

            <p className="mt-1.5 truncate text-xs text-[#667085]">
              {client.email}
            </p>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] text-[#98A2B3]">
                <Mail size={13} className="shrink-0 text-[#5FB3A2]" />
                <span className="truncate">{client.email}</span>
              </span>

              {client.phone && (
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[#98A2B3]">
                  <Phone size={13} className="shrink-0 text-[#5FB3A2]" />
                  {client.phone}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          <button
            type="button"
            onClick={onSendInvitation}
            disabled={!onSendInvitation || busy}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#E9E6E0] bg-white px-3.5 text-[11px] font-semibold text-[#475467] transition hover:border-[#C8DED7] hover:bg-[#F8FAF9] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send size={14} />
            Send invitation
          </button>

          <button
            type="button"
            onClick={onToggleAccess}
            disabled={!onToggleAccess || busy}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-3.5 text-[11px] font-semibold text-white transition hover:bg-[#1D2A45] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShieldOff size={14} />
            {status === "Disabled" ? "Enable access" : "Disable access"}
          </button>

          <div ref={menuRef} className="relative">
            <button
              type="button"
              aria-label="More client actions"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              disabled={busy}
              onClick={() => setMenuOpen((value) => !value)}
              className={[
                "flex h-10 w-10 items-center justify-center rounded-xl border transition",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2]",
                menuOpen
                  ? "border-[#C8DED7] bg-[#EAF4F1] text-[#0F172A]"
                  : "border-[#E9E6E0] bg-white text-[#667085] hover:bg-[#F4F2EE]",
              ].join(" ")}
            >
              <MoreHorizontal size={18} />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-[calc(100%+8px)] z-30 w-48 rounded-xl border border-[#E9E6E0] bg-white p-1.5 shadow-[0_14px_40px_rgba(15,23,42,0.12)]"
              >
                <div className="px-3 pb-2 pt-1.5">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#98A2B3]">
                    Account options
                  </p>
                </div>

                <button
                  type="button"
                  role="menuitem"
                  disabled={!onEdit || busy}
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit?.();
                  }}
                  className="flex min-h-10 w-full items-center gap-2.5 rounded-lg px-3 text-left text-xs font-medium text-[#475467] transition hover:bg-[#EAF4F1] hover:text-[#0F172A] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F4F2EE] text-[#667085]">
                    <UserRound size={14} />
                  </span>
                  Edit account
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};