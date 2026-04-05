"use client";

import { Sidebar } from "./Sidebar";
import { useAuth } from "@/hooks/useAuth";

export const DashboardLayout = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  // Panggil hook custom kita! Sangat bersih kan?
  const { isAuthorized, logout } = useAuth();

  if (!isAuthorized) return null;

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar onLogout={logout} />
      <main className="flex-1 p-8 overflow-y-auto">{children}</main>
    </div>
  );
};
