
"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Home,
  Inbox,
  ListTodo,
  LogOut,
  Menu,
  Settings2,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const navigation = [
  { label: "Dashboard", icon: Home, link: "/admin" },
  { label: "Clients", icon: Users, link: "/admin/clients" },
  { label: "Projects", icon: BriefcaseBusiness, link: "/admin/projects" },
  { label: "Tasks", icon: ListTodo, link: "/admin/tasks" },
  { label: "Files", icon: FolderOpen, link: "/admin/files" },
  { label: "Messages", icon: Inbox, link: "/admin/messages" },
  {
    label: "Notifications",
    icon: Bell,
    link: "/admin/notifications",
    hasBadge: true,
  },
  { label: "Activity", icon: Activity, link: "/admin/activity" },
];

interface UnreadCountResponse {
  success: boolean;
  unreadCount?: number;
  error?: string;
}

function isNavigationActive(pathname: string, link: string) {
  if (link === "/admin") return pathname === "/admin";
  return pathname === link || pathname.startsWith(`${link}/`);
}

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loggingOut, setLoggingOut] = useState(false);

  const fullName = [user?.fname, user?.lname]
    .filter(Boolean)
    .join(" ")
    .trim();

  const displayName =
    fullName || (loading ? "Loading profile..." : "Administrator");

  const initials =
    `${user?.fname?.[0] ?? ""}${user?.lname?.[0] ?? ""}`
      .toUpperCase() || "A";

  const effectiveCollapsed = collapsed && !mobileOpen;
  const sidebarWidth = mobileOpen ? 288 : collapsed ? 76 : 258;

  const settingsActive = isNavigationActive(
    pathname,
    "/admin/settings"
  );

  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await fetch("/api/notifications/unread-count", {
        credentials: "include",
        cache: "no-store",
      });

      if (!response.ok) return;

      const data = (await response.json()) as UnreadCountResponse;

      if (data.success && typeof data.unreadCount === "number") {
        setUnreadCount(Math.max(0, data.unreadCount));
      }
    } catch (error) {
      console.error("Failed to fetch unread notifications:", error);
    }
  }, []);

  useEffect(() => {
    void fetchUnreadCount();
  }, [fetchUnreadCount, pathname]);

  useEffect(() => {
    const onFocus = () => void fetchUnreadCount();

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void fetchUnreadCount();
      }
    };

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [fetchUnreadCount]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };

    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();
      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Failed to log out:", error);
      setLoggingOut(false);
    }
  };

  const linkBase =
    "group/link relative flex min-h-[46px] items-center rounded-xl text-[12px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2] focus-visible:ring-offset-2 focus-visible:ring-offset-white";

  return (
    <>
      {/* Mobile navigation trigger */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open admin navigation"
        aria-expanded={mobileOpen}
        aria-controls="admin-sidebar"
        className="
          fixed left-4 top-4 z-[60]
          flex h-10 w-10 items-center justify-center
          rounded-xl border border-[#E9E6E0]
          bg-white text-[#0F172A]
          shadow-[0_3px_12px_rgba(15,23,42,0.08)]
          transition-all duration-200
          hover:border-[#5FB3A2] hover:bg-[#EAF4F1]
          active:scale-95
          lg:hidden
        "
      >
        <Menu size={19} strokeWidth={1.8} />
      </button>

      {/* Mobile backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.button
            type="button"
            aria-label="Close navigation backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMobileOpen(false)}
            className="
              fixed inset-0 z-40 cursor-default
              bg-[#0F172A]/45 backdrop-blur-[3px]
              lg:hidden
            "
          />
        )}
      </AnimatePresence>

      <motion.aside
        id="admin-sidebar"
        initial={false}
        animate={{ width: sidebarWidth }}
        transition={{
          width: {
            duration: 0.25,
            ease: [0.22, 1, 0.36, 1],
          },
        }}
        className={[
          "fixed inset-y-0 left-0 z-50 flex h-dvh max-h-dvh flex-col",
          "overflow-hidden border-r border-[#E9E6E0]",
          "bg-white",
          "shadow-[8px_0_35px_rgba(15,23,42,0.06)]",
          "transition-transform duration-300 ease-out",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          "shrink-0",
          "lg:sticky lg:top-0 lg:z-30 lg:h-dvh lg:max-h-dvh lg:translate-x-0 lg:shadow-none",
        ].join(" ")}
        style={{
          width: sidebarWidth,
          maxWidth: "calc(100vw - 24px)",
        }}
      >
        {/* Brand header */}
        <div
          className={[
            "relative flex h-[82px] shrink-0 items-center",
            "border-b border-[#E9E6E0]",
            effectiveCollapsed
              ? "justify-center px-3"
              : "justify-between gap-3 px-5",
          ].join(" ")}
        >
          <Link
            href="/admin"
            aria-label="Admin dashboard"
            onClick={() => setMobileOpen(false)}
            className="flex min-w-0 items-center"
          >
            <AnimatePresence mode="wait" initial={false}>
              {effectiveCollapsed ? (
                <motion.span
                  key="mark"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.14 }}
                  className="
                    flex h-10 w-10 items-center justify-center
                    rounded-xl bg-[#5FB3A2]
                    text-base font-bold tracking-tight
                    text-[#0F172A]
                    shadow-[0_4px_14px_rgba(95,179,162,0.20)]
                    transition-transform duration-200
                    hover:scale-105
                  "
                >
                  A
                </motion.span>
              ) : (
                <motion.span
                  key="logo"
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -5 }}
                  transition={{ duration: 0.14 }}
                  className="flex min-w-0 flex-col gap-1"
                >
                  <span className="flex items-center rounded-lg">
                    <Image
                      src="/images/logo/logo_textdark.png"
                      alt="Artisanery Tech"
                      width={130}
                      height={34}
                      priority
                      className="h-auto w-[116px] max-w-full"
                    />
                  </span>

                  <span
                    className="
                      pl-0.5 text-[9px] font-semibold
                      uppercase tracking-[0.19em]
                      text-[#98A2B3]
                    "
                  >
                    Admin workspace
                  </span>
                </motion.span>
              )}
            </AnimatePresence>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="
              flex h-9 w-9 shrink-0 items-center justify-center
              rounded-xl text-[#667085]
              transition-all duration-200
              hover:bg-[#F4F2EE] hover:text-[#0F172A]
              lg:hidden
            "
          >
            <X size={19} />
          </button>

          {/* Desktop collapse control */}
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            className={[
              "hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg",
              "border border-transparent text-[#667085]",
              "transition-all duration-200",
              "hover:border-[#E9E6E0] hover:bg-[#EAF4F1] hover:text-[#0F172A]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2]",
              "lg:flex",
              effectiveCollapsed
                ? "absolute -right-3.5 top-[27px] z-10 border-[#E9E6E0] bg-white text-[#0F172A] shadow-md"
                : "",
            ].join(" ")}
          >
            {collapsed ? (
              <ChevronRight size={16} />
            ) : (
              <ChevronLeft size={16} />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav
          aria-label="Admin navigation"
          className={[
            "min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain",
            "py-6",
            effectiveCollapsed ? "px-3" : "px-4",
          ].join(" ")}
        >
          <div className="space-y-1.5">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isNavigationActive(pathname, item.link);
              const showBadge = Boolean(item.hasBadge && unreadCount > 0);

              return (
                <div key={item.link} className="group relative">
                  <Link
                    href={item.link}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    title={effectiveCollapsed ? item.label : undefined}
                    className={[
                      linkBase,
                      effectiveCollapsed
                        ? "justify-center px-0"
                        : "gap-3 px-3",
                      active
                        ? "bg-[#EAF4F1] text-[#0F172A] shadow-[inset_0_0_0_1px_rgba(95,179,162,0.10)]"
                        : "text-[#667085] hover:bg-[#F4F2EE] hover:text-[#0F172A]",
                    ].join(" ")}
                  >
                    {active && (
                      <motion.span
                        layoutId="admin-sidebar-active"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="
                          absolute inset-y-2 left-0 w-[3px]
                          rounded-full bg-[#5FB3A2]
                        "
                      />
                    )}

                    <span
                      className={[
                        "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                        "transition-all duration-200",
                        active
                          ? "bg-[#5FB3A2] text-[#0F172A] shadow-[0_3px_9px_rgba(95,179,162,0.18)]"
                          : "text-[#667085] group-hover/link:bg-[#EAF4F1] group-hover/link:text-[#0F172A]",
                      ].join(" ")}
                    >
                      <Icon size={18} strokeWidth={active ? 2 : 1.7} />
                    </span>

                    {!effectiveCollapsed && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className={[
                          "min-w-0 flex-1 truncate text-[12px]",
                          active
                            ? "font-semibold text-[#0F172A]"
                            : "font-medium",
                        ].join(" ")}
                      >
                        {item.label}
                      </motion.span>
                    )}

                    {showBadge && (
                      <span
                        className={[
                          "flex min-h-[19px] min-w-[19px] shrink-0 items-center justify-center rounded-full px-1",
                          "text-[9px] font-bold leading-none",
                          "transition-colors duration-200",
                          effectiveCollapsed
                            ? "absolute right-0 top-0"
                            : "",
                          active
                            ? "bg-[#5FB3A2] text-[#0F172A]"
                            : "bg-[#EAF4F1] text-[#0F172A]",
                        ].join(" ")}
                        aria-label={`${unreadCount} unread notifications`}
                      >
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </Link>

                  {effectiveCollapsed && (
                    <span
                      className="
                        pointer-events-none absolute left-[calc(100%+12px)]
                        top-1/2 z-[80] hidden
                        -translate-y-1/2 translate-x-1
                        whitespace-nowrap rounded-lg
                        border border-[#E9E6E0]
                        bg-white px-3 py-2
                        text-[11px] font-medium text-[#0F172A]
                        opacity-0 shadow-[0_6px_20px_rgba(15,23,42,0.10)]
                        transition-all duration-150
                        group-hover:translate-x-0 group-hover:opacity-100
                        group-focus-within:translate-x-0 group-focus-within:opacity-100
                        lg:block
                      "
                    >
                      {item.label}
                      {showBadge ? ` · ${unreadCount} unread` : ""}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Preferences */}
          <div className="my-6 flex items-center gap-3 px-2">
            <div className="h-px flex-1 bg-[#E9E6E0]" />
            {!effectiveCollapsed && (
              <span
                className="
                  text-[9px] font-semibold uppercase
                  tracking-[0.15em] text-[#98A2B3]
                "
              >
                Preferences
              </span>
            )}
            <div className="h-px flex-1 bg-[#E9E6E0]" />
          </div>

          <div className="group relative">
            <Link
              href="/admin/settings"
              onClick={() => setMobileOpen(false)}
              title={effectiveCollapsed ? "Settings" : undefined}
              aria-current={settingsActive ? "page" : undefined}
              className={[
                linkBase,
                effectiveCollapsed
                  ? "justify-center px-0"
                  : "gap-3 px-3",
                settingsActive
                  ? "bg-[#EAF4F1] text-[#0F172A] shadow-[inset_0_0_0_1px_rgba(95,179,162,0.10)]"
                  : "text-[#667085] hover:bg-[#F4F2EE] hover:text-[#0F172A]",
              ].join(" ")}
            >
              {settingsActive && (
                <span
                  className="
                    absolute inset-y-2 left-0 w-[3px]
                    rounded-full bg-[#5FB3A2]
                  "
                />
              )}

              <span
                className={[
                  "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                  "transition-all duration-200",
                  settingsActive
                    ? "bg-[#5FB3A2] text-[#0F172A] shadow-[0_3px_9px_rgba(95,179,162,0.18)]"
                    : "text-[#667085] group-hover/link:bg-[#EAF4F1] group-hover/link:text-[#0F172A]",
                ].join(" ")}
              >
                <Settings2 size={18} strokeWidth={1.7} />
              </span>

              {!effectiveCollapsed && (
                <span
                  className={[
                    "text-[12px]",
                    settingsActive
                      ? "font-semibold text-[#0F172A]"
                      : "font-medium",
                  ].join(" ")}
                >
                  Settings
                </span>
              )}
            </Link>

            {effectiveCollapsed && (
              <span
                className="
                  pointer-events-none absolute left-[calc(100%+12px)]
                  top-1/2 z-[80] hidden -translate-y-1/2
                  whitespace-nowrap rounded-lg
                  border border-[#E9E6E0] bg-white
                  px-3 py-2 text-[11px] font-medium
                  text-[#0F172A] opacity-0
                  shadow-[0_6px_20px_rgba(15,23,42,0.10)]
                  transition-all duration-150
                  group-hover:opacity-100
                  lg:block
                "
              >
                Settings
              </span>
            )}
          </div>
        </nav>

        {/* Account footer */}
        <div
          className={[
            "shrink-0 border-t border-[#E9E6E0]",
            "bg-[#F8F7F4]",
            effectiveCollapsed ? "p-3" : "p-4",
          ].join(" ")}
        >
          {!effectiveCollapsed && (
            <div className="mb-3 flex items-center justify-between px-1">
              <p
                className="
                  text-[10px] font-semibold uppercase
                  tracking-[0.16em] text-[#98A2B3]
                "
              >
                Account
              </p>

              <ShieldCheck
                size={14}
                strokeWidth={1.8}
                className="text-[#5FB3A2]"
              />
            </div>
          )}

          <Link
            href="/admin/profile"
            onClick={() => setMobileOpen(false)}
            title={effectiveCollapsed ? displayName : undefined}
            className={[
              "group/profile flex min-w-0 items-center rounded-xl",
              "border border-[#E9E6E0] bg-white",
              "transition-all duration-200",
              "hover:border-[#5FB3A2]/50 hover:shadow-[0_3px_12px_rgba(15,23,42,0.04)]",
              effectiveCollapsed
                ? "justify-center p-1.5"
                : "gap-3 px-2.5 py-3",
            ].join(" ")}
          >
            <div
              className="
                relative flex h-10 w-10 shrink-0
                items-center justify-center overflow-hidden
                rounded-xl border border-[#5FB3A2]/40
                bg-[#EAF4F1]
              "
            >
              {user?.image ? (
                <Image
                  src={user.image}
                  alt={fullName || "Profile"}
                  width={80}
                  height={80}
                  unoptimized
                  className="h-full w-full object-cover"
                />
              ) : (
                <span
                  className="
                    text-xs font-bold tracking-wide
                    text-[#0F172A]
                  "
                >
                  {initials}
                </span>
              )}

              <span
                className="
                  absolute bottom-0 right-0 h-2.5 w-2.5
                  rounded-full border-2 border-white
                  bg-[#5FB3A2]
                "
              />
            </div>

            {!effectiveCollapsed && (
              <span className="min-w-0 flex-1">
                <span
                  className="
                    block truncate text-[12px]
                    font-semibold text-[#0F172A]
                    transition-colors group-hover/profile:text-[#4C9F8E]
                  "
                >
                  {displayName}
                </span>

                <span
                  className="
                    mt-1 flex items-center gap-1.5
                    text-[10px] text-[#667085]
                  "
                >
                  <ShieldCheck
                    size={12}
                    className="shrink-0 text-[#5FB3A2]"
                  />
                  Administrator
                </span>
              </span>
            )}

            {!effectiveCollapsed && (
              <ArrowUpRight
                size={15}
                className="
                  shrink-0 text-[#98A2B3]
                  transition-all duration-200
                  group-hover/profile:-translate-y-0.5
                  group-hover/profile:translate-x-0.5
                  group-hover/profile:text-[#5FB3A2]
                "
              />
            )}
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            title={effectiveCollapsed ? "Log out" : undefined}
            className={[
              "group/logout mt-2 flex min-h-[42px] w-full items-center rounded-xl",
              "text-[11px] font-semibold text-[#B65B58]",
              "transition-all duration-200",
              "hover:bg-[#F8EEEE] hover:text-[#B65B58]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B65B58]",
              "disabled:cursor-not-allowed disabled:opacity-50",
              effectiveCollapsed
                ? "justify-center px-0"
                : "gap-3 px-3",
            ].join(" ")}
          >
            <LogOut
              size={16}
              strokeWidth={1.8}
              className="
                transition-transform duration-200
                group-hover/logout:translate-x-0.5
              "
            />

            {!effectiveCollapsed && (
              <span>
                {loggingOut ? "Signing out..." : "Log out"}
              </span>
            )}
          </button>
         </div>
      </motion.aside>
    </>
  );
}
