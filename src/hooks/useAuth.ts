"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TOKEN_KEY, ROUTES } from "@/constants";
import type { User } from "@/types";

export function useAuth() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) {
      router.push(ROUTES.HOME);
      return;
    }

    try {
      // Decode JWT payload tanpa library tambahan
      const payload = JSON.parse(atob(token.split(".")[1]));
      setUser({
        userId: payload.sub,
        email: payload.email,
        role: payload.role,
      });
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      router.push(ROUTES.HOME);
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    router.push(ROUTES.HOME);
  };

  return { user, isLoading, logout };
}
