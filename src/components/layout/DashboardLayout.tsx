"use client";

import { Sidebar } from "./Sidebar";
import { useAuth } from "@/hooks/useAuth";

export const DashboardLayout = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { user, isLoading } = useAuth(); // Hapus 'logout' dari sini

  if (isLoading) return null;
  if (!user) return null;

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar /> {/* Hapus props onLogout */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">{children}</main>
    </div>
  );
};
