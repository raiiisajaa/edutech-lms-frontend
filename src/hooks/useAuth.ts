"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie"; // <-- TAMBAHAN WAJIB: Ajari Satpam baca Cookies
import { TOKEN_KEY, ROUTES } from "@/constants";
import type { User } from "@/types";

export function useAuth() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // KOREKSI UTAMA: Cari tiket di Cookies!
    const token = Cookies.get(TOKEN_KEY);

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
      // KOREKSI: Hapus tiket rusak dari Cookies
      Cookies.remove(TOKEN_KEY);
      router.push(ROUTES.HOME);
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  const logout = () => {
    // KOREKSI: Fitur Logout menghapus Cookies
    Cookies.remove(TOKEN_KEY);
    router.push(ROUTES.HOME);
  };

  return { user, isLoading, logout };
}
