"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ResetPassword } from "@/components/auth/ResetPassword";


function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [loading, setLoading] = useState(false);

  const handleResetPassword = async (
    password: string,
    confirmPassword: string,
    resetToken: string
  ) => {
    setLoading(true);

    try {
      const response = await fetch(
        "/api/auth/reset-password/complete",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            token: resetToken,
            password,
            confirmPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to reset your password."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ResetPassword
      token={token}
      onSubmit={handleResetPassword}
      loading={loading}
      error={
        !token
          ? "Your password reset link is invalid or missing. Please request a new one."
          : undefined
      }
    />
  );
}

export default function PasswordResetPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordContent />
    </Suspense>
  );
}
