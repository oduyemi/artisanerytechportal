"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Login } from "@/components/auth/Login";

export default function UniversalLogin() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (email: string, password: string) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to sign in.");
      }

      switch (data.user?.role) {
        case "admin":
          router.replace("/admin");
          break;

        case "user":
          router.replace("/client");
          break;

        default:
          throw new Error("Invalid account permissions.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Login
      onSubmit={handleLogin}
      loading={loading}
      error={error}
    />
  );
}