"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { DashboardOverview } from "@/components/features/dashboard/DashboardOverview";

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <DashboardOverview />
    </DashboardLayout>
  );
}
