"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  LoaderCircle,
  Mail,
  MailCheck,
  MoveUpRight,
  ShieldCheck,
} from "lucide-react";

import { AuthLayout } from "./Layout";
import { EmailField } from "./Fields";

interface ForgotPasswordProps {
  onSubmit: (email: string) => void | Promise<void>;
  loading?: boolean;
  error?: string;
}

export const ForgotPassword = ({
  onSubmit,
  loading = false,
  error,
}: ForgotPasswordProps) => {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      await onSubmit(email);
      setSubmitted(true);
    } catch {
    }
  };

  return (
    <AuthLayout
      eyebrow="ACCOUNT RECOVERY"
      title={submitted ? "One step closer." : "Let's get you back in."}
      description={
        submitted
          ? "We've processed your request. Follow the instructions sent to your email to continue."
          : "A forgotten password shouldn't keep you away from your work. Let's get your access restored."
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/login"
            className="group inline-flex items-center gap-2 text-xs font-semibold text-[#0F172A] transition-colors hover:text-[#568F83]"
          >
            <ArrowLeft
              size={14}
              className="transition-transform group-hover:-translate-x-1"
            />
            Back to sign in
          </Link>

          <a
            href="mailto:info@artisanerytech.com"
            className="group inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] transition-colors hover:text-[#0F172A]"
          >
            Need help?
            <MoveUpRight
              size={12}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </div>
      }
    >
      {submitted ? (
        <div>
          {/* Confirmation heading */}
          <div className="flex items-center justify-between border-b border-[#0F172A]/10 pb-4">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">
              Request received
            </span>

            <span className="flex items-center gap-1.5 text-[10px] font-semibold text-[#568F83]">
              <CheckCircle2 size={13} />
              Submitted
            </span>
          </div>

          {/* Confirmation content */}
          <div className="relative mt-6 overflow-hidden rounded-2xl border border-[#5FB3A2]/25 bg-[#EAF4F1] p-6 sm:p-7">
            <div
              aria-hidden="true"
              className="absolute -right-12 -top-12 h-40 w-40 rounded-full border border-[#5FB3A2]/20"
            />
            <div
              aria-hidden="true"
              className="absolute -right-5 -top-5 h-28 w-28 rounded-full border border-dashed border-[#5FB3A2]/25"
            />

            <div className="relative">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#568F83] shadow-sm shadow-[#0F172A]/[0.04]">
                <MailCheck size={25} strokeWidth={1.7} />
              </div>

              <h3 className="mt-7 text-xl font-semibold tracking-tight text-[#0F172A]">
                Check your inbox.
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#64748B]">
                If an account exists for this address, password reset
                instructions will be sent to:
              </p>

              <div className="mt-5 flex min-w-0 items-center gap-3 rounded-xl border border-[#5FB3A2]/20 bg-white/80 p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF4F1] text-[#568F83]">
                  <Mail size={16} />
                </div>

                <span className="min-w-0 break-all text-sm font-semibold text-[#0F172A]">
                  {email}
                </span>
              </div>

              <div className="mt-6 space-y-3">
                {[
                  "Open the password reset email.",
                  "Follow the secure reset link.",
                  "Create a new password.",
                ].map((step, index) => (
                  <div key={step} className="flex items-center gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-semibold text-[#568F83]">
                      {index + 1}
                    </span>
                    <span className="text-xs leading-5 text-[#475569]">
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Additional information */}
          <div className="mt-5 flex items-start gap-3 rounded-xl bg-[#F4F2EE] p-4">
            <ShieldCheck
              size={16}
              className="mt-0.5 shrink-0 text-[#568F83]"
            />
            <p className="text-xs leading-5 text-[#64748B]">
              For your security, reset links are temporary. If you don't
              receive an email, check your spam folder or try again.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-[#0F172A] transition-colors hover:text-[#568F83]"
          >
            <ArrowLeft size={13} />
            Try another email address
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-7">
          {/* Form metadata */}
          <div className="flex items-center justify-between border-b border-[#0F172A]/10 pb-4">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">
              Reset your access
            </span>

            <span className="text-[10px] font-medium text-[#94A3B8]">
              STEP 1 
            </span>
          </div>

          {/* Email field */}
          <div className="space-y-3">
            <EmailField
              label="Workspace email address"
              name="email"
              placeholder="name@company.com"
              value={email}
              onChange={setEmail}
            />

            <p className="text-[11px] leading-5 text-[#94A3B8]">
              Use the email address associated with your 
              Artisanery Tech workspace account.
            </p>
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
              className="group relative flex h-[54px] w-full py-4 items-center justify-between overflow-hidden rounded-xl bg-[#0F172A] px-5 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#1B2944] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="relative z-10">
                {loading ? "Sending instructions..." : "Send reset instructions"}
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
                Your account details remain private and secure.
              </p>
            </div>
          </div>
        </form>
      )}
    </AuthLayout>
  );
};
