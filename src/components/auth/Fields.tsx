"use client";
import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";


interface FieldProps {
  label: string;
  name: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  required?: boolean;
}


const inputClass = "h-12 w-full rounded-xl border border-[#0F172A]/10 bg-white px-4 text-sm text-[#0F172A] outline-none transition-all placeholder:text-[#A0AAB8] hover:border-[#0F172A]/20 focus:border-[#5FB3A2] focus:ring-4 focus:ring-[#5FB3A2]/10";

export const EmailField = ({
  label,
  name,
  placeholder,
  value,
  onChange,
  autoComplete = "email",
  required = true,
}: FieldProps) => (
  <div>
    <label
      htmlFor={name}
      className="mb-2 block text-xs font-semibold text-[#334155]"
    >
      {label}
    </label>

    <div className="relative">
      <Mail
        size={16}
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]"
      />
      <input
        id={name}
        name={name}
        type="email"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        className={`${inputClass} pl-11`}
      />
    </div>
  </div>
);

export const PasswordField = ({
  label,
  name,
  placeholder,
  value,
  onChange,
  autoComplete = "current-password",
  required = true,
}: FieldProps) => {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-xs font-semibold text-[#334155]"
      >
        {label}
      </label>

      <div className="relative">
        <LockKeyhole
          size={16}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]"
        />

        <input
          id={name}
          name={name}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          className={`${inputClass} pl-11 pr-12`}
        />

        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-[#F4F2EE] hover:text-[#0F172A]"
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );
};
