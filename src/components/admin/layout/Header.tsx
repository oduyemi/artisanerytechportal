"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Search, ChevronDown, Command, X, ShieldCheck } from "lucide-react";
import { AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import AdminBreadcrumbs from "./Breadcrumbs";

interface AdminHeaderProps {
  onOpenSearch?: () => void;
}

export default function AdminHeader({
  onOpenSearch,
}: AdminHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();

  const [search, setSearch] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const fullName = [user?.fname, user?.lname]
    .filter(Boolean)
    .join(" ")
    .trim();

  const initials =
    `${user?.fname?.[0] ?? ""}${user?.lname?.[0] ?? ""}`
      .toUpperCase() || "A";

  const notificationsActive = pathname.startsWith(
    "/admin/notifications"
  );

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = search.trim();
    if (!query) return;

    setMobileSearchOpen(false);
    router.push(`/admin/search?q=${encodeURIComponent(query)}`);
  };

  const openSearch = () => {
    if (onOpenSearch) {
      onOpenSearch();
      return;
    }

    setMobileSearchOpen(true);
  };

  return (
    <header
      className="
        sticky top-0 z-30 shrink-0
        border-b border-[#E9E6E0]
        bg-[#FFFFFF]/95 backdrop-blur-xl
        shadow-[0_3px_16px_rgba(15,23,42,0.035)]
      "
    >
      {/* Main header */}
      <div
        className="
          flex h-[72px] items-center justify-between
          gap-3 px-4
          sm:px-6 lg:px-8
        "
      >
        {/* Breadcrumbs */}
        <div
          className="
            min-w-0 flex-1 overflow-hidden
            pl-10 lg:pl-0
          "
        >
          <AdminBreadcrumbs />
        </div>

        {/* Header actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">

          {/* Desktop search */}
          <form
            onSubmit={submitSearch}
            role="search"
            className="
              group hidden h-10 w-[190px]
              items-center gap-2.5 rounded-xl
              border border-[#E9E6E0]
              bg-[#F8F7F4] px-3
              transition-all duration-200
              hover:border-[#D8D4CB]
              focus-within:border-[#5FB3A2]
              focus-within:bg-white
              focus-within:shadow-[0_0_0_3px_rgba(95,179,162,0.10)]
              md:flex lg:w-[250px]
            "
          >
            <Search
              size={16}
              strokeWidth={1.8}
              className="
                shrink-0 text-[#98A2B3]
                transition-colors duration-200
                group-focus-within:text-[#4C9F8E]
              "
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search workspace..."
              aria-label="Search admin workspace"
              className="
                min-w-0 flex-1 bg-transparent
                text-[11px] font-medium text-[#0F172A]
                outline-none placeholder:text-[#98A2B3]
              "
            />

            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="
                  flex h-5 w-5 shrink-0 items-center
                  justify-center rounded-md
                  text-[#98A2B3] transition-all duration-200
                  hover:bg-[#EAF4F1] hover:text-[#4C9F8E]
                "
              >
                <X size={13} />
              </button>
            ) : (
              <span
                className="
                  flex shrink-0 items-center gap-1
                  rounded-md border border-[#E9E6E0]
                  bg-white px-1.5 py-1
                  text-[10px] font-medium text-[#98A2B3]
                  shadow-[0_1px_2px_rgba(15,23,42,0.03)]
                "
              >
                <Command size={10} />
                K
              </span>
            )}
          </form>

          {/* Mobile search */}
          <button
            type="button"
            onClick={openSearch}
            aria-label="Open search"
            className="
              flex h-9 w-9 items-center justify-center
              rounded-xl border border-transparent
              text-[#667085]
              transition-all duration-200
              hover:border-[#E9E6E0]
              hover:bg-[#EAF4F1]
              hover:text-[#0F172A]
              focus-visible:outline-none
              focus-visible:ring-2 focus-visible:ring-[#5FB3A2]
              md:hidden
            "
          >
            <Search size={18} strokeWidth={1.8} />
          </button>

          {/* Notifications */}
          <Link
            href="/admin/notifications"
            aria-label="Open notifications"
            aria-current={notificationsActive ? "page" : undefined}
            className={[
              "relative flex h-10 w-10 items-center justify-center rounded-xl",
              "border border-transparent transition-all duration-200",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2]",
              notificationsActive
                ? "border-[#D4EAE3] bg-[#EAF4F1] text-[#0F172A]"
                : "text-[#667085] hover:border-[#E9E6E0] hover:bg-[#F4F2EE] hover:text-[#0F172A]",
            ].join(" ")}
          >
            <Bell size={18} strokeWidth={1.8} />

            {notificationsActive && (
              <span
                className="
                  absolute right-[9px] top-[8px]
                  h-2 w-2 rounded-full
                  border-2 border-white bg-[#5FB3A2]
                "
              />
            )}
          </Link>

          {/* Divider */}
          <span
            className="
              mx-1 hidden h-7 w-px
              bg-[#E9E6E0] sm:block
            "
          />

          {/* Profile */}
          <Link
            href="/admin/profile"
            aria-label={`Open profile${fullName ? ` for ${fullName}` : ""}`}
            className="
              group flex items-center gap-2.5
              rounded-xl border border-transparent
              p-1.5
              transition-all duration-200
              hover:border-[#E9E6E0]
              hover:bg-[#F8F7F4]
              focus-visible:outline-none
              focus-visible:ring-2 focus-visible:ring-[#5FB3A2]
            "
          >
            {/* Avatar */}
            <span
              className="
                relative flex h-9 w-9 shrink-0
                items-center justify-center overflow-hidden
                rounded-xl border border-[#5FB3A2]/40
                bg-[#EAF4F1]
                shadow-[0_2px_6px_rgba(95,179,162,0.08)]
              "
            >
              {user?.image ? (
                <Image
                  src={user.image}
                  alt={fullName || "Profile"}
                  width={72}
                  height={72}
                  unoptimized
                  className="h-full w-full object-cover"
                />
              ) : (
                <span
                  className="
                    text-[11px] font-bold
                    tracking-wide text-[#0F172A]
                  "
                >
                  {initials}
                </span>
              )}

              <span
                className="
                  absolute bottom-0 right-0
                  h-2.5 w-2.5 rounded-full
                  border-2 border-white bg-[#5FB3A2]
                "
              />
            </span>

            {/* Profile details */}
            <span className="hidden min-w-0 text-left xl:block">
              <span
                className="
                  block max-w-[130px] truncate
                  text-[11px] font-semibold
                  text-[#0F172A]
                  transition-colors duration-200
                  group-hover:text-[#4C9F8E]
                "
              >
                {fullName || "Administrator"}
              </span>

              <span
                className="
                  mt-1 flex items-center gap-1
                  text-[10px] text-[#667085]
                "
              >
                <ShieldCheck
                  size={11}
                  className="text-[#5FB3A2]"
                />
                Administrator
              </span>
            </span>

            <ChevronDown
              size={14}
              className="
                hidden text-[#98A2B3]
                transition-all duration-200
                group-hover:translate-y-0.5
                group-hover:text-[#4C9F8E]
                xl:block
              "
            />
          </Link>
        </div>
      </div>

      {/* Mobile search */}
      <AnimatePresence>
        {mobileSearchOpen && !onOpenSearch && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="
              overflow-hidden border-t border-[#E9E6E0]
              bg-[#FFFFFF] md:hidden
            "
          >
            <div className="px-4 py-3">
              <form
                onSubmit={submitSearch}
                role="search"
                className="
                  flex h-11 items-center gap-3
                  rounded-xl border border-[#E9E6E0]
                  bg-[#F8F7F4] px-3
                  transition-all duration-200
                  focus-within:border-[#5FB3A2]
                  focus-within:bg-white
                  focus-within:shadow-[0_0_0_3px_rgba(95,179,162,0.10)]
                "
              >
                <Search
                  size={17}
                  className="shrink-0 text-[#98A2B3]"
                />

                <input
                  type="search"
                  autoFocus
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search workspace..."
                  aria-label="Search admin workspace"
                  className="
                    min-w-0 flex-1 bg-transparent
                    text-sm text-[#0F172A]
                    outline-none placeholder:text-[#98A2B3]
                  "
                />

                <button
                  type="button"
                  onClick={() => setMobileSearchOpen(false)}
                  aria-label="Close search"
                  className="
                    flex h-7 w-7 shrink-0 items-center
                    justify-center rounded-lg
                    text-[#98A2B3] transition-all duration-200
                    hover:bg-[#EAF4F1] hover:text-[#4C9F8E]
                  "
                >
                  <X size={16} />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
