
"use client";

import { FormEvent, useState } from "react";
import {
  Check,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { motion } from "framer-motion";

interface SecuritySettingsProps {
  onChangePassword?: (data: {
    currentPassword: string;
    newPassword: string;
  }) => Promise<void>;
}

export const SecuritySettings = ({
  onChangePassword,
}: SecuritySettingsProps) => {
  // Retained for compatibility with the existing component interface.
  // Password changes continue to use the existing API endpoint.
  void onChangePassword;

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setSaved(false);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please complete all required password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setError("Your new password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch("/api/auth/password", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error || "Unable to change your password."
        );
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setSaved(true);

      window.setTimeout(() => {
        setSaved(false);
      }, 2500);
    } catch (error) {
      console.error("CHANGE PASSWORD ERROR:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to change your password."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[680px]">
      <div className="mb-7">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#98A2B3]">
            Account protection
          </p>
        </div>

        <h3 className="mt-2 text-lg font-semibold tracking-tight text-[#0F172A]">
          Security settings
        </h3>

        <p className="mt-1 max-w-lg text-sm leading-6 text-[#667085]">
          Keep your account secure by using a strong password and
          updating it whenever necessary.
        </p>
      </div>

      {/* Password panel */}
      <div className="overflow-hidden rounded-[16px] border border-[#E9E6E0] bg-white">
        <div className="flex items-center gap-3 border-b border-[#E9E6E0] bg-[#F9F8F6] px-4 py-4 sm:px-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#397B62]">
            <LockKeyhole size={18} />
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#0F172A]">
              Change password
            </h4>
            <p className="mt-0.5 text-xs text-[#667085]">
              Update the password you use to access your account.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-4 sm:p-6">
          <PasswordField
            label="Current password"
            value={currentPassword}
            onChange={setCurrentPassword}
            visible={showCurrent}
            onToggle={() => setShowCurrent((value) => !value)}
            autoComplete="current-password"
          />

          <div className="border-t border-[#F0EEEA] pt-5">
            <div className="mb-4">
              <p className="text-xs font-semibold text-[#344054]">
                New password
              </p>
              <p className="mt-1 text-xs text-[#98A2B3]">
                Choose a password with at least 8 characters.
              </p>
            </div>

            <div className="space-y-5">
              <PasswordField
                label="New password"
                value={newPassword}
                onChange={setNewPassword}
                visible={showNew}
                onToggle={() => setShowNew((value) => !value)}
                autoComplete="new-password"
              />

              <PasswordField
                label="Confirm new password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                visible={showConfirm}
                onToggle={() => setShowConfirm((value) => !value)}
                autoComplete="new-password"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#EED9D8] bg-[#F8EEEE] px-4 py-3"
            >
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B65B58]" />
              <p className="text-xs leading-5 text-[#A14E4B]">
                {error}
              </p>
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-[#E9E6E0] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-h-5">
              {saved && (
                <motion.div
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 text-xs font-medium text-[#397B62]"
                  role="status"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#EDF5F0]">
                    <Check size={12} strokeWidth={2.2} />
                  </span>
                  Password updated successfully.
                </motion.div>
              )}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#1B2942] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <LoaderCircle size={14} className="animate-spin" />
                  Updating password...
                </>
              ) : (
                "Update password"
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Security reminder */}
      <div className="mt-5 flex items-start gap-3 rounded-[14px] border border-[#DCEBE5] bg-[#EDF5F0] p-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#397B62]">
          <ShieldCheck size={16} />
        </div>

        <div>
          <p className="text-xs font-semibold text-[#285C49]">
            Keep your account protected
          </p>
          <p className="mt-1 text-xs leading-5 text-[#587968]">
            Never share your password with anyone. If you believe your
            account has been compromised, contact support immediately.
          </p>
        </div>
      </div>
    </div>
  );
};

interface PasswordFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggle: () => void;
  autoComplete?: string;
}

const PasswordField = ({
  label,
  value,
  onChange,
  visible,
  onToggle,
  autoComplete,
}: PasswordFieldProps) => {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-medium text-[#344054]">
        {label}
      </span>

      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          required
          className="h-11 w-full rounded-xl border border-[#E9E6E0] bg-white px-3.5 pr-11 text-sm text-[#0F172A] outline-none transition-all placeholder:text-[#B0B7C3] hover:border-[#D5D1C9] focus:border-[#5FB3A2] focus:ring-[3px] focus:ring-[#5FB3A2]/10"
        />

        <button
          type="button"
          onClick={onToggle}
          className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#98A2B3] transition-colors hover:bg-[#F4F2EE] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2]"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? (
            <EyeOff size={16} strokeWidth={1.7} />
          ) : (
            <Eye size={16} strokeWidth={1.7} />
          )}
        </button>
      </div>
    </label>
  );
};
