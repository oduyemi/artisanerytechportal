"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Home,
  Inbox,
  ListTodo,
  LogOut,
  UserRound,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { useAuth } from "@/context/AuthContext";

const navigation = [
  {
    label: "Dashboard",
    icon: Home,
    link: "/client",
  },
  {
    label: "Projects",
    icon: BriefcaseBusiness,
    link: "/client/projects",
  },
  {
    label: "Files",
    icon: FolderOpen,
    link: "/client/files",
  },
  {
    label: "Messages",
    icon: Inbox,
    link: "/client/messages",
  },
  {
    label: "Tasks",
    icon: ListTodo,
    link: "/client/tasks",
  },
  {
    label: "Notifications",
    icon: Bell,
    link: "/client/notifications",
    hasBadge: true,
  },
];

interface UnreadCountResponse {
  success: boolean;
  unreadCount?: number;
  error?: string;
}

export const Sidebar = () => {
  const pathname = usePathname();
  const router = useRouter();

  const { user, loading, logout } = useAuth();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const fullName = [user?.fname, user?.lname]
    .filter(Boolean)
    .join(" ")
    .trim();

  const displayName =
    fullName || (loading ? "Loading profile..." : "Client");

  const initials =
    `${user?.fname?.trim()?.[0] ?? ""}${user?.lname?.trim()?.[0] ?? ""}`
      .toUpperCase() || "C";

  const roleLabel =
    user?.role === "admin" ? "Administrator" : "Client account";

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
        "Failed to fetch unread notification count:",
        error
      );
    }
  }, []);

  useEffect(() => {
    void fetchUnreadCount();
  }, [fetchUnreadCount, pathname]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void fetchUnreadCount();
      }
    };

    window.addEventListener("focus", fetchUnreadCount);
    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      window.removeEventListener("focus", fetchUnreadCount);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [fetchUnreadCount]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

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

  const renderNavigationItem = (
    item: (typeof navigation)[number]
  ) => {
    const Icon = item.icon;

    const isActive =
      item.link === "/client"
        ? pathname === "/client"
        : pathname.startsWith(item.link);

    const showBadge =
      Boolean(item.hasBadge) && unreadCount > 0;

    return (
      <div key={item.label} className="group relative">
        <Link
          href={item.link}
          aria-current={isActive ? "page" : undefined}
          aria-label={
            collapsed
              ? `${item.label}${
                  showBadge ? `, ${unreadCount} unread` : ""
                }`
              : undefined
          }
          onClick={() => setMobileOpen(false)}
          className={[
            "relative flex min-h-[46px] w-full items-center rounded-xl",
            "text-[12px] font-medium transition-all duration-200",
            collapsed
              ? "justify-center px-0"
              : "gap-3 px-3.5",
            isActive
              ? "bg-[#0F172A] text-white shadow-sm shadow-[#0F172A]/10"
              : "text-[#64748B] hover:bg-[#F3F5F4] hover:text-[#0F172A]",
          ].join(" ")}
        >
          {isActive && (
            <motion.span
              layoutId="client-sidebar-active"
              className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-[#5FB3A2]"
              transition={{
                type: "spring",
                stiffness: 380,
                damping: 32,
              }}
            />
          )}

          <span className="relative flex shrink-0 items-center justify-center">
            <Icon
              size={17}
              strokeWidth={isActive ? 2 : 1.7}
            />

            {showBadge && collapsed && (
              <span className="absolute -right-2 -top-2 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-[#5FB3A2] px-1 text-[8px] font-bold text-[#0F172A] ring-2 ring-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </span>

          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -5 }}
                transition={{ duration: 0.16 }}
                className="min-w-0 flex-1 truncate text-left"
              >
                {item.label}
              </motion.span>
            )}
          </AnimatePresence>

          {showBadge && !collapsed && (
            <span
              aria-label={`${unreadCount} unread notifications`}
              className={`flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md px-1.5 text-[9px] font-bold ${
                isActive
                  ? "bg-white/15 text-white"
                  : "bg-[#EAF4F1] text-[#568F83]"
              }`}
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </Link>

        {collapsed && (
          <div className="pointer-events-none absolute left-[calc(100%+12px)] top-1/2 z-[80] hidden -translate-y-1/2 whitespace-nowrap rounded-lg bg-[#0F172A] px-3 py-2 text-[10px] font-medium text-white opacity-0 shadow-xl transition-opacity group-hover:opacity-100 lg:block">
            {item.label}
            {showBadge && ` · ${unreadCount} unread`}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Mobile navigation trigger */}
      <button
        type="button"
        aria-label="Open navigation"
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-40 flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8E7E2] bg-white text-[#0F172A] shadow-sm transition-colors hover:bg-[#F8F7F4] lg:hidden"
      >
        <span className="sr-only">Open navigation</span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-[19px] w-[19px]"
        >
          <path
            d="M4 7h16M4 12h16M4 17h16"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {/* Mobile backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.button
            type="button"
            aria-label="Close navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-[#0F172A]/35 backdrop-blur-[2px] lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{
          width: collapsed ? 80 : 256,
        }}
        transition={{
          duration: 0.24,
          ease: [0.22, 1, 0.36, 1],
        }}
        className={[
          "fixed inset-y-0 left-0 z-50 flex flex-col",
          "border-r border-[#EAE9E4] bg-white",
          "shadow-[8px_0_32px_rgba(15,23,42,0.025)]",
          "lg:relative lg:z-auto lg:shadow-none",
          mobileOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0",
        ].join(" ")}
      >
        {/* Brand */}
        <div
          className={`relative flex h-[76px] shrink-0 items-center border-b border-[#F0EFEB] ${
            collapsed
              ? "justify-center px-3"
              : "justify-between px-6"
          }`}
        >
          <Link
            href="/"
            aria-label="Artisanery Tech home"
            className="flex min-w-0 items-center"
          >
            <AnimatePresence mode="wait" initial={false}>
              {!collapsed ? (
                <motion.div
                  key="expanded-logo"
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -5 }}
                  transition={{ duration: 0.15 }}
                >
                  <Image
                    src="/images/logo/logo_textdark.png"
                    alt="Artisanery Tech"
                    width={130}
                    height={36}
                    priority
                    className="h-auto w-[118px] object-contain"
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="collapsed-logo"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.15 }}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F172A] text-white"
                >
                  <span className="text-sm font-semibold tracking-[-0.06em]">
                    A.
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </Link>

          <button
            type="button"
            aria-label={
              collapsed ? "Expand sidebar" : "Collapse sidebar"
            }
            onClick={() => setCollapsed((value) => !value)}
            className={`hidden h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-[#F3F5F4] hover:text-[#0F172A] lg:flex ${
              collapsed
                ? "absolute -right-4 top-1/2 z-10 -translate-y-1/2 border border-[#E8E7E2] bg-white shadow-sm"
                : ""
            }`}
          >
            {collapsed ? (
              <ChevronRight size={15} />
            ) : (
              <ChevronLeft size={15} />
            )}
          </button>

          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-[#F3F5F4] hover:text-[#0F172A] lg:hidden"
          >
            <X size={17} />
          </button>
        </div>

        {/* Navigation */}
        <nav
          aria-label="Client navigation"
          className={`flex-1 overflow-y-auto py-7 ${
            collapsed ? "px-3" : "px-4"
          }`}
        >
          {!collapsed && (
            <p className="mb-4 px-3 text-[9px] font-bold uppercase tracking-[0.18em] text-[#A1A9B3]">
              Workspace
            </p>
          )}

          <div className="space-y-1.5">
            {navigation.map(renderNavigationItem)}
          </div>

          <div
            className={`my-6 border-t border-[#F0EFEB] ${
              collapsed ? "mx-1" : "mx-2"
            }`}
          />

          {!collapsed && (
            <p className="mb-4 px-3 text-[9px] font-bold uppercase tracking-[0.18em] text-[#A1A9B3]">
              Account
            </p>
          )}

          <div className="group relative">
            <Link
              href="/client/profile"
              onClick={() => setMobileOpen(false)}
              aria-current={
                pathname.startsWith("/client/profile")
                  ? "page"
                  : undefined
              }
              title={collapsed ? "Profile" : undefined}
              className={[
                "flex min-h-[46px] items-center rounded-xl text-[12px] font-medium transition-all",
                collapsed ? "justify-center" : "gap-3 px-3.5",
                pathname.startsWith("/client/profile")
                  ? "bg-[#0F172A] text-white"
                  : "text-[#64748B] hover:bg-[#F3F5F4] hover:text-[#0F172A]",
              ].join(" ")}
            >
              <UserRound size={17} strokeWidth={1.8} />
              {!collapsed && <span>Profile</span>}
            </Link>

            {collapsed && (
              <div className="pointer-events-none absolute left-[calc(100%+12px)] top-1/2 z-[80] hidden -translate-y-1/2 whitespace-nowrap rounded-lg bg-[#0F172A] px-3 py-2 text-[10px] font-medium text-white opacity-0 shadow-xl transition-opacity group-hover:opacity-100 lg:block">
                Profile
              </div>
            )}
          </div>
        </nav>

        {/* Account identity and logout */}
        <div
          className={`shrink-0 border-t border-[#F0EFEB] ${
            collapsed ? "p-3" : "p-4"
          }`}
        >
          <Link
            href="/client/profile"
            aria-label={`Open profile for ${displayName}`}
            title={collapsed ? displayName : undefined}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center rounded-xl transition-colors hover:bg-[#F8F7F4] ${
              collapsed
                ? "justify-center p-2"
                : "gap-3 px-2.5 py-2.5"
            }`}
          >
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E8E7E2] bg-[#EAF4F1]">
              {user?.image ? (
                <Image
                  src={user.image}
                  alt={fullName || "Profile photo"}
                  width={80}
                  height={80}
                  unoptimized
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-xs font-bold tracking-wide text-[#568F83]">
                  {initials}
                </span>
              )}

              <span className="absolute bottom-0.5 right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#5FB3A2]" />
            </div>

            <AnimatePresence initial={false}>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -5 }}
                  transition={{ duration: 0.15 }}
                  className="min-w-0 flex-1"
                >
                  <p className="truncate text-[11px] font-semibold text-[#0F172A]">
                    {displayName}
                  </p>
                  <p className="mt-1 truncate text-[10px] text-[#94A3B8]">
                    {roleLabel}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            aria-label={loggingOut ? "Logging out" : "Log out"}
            title={collapsed ? "Log out" : undefined}
            className={`group relative mt-2 flex h-10 w-full items-center rounded-xl text-[11px] font-medium text-[#94A3B8] transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 ${
              collapsed
                ? "justify-center"
                : "gap-3 px-3"
            }`}
          >
            {loggingOut ? (
              <span className="h-[17px] w-[17px] animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              <LogOut size={17} />
            )}

            {!collapsed && (
              <span>
                {loggingOut ? "Signing out..." : "Sign out"}
              </span>
            )}

            {collapsed && (
              <span className="pointer-events-none absolute left-[calc(100%+12px)] top-1/2 z-[80] hidden -translate-y-1/2 whitespace-nowrap rounded-lg bg-[#0F172A] px-3 py-2 text-[10px] font-medium text-white opacity-0 shadow-xl transition-opacity group-hover:opacity-100 lg:block">
                Sign out
              </span>
            )}
          </button>
        </div>
      </motion.aside>
    </>
  );
};
