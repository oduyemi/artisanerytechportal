"use client";
import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  KeyRound,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import { AuthLayout } from "./Layout";
import { PasswordField } from "./Fields";


interface ResetPasswordProps {
  token: string;
  onSubmit: (
    password: string,
    confirmPassword: string,
    token: string
  ) => void | Promise<void>;
  loading?: boolean;
  error?: string;
}

export const ResetPassword = ({
  token,
  onSubmit,
  loading = false,
  error,
}: ResetPasswordProps) => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [validationError, setValidationError] = useState("");
  const [requestError, setRequestError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const requirements = useMemo(
    () => [
      {
        label: "At least 12 characters",
        valid: password.length >= 12,
      },
      {
        label: "Uppercase letter",
        valid: /[A-Z]/.test(password),
      },
      {
        label: "Lowercase letter",
        valid: /[a-z]/.test(password),
      },
      {
        label: "At least one number",
        valid: /\d/.test(password),
      },
    ],
    [password]
  );

  const allRequirementsMet = requirements.every(
    (requirement) => requirement.valid
  );

  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setValidationError("");
    setRequestError("");

    if (!allRequirementsMet) {
      setValidationError(
        "Please ensure your password meets all the requirements."
      );
      return;
    }

    if (!passwordsMatch) {
      setValidationError("Your passwords do not match. Please try again.");
      return;
    }

    try {
      await onSubmit(password, confirmPassword, token);
      setSubmitted(true);
    } catch (err) {
      setRequestError(
        err instanceof Error
          ? err.message
          : "We couldn't update your password. Please try again."
      );
    }
  };

  return (
    <AuthLayout
      eyebrow="Account security"
      title={submitted ? "You're all set." : "A fresh start."}
      description={
        submitted
          ? "Your password has been successfully updated. Your workspace is ready when you are."
          : "Create a new password for your workspace. A few seconds now will keep your account secure."
      }
      footer={
        submitted ? (
          <Link
            href="/login"
            className="group inline-flex items-center gap-2 text-xs font-semibold text-[#0F172A] transition-colors hover:text-[#568F83]"
          >
            Continue to sign in
            <ArrowRight
              size={14}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        ) : (
          <p className="text-xs leading-6 text-[#64748B]">
            Remembered your password?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#0F172A] transition-colors hover:text-[#568F83]"
            >
              Sign in
            </Link>
          </p>
        )
      }
    >
      {submitted ? (
        <div className="space-y-6">
          <div className="relative overflow-hidden rounded-2xl border border-[#5FB3A2]/25 bg-[#EAF4F1] p-6 sm:p-7">
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full border border-[#5FB3A2]/15" />
            <div className="absolute -right-2 -top-2 h-20 w-20 rounded-full border border-[#5FB3A2]/15" />

            <div className="relative">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#568F83] shadow-sm">
                <CheckCircle2 size={24} strokeWidth={1.8} />
              </div>

              <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#568F83]">
                Password updated
              </p>

              <h3 className="mt-2 text-xl font-semibold tracking-[-0.04em] text-[#0F172A]">
                You're back in control.
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-[#64748B]">
                Your new password is ready. Sign in to pick up where
                you left off and continue following your projects.
              </p>
            </div>
          </div>

          <Link
            href="/login"
            className="group flex h-[54px] w-full items-center justify-between rounded-xl bg-[#0F172A] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1B2944]"
          >
            <span>Continue to sign in</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#5FB3A2] text-[#0F172A] transition-transform group-hover:translate-x-1">
              <ArrowRight size={16} />
            </span>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Form introduction */}
          <div className="flex items-center justify-between border-b border-[#E8E7E2] pb-4">
            <div className="flex items-center gap-2">
              <KeyRound size={15} className="text-[#568F83]" />
              <span className="text-xs font-semibold text-[#334155]">
                Create new credentials
              </span>
            </div>

            <span className="text-[10px] font-medium tabular-nums tracking-wider text-[#94A3B8]">
              STEP 02 / 02
            </span>
          </div>

          {/* Password fields */}
          <div className="space-y-4">
            <PasswordField
              label="New password"
              name="password"
              placeholder="Create a new password"
              value={password}
              onChange={(value) => {
                setPassword(value);
                setValidationError("");
                setRequestError("");
              }}
              autoComplete="new-password"
            />

            <PasswordField
              label="Confirm new password"
              name="confirmPassword"
              placeholder="Enter your password again"
              value={confirmPassword}
              onChange={(value) => {
                setConfirmPassword(value);
                setValidationError("");
                setRequestError("");
              }}
              autoComplete="new-password"
            />

            {confirmPassword.length > 0 && (
              <p
                className={`flex items-center gap-2 text-[11px] font-medium ${
                  passwordsMatch ? "text-[#568F83]" : "text-[#94A3B8]"
                }`}
              >
                {passwordsMatch ? (
                  <Check size={13} />
                ) : (
                  <Circle size={11} />
                )}
                {passwordsMatch
                  ? "Your passwords match"
                  : "Passwords must match"}
              </p>
            )}
          </div>

          {/* Live password requirements */}
          <div className="rounded-xl border border-[#E8E7E2] bg-[#F8F7F4] p-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#334155]">
                  Password strength
                </p>
                <p className="mt-1 text-[10px] text-[#94A3B8]">
                  Meet all four requirements
                </p>
              </div>

              <span className="text-[10px] font-semibold tabular-nums text-[#568F83]">
                {requirements.filter((item) => item.valid).length}/4
              </span>
            </div>

            <div className="mb-4 flex gap-1.5">
              {requirements.map((requirement, index) => (
                <div
                  key={requirement.label}
                  className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                    requirement.valid
                      ? "bg-[#5FB3A2]"
                      : "bg-[#E2E0DA]"
                  }`}
                />
              ))}
            </div>

            <div className="grid grid-cols-2 gap-x-3 gap-y-3">
              {requirements.map((requirement) => (
                <div
                  key={requirement.label}
                  className="flex items-center gap-2"
                >
                  {requirement.valid ? (
                    <Check
                      size={13}
                      className="shrink-0 text-[#568F83]"
                    />
                  ) : (
                    <Circle
                      size={11}
                      className="shrink-0 text-[#CBD5E1]"
                    />
                  )}

                  <span
                    className={`text-[10px] ${
                      requirement.valid
                        ? "font-medium text-[#568F83]"
                        : "text-[#94A3B8]"
                    }`}
                  >
                    {requirement.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Error feedback */}
          {(validationError || error || requestError) && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 text-red-700"
            >
              {validationError || error || requestError}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || !token}
            className="group flex h-[54px] w-full py-4 items-center justify-between rounded-xl bg-[#0F172A] pl-5 pr-3 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#1B2944] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>
              {loading ? "Updating password..." : "Update password"}
            </span>

            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#5FB3A2] text-[#0F172A] transition-transform duration-300 group-hover:translate-x-1">
              {loading ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <ArrowRight size={17} />
              )}
            </span>
          </button>

          {/* Security note */}
          <div className="flex items-start gap-2.5 border-t border-[#E8E7E2] pt-5">
            <ShieldCheck
              size={15}
              className="mt-0.5 shrink-0 text-[#568F83]"
            />
            <p className="text-[11px] leading-5 text-[#94A3B8]">
              Your credentials are securely protected. Choose a password
              you don't use on other websites.
            </p>
          </div>
        </form>
      )}
    </AuthLayout>
  );
};
