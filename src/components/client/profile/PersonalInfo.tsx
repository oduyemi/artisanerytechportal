
"use client";

import { FormEvent, useEffect, useState } from "react";
import { Check, LoaderCircle, UserRound } from "lucide-react";
import { motion } from "framer-motion";
import { ProfileAvatar } from "./Avatar";
import type { AuthUser } from "@/context/AuthContext";

interface PersonalInformationProps {
  user: AuthUser;
  onSaved?: () => Promise<AuthUser | null>;
}

export const PersonalInformation = ({
  user,
  onSaved,
}: PersonalInformationProps) => {
  const [firstName, setFirstName] = useState(user.fname ?? "");
  const [lastName, setLastName] = useState(user.lname ?? "");
  const [email, setEmail] = useState(user.email ?? "");
  const [phone, setPhone] = useState(
    (user as AuthUser & { phone?: string }).phone ?? ""
  );

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setFirstName(user.fname ?? "");
    setLastName(user.lname ?? "");
    setEmail(user.email ?? "");
    setPhone(
      (user as AuthUser & { phone?: string }).phone ?? ""
    );
  }, [user]);

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSaving(true);
    setSaved(false);
    setError("");

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          fname: firstName.trim(),
          lname: lastName.trim(),
          email: email.trim(),
          phone: phone.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error || "Unable to update your profile."
        );
      }

      if (onSaved) {
        await onSaved();
      }

      setSaved(true);

      window.setTimeout(() => {
        setSaved(false);
      }, 2500);
    } catch (error) {
      console.error("UPDATE PROFILE ERROR:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to update your profile."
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
            Personal details
          </p>
        </div>

        <h3 className="mt-2 text-lg font-semibold tracking-tight text-[#0F172A]">
          Personal information
        </h3>

        <p className="mt-1 max-w-lg text-sm leading-6 text-[#667085]">
          Keep your contact details up to date so we can reach you
          about your projects and account.
        </p>
      </div>

      {/* Profile identity */}
      <div className="mb-8 flex flex-col gap-4 rounded-[16px] border border-[#E9E6E0] bg-[#F9F8F6] p-4 sm:flex-row sm:items-center sm:p-5">
        <ProfileAvatar
          fname={user.fname}
          lname={user.lname}
          image={user.image}
        />

        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#98A2B3]">
            Profile identity
          </p>

          <p className="mt-1 truncate text-sm font-semibold text-[#0F172A]">
            {[user.fname, user.lname].filter(Boolean).join(" ") ||
              "Your account"}
          </p>

          <p className="mt-1 text-xs text-[#667085]">
            Client account
          </p>
        </div>

        <div className="sm:ml-auto">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCEBE5] bg-[#EDF5F0] px-3 py-1.5 text-[10px] font-medium text-[#397B62]">
            <UserRound size={12} />
            Account profile
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <div className="mb-4">
            <h4 className="text-sm font-semibold text-[#0F172A]">
              Contact details
            </h4>
            <p className="mt-1 text-xs text-[#98A2B3]">
              The information associated with your client account.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <FormField
              label="First name"
              value={firstName}
              onChange={setFirstName}
              placeholder="First name"
              autoComplete="given-name"
              required
            />

            <FormField
              label="Last name"
              value={lastName}
              onChange={setLastName}
              placeholder="Last name"
              autoComplete="family-name"
              required
            />
          </div>
        </div>

        <FormField
          label="Email address"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="client@company.com"
          autoComplete="email"
          required
        />

        <FormField
          label="Phone number"
          type="tel"
          value={phone}
          onChange={setPhone}
          placeholder="+234 801 234 5678"
          autoComplete="tel"
        />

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
                Your changes have been saved.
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
                Saving changes...
              </>
            ) : (
              "Save changes"
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

interface FormFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
}

const FormField = ({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  autoComplete,
  required = false,
}: FormFieldProps) => {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-medium text-[#344054]">
        {label}
        {required && <span className="ml-1 text-[#5FB3A2]">*</span>}
      </span>

      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        className="h-11 w-full rounded-xl border border-[#E9E6E0] bg-white px-3.5 text-sm text-[#0F172A] outline-none transition-all placeholder:text-[#B0B7C3] hover:border-[#D5D1C9] focus:border-[#5FB3A2] focus:ring-[3px] focus:ring-[#5FB3A2]/10"
      />
    </label>
  );
};
