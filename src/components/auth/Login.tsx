"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, LoaderCircle, MoveUpRight, ShieldCheck } from "lucide-react";
import { AuthLayout } from "./Layout";
import { EmailField, PasswordField } from "./Fields";

interface LoginProps {
  onSubmit: (email: string, password: string) => void | Promise<void>;
  loading?: boolean;
  error?: string;
}

export const Login = ({
  onSubmit,
  loading = false,
  error,
}: LoginProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void onSubmit(email, password);
  };

  return (
    <AuthLayout
      title="Welcome back."
      description="Your workspace is right where you left it. Sign in to see what's happening."
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#94A3B8]">
            Having trouble getting in?
          </p>

          <a
            href="mailto:info@artisanerytech.com"
            className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:text-[#568F83]"
          >
            Talk to our team
            <MoveUpRight
              size={13}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-7">
        <div className="flex items-center justify-between border-b border-[#0F172A]/10 pb-4">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">
            Sign in to continue
          </span>

          <span className="flex items-center gap-1.5 text-[10px] font-medium text-[#568F83]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
            Secure connection
          </span>
        </div>

        {/* Fields */}
        <div className="space-y-5">
          <EmailField
            label="Email address"
            name="email"
            placeholder="name@company.com"
            value={email}
            onChange={setEmail}
          />

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="password"
                className="text-xs font-semibold text-[#334155]"
              >
                Password
              </label>

              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-[#568F83] underline decoration-[#5FB3A2]/40 underline-offset-4 transition-colors hover:text-[#0F172A]"
              >
                Forgot password?
              </Link>
            </div>

            <PasswordField
              label=""
              name="password"
              placeholder="Enter your password"
              value={password}
              onChange={setPassword}
            />
          </div>
        </div>

        {/* Error feedback */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200/80 bg-red-50 px-4 py-3"
          >
            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-red-500" />
            <p className="text-xs leading-5 text-red-700">{error}</p>
          </div>
        )}

        {/* Submit */}
        <div className="space-y-4">
          <button
            type="submit"
            disabled={loading}
            className="group relative flex h-[54px] w-full items-center justify-between overflow-hidden rounded-xl bg-[#0F172A] px-5 py-4 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#1B2944] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="relative z-10">
              {loading ? "Signing you in..." : "Continue to workspace"}
            </span>

            <span className="relative z-10 flex h-8 w-8 items-center justify-center rounded-lg bg-[#5FB3A2] text-[#0F172A] transition-transform duration-300 group-hover:translate-x-1">
              {loading ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <ArrowRight size={17} />
              )}
            </span>

            <span
              aria-hidden="true"
              className="absolute inset-y-0 right-0 w-0 bg-[#1B2944] transition-all duration-500 group-hover:w-full"
            />
          </button>

          <div className="flex items-center justify-center gap-2">
            <ShieldCheck size={13} className="text-[#5FB3A2]" />
            <p className="text-[10px] text-[#94A3B8]">
              Your account and project information stay private.
            </p>
          </div>
        </div>
      </form>
    </AuthLayout>
  );
};
