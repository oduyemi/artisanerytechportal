"use client";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  MailCheck,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

import { AuthLayout } from "./Layout";
import { PasswordField } from "./Fields";

interface AccountSetupProps {
  token: string;
}

type SetupStage =
  | "starting"
  | "verification"
  | "verifying"
  | "password"
  | "completing"
  | "success"
  | "error";

interface ApiResponse {
  success?: boolean;
  message?: string;
  error?: string;
  verified?: boolean;
  remainingAttempts?: number;
  user?: {
    _id: string;
    fname: string;
    lname: string;
    email: string;
    role: "admin" | "user";
  };
}

const postAuthRequest = async (
  endpoint: string,
  body: Record<string, string>
): Promise<ApiResponse> => {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "same-origin",
    cache: "no-store",
    body: JSON.stringify(body),
  });

  const data: ApiResponse = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(
      data.error ||
        data.message ||
        "Something went wrong. Please try again."
    );
  }

  return data;
};

const transition = {
  duration: 0.35,
  ease: [0.22, 1, 0.36, 1] as const,
};

export const AccountSetup = ({ token }: AccountSetupProps) => {
  const [stage, setStage] = useState<SetupStage>("starting");
  const [message, setMessage] = useState("");

  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loginUrl, setLoginUrl] = useState("/login");

  useEffect(() => {
    const controller = new AbortController();

    const startSetup = async () => {
      if (!token) {
        setMessage(
          "This activation link is missing its security token. Please request a new invitation."
        );
        setStage("error");
        return;
      }

      try {
        const response = await fetch("/api/auth/start-setup", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
          body: JSON.stringify({ token }),
        });

        const data: ApiResponse = await response
          .json()
          .catch(() => ({}));

        if (!response.ok || !data.success) {
          throw new Error(
            data.error || "This invitation is invalid or has expired."
          );
        }

        setStage("verification");

        window.history.replaceState(
          window.history.state,
          "",
          window.location.pathname
        );
      } catch (error) {
        if (controller.signal.aborted) return;

        setMessage(
          error instanceof Error
            ? error.message
            : "Unable to start account activation."
        );

        setStage("error");
      }
    };

    startSetup();

    return () => controller.abort();
  }, [token]);

  const requirements = useMemo(
    () => [
      {
        label: "At least 12 characters",
        valid: password.length >= 12,
      },
      {
        label: "Maximum 128 characters",
        valid: password.length > 0 && password.length <= 128,
      },
    ],
    [password]
  );

  const allRequirementsMet = requirements.every(
    (item) => item.valid
  );

  const passwordsMatch =
    confirmPassword.length > 0 &&
    password === confirmPassword;

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");

    if (otp.length !== 6) {
      setMessage("Please enter the complete six-character invitation code.");
      return;
    }

    setStage("verifying");

    try {
      await postAuthRequest("/api/auth/verify-invitation", { otp });

      setMessage("");
      setStage("password");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to verify your invitation."
      );

      setStage("verification");
    }
  };

  const handleCompleteSetup = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setMessage("");

    if (!allRequirementsMet) {
      setMessage(
        "Your password must contain between 12 and 128 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Your passwords do not match.");
      return;
    }

    setStage("completing");

    try {
      const response = await postAuthRequest(
        "/api/auth/complete-setup",
        {
          password,
          confirmPassword,
        }
      );

      setLoginUrl(
        response.user?.role === "admin"
          ? "/admin/login"
          : "/login"
      );

      setPassword("");
      setConfirmPassword("");
      setStage("success");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to complete account setup."
      );

      setStage("password");
    }
  };

  const currentStep =
    stage === "password" || stage === "completing"
      ? 2
      : stage === "success"
        ? 2
        : 1;

  const title =
    stage === "starting"
      ? "Preparing your workspace."
      : stage === "error"
        ? "Invitation unavailable."
        : stage === "success"
          ? "You're officially in."
          : stage === "verification" || stage === "verifying"
            ? "Let's verify it's you."
            : "Create your password.";

  const description =
    stage === "starting"
      ? "We're securely preparing your account activation."
      : stage === "error"
        ? "We couldn't continue with this invitation."
        : stage === "success"
          ? "Your account is ready. Your next step starts here."
          : stage === "verification" || stage === "verifying"
            ? "A quick security check before we get your workspace ready."
            : "One final step. Choose a secure password for your account.";

  const isInitialLoading = stage === "starting";

  return (
    <AuthLayout
      eyebrow="Account activation"
      title={title}
      description={description}
      footer={
        stage === "success" ? (
          <Link
            href={loginUrl}
            className="py-4 inline-flex items-center gap-2 text-xs font-semibold text-[#0F172A] transition-colors hover:text-[#568F83]"
          >
            Go to sign in
            <ArrowRight size={14} />
          </Link>
        ) : (
          <p className="text-xs leading-6 text-[#64748B]">
            Need help with your invitation?{" "}
            <Link
              href="mailto:hello@artisanerytech.com"
              className="font-semibold text-[#0F172A] transition-colors hover:text-[#568F83]"
            >
              Contact support
            </Link>
          </p>
        )
      }
    >
      <div className="space-y-7">
        {!["starting", "error", "success"].includes(stage) && (
          <div className="rounded-2xl border border-[#E8E7E2] bg-[#FAFAF8] p-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">
                Your setup progress
              </span>

              <span className="text-xs font-semibold tabular-nums text-[#568F83]">
                {currentStep} of 2
              </span>
            </div>

            <div className="mt-2 flex items-center gap-3">
              <ProgressStep
                number="01"
                label="Verify"
                active={currentStep === 1}
                completed={currentStep > 1}
              />

              <div className="h-px flex-1 bg-[#E2E0DA]">
                <motion.div
                  className="h-full origin-left bg-[#5FB3A2]"
                  initial={{ scaleX: 0 }}
                  animate={{
                    scaleX: currentStep > 1 ? 1 : 0,
                  }}
                  transition={transition}
                />
              </div>

              <ProgressStep
                number="02"
                label="Secure"
                active={currentStep === 2}
                completed={stage === "success"}
              />
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {isInitialLoading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={transition}
            >
              <StatusPanel
                icon={<LoaderCircle className="animate-spin" size={23} />}
                title="Getting everything ready"
                description="We're establishing a secure activation session. This should only take a moment."
              />
            </motion.div>
          )}

          {stage === "error" && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={transition}
            >
              <StatusPanel
                icon={<KeyRound size={23} />}
                title="This link isn't available"
                description={message}
                error
              >
                <Link
                  href="/login"
                  className="mt-6 py-4 flex h-[54px] w-full items-center justify-between rounded-xl bg-[#0F172A] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1B2944]"
                >
                  Return to sign in
                  <ArrowRight size={17} />
                </Link>
              </StatusPanel>
            </motion.div>
          )}

          {(stage === "verification" || stage === "verifying") && (
            <motion.div
              key="verification"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={transition}
            >
              <div className="mb-6 flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF4F1] text-[#568F83]">
                  <MailCheck size={23} />
                </div>

                <div className="pt-0.5">
                  <p className="text-sm font-semibold text-[#0F172A]">
                    Check your inbox
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[#64748B]">
                    We've sent a six-character verification code to the email
                    address associated with your invitation.
                  </p>
                </div>
              </div>

              <form onSubmit={handleVerify} className="space-y-5">
                <div>
                  <label
                    htmlFor="invitation-code"
                    className="mb-2 block text-xs font-semibold text-[#334155]"
                  >
                    Your invitation code
                  </label>

                  <input
                    id="invitation-code"
                    type="text"
                    value={otp}
                    onChange={(event) => {
                      setOtp(event.target.value.slice(0, 6));
                      setMessage("");
                    }}
                    placeholder="ABC123"
                    maxLength={6}
                    autoComplete="one-time-code"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    disabled={stage === "verifying"}
                    className="h-[62px] w-full rounded-xl border border-[#E2E0DA] bg-[#FAFAF8] px-4 text-center font-mono text-xl font-semibold tracking-[0.35em] text-[#0F172A] outline-none transition-all placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-[#C1C5CB] focus:border-[#5FB3A2] focus:bg-white focus:ring-4 focus:ring-[#5FB3A2]/10 disabled:opacity-60"
                  />

                  <div className="mt-2 flex items-center justify-between">
                    <p className="text-[10px] text-[#94A3B8]">
                      The code is case-sensitive.
                    </p>

                    <span className="text-[10px] font-medium tabular-nums text-[#94A3B8]">
                      {otp.length}/6 characters
                    </span>
                  </div>
                </div>

                {message && <ErrorMessage message={message} />}

                <SubmitButton
                  loading={stage === "verifying"}
                  loadingText="Checking your code..."
                  text="Verify invitation"
                />
              </form>

              <SecurityNote>
                Your invitation code is unique to this activation and expires
                with your invitation.
              </SecurityNote>
            </motion.div>
          )}

          {(stage === "password" || stage === "completing") && (
            <motion.div
              key="password"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={transition}
            >
              <div className="mb-6 flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF4F1] text-[#568F83]">
                  <LockKeyhole size={22} />
                </div>

                <div className="pt-0.5">
                  <p className="text-sm font-semibold text-[#0F172A]">
                    Secure your account
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[#64748B]">
                    Your invitation is verified. Create a password that
                    you'll use to access your workspace.
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleCompleteSetup}
                className="space-y-5"
              >
                <PasswordField
                  label="Create password"
                  name="password"
                  placeholder="Enter your new password"
                  value={password}
                  onChange={(value) => {
                    setPassword(value.slice(0, 128));
                    setMessage("");
                  }}
                  autoComplete="new-password"
                />

                <PasswordField
                  label="Confirm password"
                  name="confirmPassword"
                  placeholder="Enter your password again"
                  value={confirmPassword}
                  onChange={(value) => {
                    setConfirmPassword(value.slice(0, 128));
                    setMessage("");
                  }}
                  autoComplete="new-password"
                />

                {/* Password requirements */}
                <div className="rounded-2xl border border-[#E8E7E2] bg-[#FAFAF8] p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ShieldCheck
                        size={15}
                        className="text-[#568F83]"
                      />
                      <p className="text-xs font-semibold text-[#334155]">
                        Password strength checklist
                      </p>
                    </div>

                    <span className="text-[10px] font-semibold text-[#568F83]">
                      {requirements.filter((item) => item.valid).length}/2
                    </span>
                  </div>

                  <div className="space-y-3">
                    {requirements.map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center gap-2.5"
                      >
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded-full ${
                            item.valid
                              ? "bg-[#5FB3A2] text-white"
                              : "border border-[#D6D9DD] text-transparent"
                          }`}
                        >
                          {item.valid && <Check size={10} />}
                        </span>

                        <span
                          className={`text-[11px] ${
                            item.valid
                              ? "font-medium text-[#568F83]"
                              : "text-[#94A3B8]"
                          }`}
                        >
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {confirmPassword.length > 0 && (
                  <div
                    className={`flex items-center gap-2 text-[11px] font-medium ${
                      passwordsMatch
                        ? "text-[#568F83]"
                        : "text-[#94A3B8]"
                    }`}
                  >
                    {passwordsMatch ? (
                      <CheckCircle2 size={14} />
                    ) : (
                      <Circle size={13} />
                    )}

                    {passwordsMatch
                      ? "Your passwords match"
                      : "Waiting for passwords to match"}
                  </div>
                )}

                {message && <ErrorMessage message={message} />}

                <SubmitButton
                  loading={stage === "completing"}
                  loadingText="Securing your account..."
                  text="Complete account setup"
                />
              </form>

              <SecurityNote>
                Your password is securely hashed before storage. Never share
                your account credentials with anyone.
              </SecurityNote>
            </motion.div>
          )}

          {stage === "success" && (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={transition}
            >
              <div className="relative overflow-hidden rounded-2xl border border-[#B8DCD3] bg-[#EAF4F1] p-6 sm:p-7">
                <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full border border-[#5FB3A2]/20" />
                <div className="pointer-events-none absolute -right-3 -top-3 h-28 w-28 rounded-full border border-[#5FB3A2]/20" />

                <div className="relative">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#568F83] shadow-sm">
                    <CheckCircle2 size={28} />
                  </div>

                  <div className="mt-7 flex items-center gap-2">
                    {/* <Sparkles size={13} className="text-[#568F83]" /> */}
                    <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#568F83]">
                      Account successfully activated
                    </p>
                  </div>

                  <h2 className="mt-3 text-[30px] font-semibold tracking-[-0.055em] text-[#0F172A]">
                    Welcome aboard.
                  </h2>

                  <p className="mt-3 max-w-sm text-sm leading-6 text-[#64748B]">
                    Everything is in place. Your account has been created
                    and your password is ready. You're now one step away
                    from your workspace.
                  </p>

                  <div className="mt-7 flex items-center gap-3 border-t border-[#5FB3A2]/20 pt-5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#568F83]">
                      <ShieldCheck size={17} />
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-[#0F172A]">
                        Your account is secure
                      </p>
                      <p className="mt-0.5 text-[10px] text-[#64748B]">
                        Password setup completed successfully.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <Link
                href={loginUrl}
                className="py-4 group mt-5 flex h-[56px] w-full items-center justify-between rounded-xl bg-[#0F172A] pl-5 pr-3 text-sm font-semibold text-white transition-colors hover:bg-[#1B2944]"
              >
                Continue to sign in

                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#5FB3A2] text-[#0F172A] transition-transform group-hover:translate-x-1">
                  <ArrowRight size={17} />
                </span>
              </Link>

              <SecurityNote>
                Your account is now active. Keep your credentials private
                and secure.
              </SecurityNote>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AuthLayout>
  );
};


const ProgressStep = ({
  number,
  label,
  active,
  completed,
}: {
  number: string;
  label: string;
  active: boolean;
  completed: boolean;
}) => (
  <div className="flex shrink-0 items-center gap-2.5">
    <span
      className={`flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-bold transition-colors ${
        completed
          ? "bg-[#5FB3A2] text-white"
          : active
            ? "bg-[#0F172A] text-white"
            : "border border-[#E2E0DA] bg-white text-[#94A3B8]"
      }`}
    >
      {completed ? <Check size={14} /> : number}
    </span>

    <span
      className={`text-[11px] font-semibold ${
        active || completed
          ? "text-[#0F172A]"
          : "text-[#94A3B8]"
      }`}
    >
      {label}
    </span>
  </div>
);


const StatusPanel = ({
  icon,
  title,
  description,
  error,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  error?: boolean;
  children?: ReactNode;
}) => (
  <div className="rounded-2xl border border-[#E8E7E2] bg-[#FAFAF8] p-6 sm:p-7">
    <div
      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
        error
          ? "bg-red-50 text-red-500"
          : "bg-[#EAF4F1] text-[#568F83]"
      }`}
    >
      {icon}
    </div>

    <h2 className="mt-6 text-xl font-semibold tracking-[-0.04em] text-[#0F172A]">
      {title}
    </h2>

    <p className="mt-2 text-sm leading-6 text-[#64748B]">
      {description}
    </p>

    {children}
  </div>
);


const ErrorMessage = ({ message }: { message: string }) => (
  <div
    role="alert"
    className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
  >
    <X size={14} className="mt-0.5 shrink-0 text-red-500" />

    <p className="text-xs leading-5 text-red-700">
      {message}
    </p>
  </div>
);

const SubmitButton = ({
  loading,
  loadingText,
  text,
}: {
  loading: boolean;
  loadingText: string;
  text: string;
}) => (
  <button
    type="submit"
    disabled={loading}
    className="py-3 group flex h-[56px] w-full items-center justify-between rounded-xl bg-[#0F172A] pl-5 pr-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#1B2944] disabled:cursor-not-allowed disabled:opacity-60"
  >
    <span>{loading ? loadingText : text}</span>

    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#5FB3A2] text-[#0F172A] transition-transform duration-200 group-hover:translate-x-1">
      {loading ? (
        <LoaderCircle size={17} className="animate-spin" />
      ) : (
        <ArrowRight size={17} />
      )}
    </span>
  </button>
);

const SecurityNote = ({ children }: { children: ReactNode }) => (
  <div className="mt-7 flex items-start gap-2.5 border-t border-[#E8E7E2] pt-5">
    <ShieldCheck
      size={15}
      className="mt-0.5 shrink-0 text-[#568F83]"
    />

    <p className="text-[11px] leading-5 text-[#94A3B8]">
      {children}
    </p>
  </div>
);
