
"use client";

import { useState } from "react";
import { ForgotPassword } from "@/components/auth/ForgotPassword";

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleForgotPassword = async (email: string) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to process your request."
        );
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong.";

      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return (
    <ForgotPassword
      onSubmit={handleForgotPassword}
      loading={loading}
      error={error}
    />
  );
}
