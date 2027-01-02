"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Ellipsis,
  ExternalLink,
  Mail,
  UserRound,
  ShieldCheck,
} from "lucide-react";

interface ClientActionsMenuProps {
  clientId: string;
  email: string;
  onEdit: () => void;
  onToggleStatus: () => void;
  disabled?: boolean;
}

export const ClientActionsMenu = ({
  clientId,
  email,
  onEdit,
  onToggleStatus,
  disabled = false,
}: ClientActionsMenuProps) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const runAction = (action: () => void) => {
    setOpen(false);
    action();
  };

  const menuItemClass =
    "flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-xs font-medium text-[#475467] transition-colors hover:bg-[#F4F2EE] hover:text-[#0F172A] focus-visible:bg-[#F4F2EE] focus-visible:outline-none";

  return (
    <div ref={menuRef} className="relative flex justify-end">
      <button
        ref={triggerRef}
        type="button"
        aria-label="Client actions"
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((value) => !value)}
        className={[
          "flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-150",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2] focus-visible:ring-offset-2",
          open
            ? "border-[#B8DCD3] bg-[#EAF4F1] text-[#0F172A]"
            : "border-transparent bg-transparent text-[#667085] hover:border-[#E9E6E0] hover:bg-[#F4F2EE] hover:text-[#0F172A]",
          "disabled:cursor-not-allowed disabled:opacity-40",
        ].join(" ")}
      >
        <Ellipsis size={19} strokeWidth={1.8} />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Client actions"
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-[218px] overflow-hidden rounded-xl border border-[#E9E6E0] bg-white p-1.5 shadow-[0_14px_40px_rgba(15,23,42,0.12)]"
        >
          <div className="border-b border-[#F0EEE9] px-3 pb-2.5 pt-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#98A2B3]">
              Client management
            </p>
          </div>

          <div className="space-y-0.5 py-1.5">
            <Link
              role="menuitem"
              href={`/admin/clients/${clientId}`}
              onClick={() => setOpen(false)}
              className={menuItemClass}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EAF4F1] text-[#397B62]">
                <ExternalLink size={14} />
              </span>
              <span className="flex-1">View client</span>
            </Link>

            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onEdit)}
              className={menuItemClass}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F4F2EE] text-[#667085]">
                <UserRound size={14} />
              </span>
              <span className="flex-1">Edit client</span>
            </button>

            <a
              role="menuitem"
              href={`mailto:${email}`}
              onClick={() => setOpen(false)}
              className={menuItemClass}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EEF3F6] text-[#587F9B]">
                <Mail size={14} />
              </span>
              <span className="flex-1">Send email</span>
            </a>
          </div>

          <div className="border-t border-[#F0EEE9] pt-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onToggleStatus)}
              className="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-xs font-medium text-[#667085] transition-colors hover:bg-[#F8EEEE] hover:text-[#B65B58] focus-visible:bg-[#F8EEEE] focus-visible:outline-none"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F8EEEE] text-[#B65B58]">
                <ShieldCheck size={14} />
              </span>
              <span className="flex-1">Change account status</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};