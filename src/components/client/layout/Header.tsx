"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, LogOut } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import ProjectSearch from "../dashboard/Search";


interface UnreadCountResponse {
  success: boolean;
  unreadCount?: number;
}


export const DashboardHeader = () => {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  const [unreadCount, setUnreadCount] = useState(0);
  const [loggingOut, setLoggingOut] = useState(false);

  const firstName = user?.fname?.trim() ?? "";
  const surnameInitial =
    user?.lname?.trim()?.[0]?.toUpperCase() ?? "";

  const displayName = firstName
    ? `${firstName}${surnameInitial ? ` ${surnameInitial}.` : ""}`
    : loading
      ? "Loading..."
      : "Client";

  const initials =
    `${user?.fname?.trim()?.[0] ?? ""}${user?.lname?.trim()?.[0] ?? ""}`
      .toUpperCase() || "C";

  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await fetch(
        "/api/notifications/unread-count",
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!response.ok) return;

      const data =
        (await response.json()) as UnreadCountResponse;

      if (
        data.success &&
        typeof data.unreadCount === "number"
      ) {
        setUnreadCount(Math.max(0, data.unreadCount));
      }
    } catch (error) {
      console.error(
        "Failed to fetch dashboard notification count:",
        error
      );
    }
  }, []);

  useEffect(() => {
    void fetchUnreadCount();

    const handleFocus = () => {
      void fetchUnreadCount();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void fetchUnreadCount();
      }
    };

    window.addEventListener("focus", handleFocus);

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      window.removeEventListener("focus", handleFocus);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [fetchUnreadCount]);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();
    } catch (error) {
      console.error("Failed to log out:", error);
    } finally {
      router.replace("/");
      router.refresh();
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between gap-4 border-b border-[#EAE9E4] bg-white/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      {/* Search */}
      <div className="hidden min-w-0 flex-1 sm:block">
        <div className="max-w-[440px]">
          <ProjectSearch />
        </div>
      </div>

      {/* Mobile spacer */}
      <div className="flex-1 sm:hidden" />

      {/* Header actions */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {/* Notifications */}
        <Link
          href="/client/notifications"
          aria-label={
            unreadCount > 0
              ? `Notifications, ${unreadCount} unread`
              : "Notifications"
          }
          title="Notifications"
          className="group relative flex h-10 w-10 items-center justify-center rounded-xl border border-transparent text-[#64748B] transition-all hover:border-[#E8E7E2] hover:bg-[#F8F7F4] hover:text-[#0F172A]"
        >
          <Bell
            size={18}
            strokeWidth={1.7}
            className="transition-transform duration-200 group-hover:-rotate-6"
          />

          {unreadCount > 0 && (
            <span className="absolute right-1.5 top-1.5 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-[#5FB3A2] px-1 text-[9px] font-bold leading-none text-[#0F172A] ring-2 ring-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </Link>

        <div className="hidden h-8 w-px bg-[#EAE9E4] sm:block" />

        {/* Profile */}
        <Link
          href="/client/profile"
          aria-label={`Open profile for ${displayName}`}
          title={user?.email || undefined}
          className="group flex items-center gap-2.5 rounded-xl border border-transparent py-1.5 pl-1.5 pr-2.5 transition-all hover:border-[#EAE9E4] hover:bg-[#F8F7F4]"
        >
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E8E7E2] bg-[#EAF4F1]">
            {user?.image ? (
              <Image
                src={user.image}
                alt={displayName}
                width={72}
                height={72}
                unoptimized
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-[11px] font-bold tracking-wide text-[#568F83]">
                {initials}
              </span>
            )}

            <span className="absolute bottom-0.5 right-0.5 h-2 w-2 rounded-full border-2 border-white bg-[#5FB3A2]" />
          </div>

          <div className="hidden min-w-0 text-left sm:block">
            <p className="max-w-[140px] truncate text-[11px] font-semibold leading-4 text-[#0F172A] transition-colors group-hover:text-[#568F83]">
              {displayName}
            </p>

            <p className="mt-0.5 text-[10px] font-medium leading-4 text-[#94A3B8]">
              {user?.role === "admin"
                ? "Administrator"
                : "Client account"}
            </p>
          </div>
        </Link>

        <div className="hidden h-8 w-px bg-[#EAE9E4] sm:block" />

        {/* Sign out */}
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          aria-label={loggingOut ? "Logging out" : "Log out"}
          title={loggingOut ? "Logging out..." : "Log out"}
          className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-transparent text-[#94A3B8] transition-all hover:border-red-100 hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loggingOut ? (
            <span className="h-[17px] w-[17px] animate-spin rounded-full border-2 border-current border-t-transparent" />
          ) : (
            <LogOut
              size={17}
              strokeWidth={1.8}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          )}
        </button>
      </div>
    </header>
  );
};
