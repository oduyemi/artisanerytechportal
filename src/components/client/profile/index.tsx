"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  CircleUserRound,
  LockKeyhole,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { ProfileTabs } from "./Tabs";
import { PersonalInformation } from "./PersonalInfo";
import { SecuritySettings } from "./SecuritySettings";
import { useAuth } from "@/context/AuthContext";

export type ProfileTab = "personal" | "security";

const ease = [0.22, 1, 0.36, 1] as const;

function ProfileSkeleton() {
  return (
    <div className="min-h-full bg-[#F8F7F4] px-4 py-6 sm:px-6 lg:px-9">
      <div className="mx-auto max-w-[1440px] animate-pulse space-y-6">
        <div className="h-64 rounded-[24px] bg-[#E9E6E0]" />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-32 rounded-2xl border border-[#E9E6E0] bg-white"
            />
          ))}
        </div>

        <div className="overflow-hidden rounded-[18px] border border-[#E9E6E0] bg-white">
          <div className="border-b border-[#E9E6E0] p-6">
            <div className="h-5 w-40 rounded-full bg-[#E9E6E0]" />
            <div className="mt-3 h-3 w-64 max-w-full rounded-full bg-[#F4F2EE]" />
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            <div className="h-12 w-52 rounded-xl bg-[#F4F2EE]" />
            <div className="grid gap-5 sm:grid-cols-2">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-12 rounded-xl bg-[#F4F2EE]"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileUnavailable() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[#F8F7F4] px-4 py-10">
      <div className="w-full max-w-md rounded-[20px] border border-[#E9E6E0] bg-white px-6 py-12 text-center shadow-[0_8px_30px_rgba(15,23,42,0.035)]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F8F2E7] text-[#A77B32]">
          <CircleUserRound size={25} strokeWidth={1.6} />
        </div>

        <h1 className="mt-5 text-lg font-semibold tracking-tight text-[#0F172A]">
          Profile unavailable
        </h1>

        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#667085]">
          We couldn&apos;t load your account information. Please try again
          or sign in again if your session has expired.
        </p>
      </div>
    </div>
  );
}

interface OverviewCardProps {
  label: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  accent?: "teal" | "navy" | "sage";
}

function OverviewCard({
  label,
  value,
  description,
  icon,
  accent = "teal",
}: OverviewCardProps) {
  const accents = {
    teal: {
      strip: "bg-[#5FB3A2]",
      icon: "bg-[#EAF4F1] text-[#397B62]",
    },
    navy: {
      strip: "bg-[#0F172A]",
      icon: "bg-[#EEF1F5] text-[#0F172A]",
    },
    sage: {
      strip: "bg-[#8BAF9F]",
      icon: "bg-[#EDF5F0] text-[#397B62]",
    },
  };

  return (
    <div className="group relative overflow-hidden rounded-[16px] border border-[#E9E6E0] bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.025)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_26px_rgba(15,23,42,0.055)]">
      <div className={`absolute inset-x-0 top-0 h-[2px] ${accents[accent].strip}`} />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium tracking-wide text-[#98A2B3]">
            {label}
          </p>

          <p className="mt-2 truncate text-xl font-semibold tracking-tight text-[#0F172A] sm:text-2xl">
            {value}
          </p>

          <p className="mt-1.5 text-xs leading-5 text-[#667085]">
            {description}
          </p>
        </div>

        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accents[accent].icon}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export const ProfilePage = () => {
  const { user, loading, refreshUser } = useAuth();

  const [activeTab, setActiveTab] =
    useState<ProfileTab>("personal");

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (!user) {
    return <ProfileUnavailable />;
  }

  const displayName =
    [user.fname, user.lname].filter(Boolean).join(" ") ||
    "Your account";

  const email = user.email || "";

  const avatarInitials =
    [user.fname, user.lname]
      .filter(Boolean)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "U";

  const isPersonal = activeTab === "personal";

  return (
    <div className="min-h-full bg-[#F8F7F4] px-4 py-6 sm:px-6 sm:py-8 lg:px-9">
      <div className="mx-auto max-w-[1440px] pb-10">

        {/* Profile hero */}
        <motion.header
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease }}
          className="relative isolate overflow-hidden rounded-[24px] bg-[#0F172A] px-5 py-7 shadow-[0_14px_40px_rgba(15,23,42,0.12)] sm:px-8 sm:py-9 lg:px-10 lg:py-10"
        >
          {/* Decorative elements */}
          <div className="pointer-events-none absolute -right-20 -top-32 -z-10 h-[380px] w-[380px] rounded-full border border-white/[0.07]" />
          <div className="pointer-events-none absolute -right-8 -top-20 -z-10 h-[280px] w-[280px] rounded-full border border-white/[0.09]" />
          <div className="pointer-events-none absolute right-12 top-0 -z-10 h-[180px] w-[180px] rounded-full border border-white/[0.07]" />

          <div className="pointer-events-none absolute -right-16 bottom-[-100px] -z-10 h-64 w-64 rounded-full bg-[#5FB3A2]/15 blur-[75px]" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-white/65">
              <CircleUserRound size={13} className="text-[#76C6B3]" />
              Workspace
              <span className="text-white/25">/</span>
              <span className="text-white/90">Account settings</span>
            </div>

            <div className="mt-7 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#76C6B3]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#76C6B3]" />
                  Your account
                </p>

                <h1 className="mt-3 text-[30px] font-semibold leading-tight tracking-[-0.04em] text-white sm:text-[38px] lg:text-[42px]">
                  Your profile
                  <span className="text-[#76C6B3]">.</span>
                </h1>

                <p className="mt-3 max-w-lg text-sm leading-6 text-white/60 sm:text-[15px]">
                  Manage your personal details and security preferences
                  from one place.
                </p>
              </div>

              <div className="flex w-fit items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5FB3A2]/15 text-[#76C6B3]">
                  <ShieldCheck size={18} />
                </div>

                <div>
                  <p className="text-xs font-semibold text-white">
                    Account settings
                  </p>
                  <p className="mt-0.5 text-[11px] text-gray-400">
                    Your information, your control
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#5FB3A2] via-[#5FB3A2]/50 to-transparent" />
        </motion.header>

        {/* Account overview */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06, ease }}
          aria-label="Account overview"
          className="mt-6"
        >
          <div className="mb-3 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#98A2B3]">
              Account overview
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            <OverviewCard
              label="Account holder"
              value={displayName}
              description="Your registered profile name"
              icon={<UserRound size={19} />}
              accent="navy"
            />

            <OverviewCard
              label="Email address"
              value={email || "Not provided"}
              description="Your account contact address"
              icon={<CircleUserRound size={19} />}
              accent="teal"
            />

            <OverviewCard
              label="Account role"
              value={
                user.role === "admin"
                  ? "Administrator"
                  : user.role === "user"
                    ? "Client"
                    : "Unknown"
              }
              description="Your current workspace access"
              icon={<ShieldCheck size={19} />}
              accent="sage"
            />
          </div>
        </motion.section>

        {/* Profile workspace */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease }}
          className="mt-7 overflow-hidden rounded-[18px] border border-[#E9E6E0] bg-white shadow-[0_4px_20px_rgba(15,23,42,0.025)]"
        >
          {/* Account identity */}
          <div className="border-b border-[#E9E6E0] p-5 sm:p-7">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                <div className="relative flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[18px] bg-[#0F172A] text-lg font-semibold tracking-wide text-white shadow-sm sm:h-[68px] sm:w-[68px]">
                  {avatarInitials}

                  <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-[3px] border-white bg-[#5FB3A2] text-white">
                    <CheckCircle2 size={12} strokeWidth={2.5} />
                  </span>
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#98A2B3]">
                    Profile identity
                  </p>

                  <h2 className="mt-1 truncate text-lg font-semibold tracking-tight text-[#0F172A] sm:text-xl">
                    {displayName}
                  </h2>

                  {email && (
                    <p className="mt-1 truncate text-sm text-[#667085]">
                      {email}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex w-fit items-center gap-2 rounded-full border border-[#DCEBE5] bg-[#EDF5F0] px-3 py-2 text-[11px] font-medium text-[#397B62]">
                <CheckCircle2 size={14} />
                Account available
              </div>
            </div>
          </div>

          {/* Section heading and tabs */}
          <div className="border-b border-[#E9E6E0] px-5 pt-6 sm:px-7">
            <div className="mb-5">
              <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#98A2B3]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
                Account workspace
              </p>

              <div className="mt-2 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-[#0F172A]">
                    Manage your account
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-[#667085]">
                    Update your information or review your security settings.
                  </p>
                </div>

                <div className="hidden items-center gap-2 pb-1 text-[11px] text-[#98A2B3] sm:flex">
                  {isPersonal ? (
                    <UserRound size={14} className="text-[#5FB3A2]" />
                  ) : (
                    <LockKeyhole size={14} className="text-[#5FB3A2]" />
                  )}
                  {isPersonal ? "Personal information" : "Security settings"}
                  <ArrowUpRight size={13} />
                </div>
              </div>
            </div>

            <ProfileTabs
              activeTab={activeTab}
              onChange={setActiveTab}
            />
          </div>

          {/* Active settings */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease }}
            className="px-5 py-6 sm:px-7 sm:py-8"
          >
            {activeTab === "personal" && (
              <PersonalInformation
                user={user}
                onSaved={refreshUser}
              />
            )}

            {activeTab === "security" && <SecuritySettings />}
          </motion.div>
        </motion.section>

        {/* Supporting note */}
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#E9E6E0] bg-white/70 px-4 py-3.5">
          <ShieldCheck
            size={16}
            className="mt-0.5 shrink-0 text-[#5FB3A2]"
          />

          <p className="text-xs leading-5 text-[#667085]">
            Keep your account details up to date and use strong security
            settings to help protect your account.
          </p>
        </div>
      </div>
    </div>
  );
};
