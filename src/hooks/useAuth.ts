"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export const useAuth = () => {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const verifyAccess = async () => {
      const token = localStorage.getItem("lms_token");
      if (!token) {
        router.replace("/");
      } else {
        setIsAuthorized(true);
      }
    };
    verifyAccess();
  }, [router]);

  const logout = () => {
    localStorage.removeItem("lms_token");
    router.replace("/");
  };

  return { isAuthorized, logout };
};
