
"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

import AdminSidebar from "./Sidebar";
import AdminHeader from "./Header";
import { useAuth } from "@/context/AuthContext";

interface AdminLayoutShellProps {
  children: ReactNode;
}

export default function AdminLayoutShell({
  children,
}: AdminLayoutShellProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/");
      return;
    }

    if (user.role !== "admin") {
      router.replace("/client");
    }
  }, [user, loading, router]);

  if (loading || !user || user.role !== "admin") {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#F8F7F4]">
        <div className="
          flex flex-col items-center gap-4
          rounded-2xl border border-[#E9E6E0]
          bg-white px-8 py-7
          shadow-[0_8px_30px_rgba(15,23,42,0.04)]
        ">
          <span className="
            h-8 w-8 animate-spin rounded-full
            border-[3px] border-[#E9E6E0]
            border-t-[#5FB3A2]
          " />

          <span className="
            text-[11px] font-semibold tracking-wide
            text-[#667085]
          ">
            Preparing your workspace...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="
      flex min-h-dvh w-full
      overflow-x-clip bg-[#F8F7F4]
    ">
      {/* Responsive sidebar */}
      <AdminSidebar />

      {/* Main content */}
      <div className="
        flex min-h-dvh min-w-0 flex-1 flex-col
        overflow-x-clip
      ">
        <AdminHeader />

        <main className="relative min-w-0 flex-1">
          <div className="
            mx-auto w-full min-w-0 max-w-[1600px]
            px-4 py-5
            sm:px-6
            lg:px-8 lg:py-7
          ">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
