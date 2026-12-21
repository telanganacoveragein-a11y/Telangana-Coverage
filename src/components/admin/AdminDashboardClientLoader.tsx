"use client";

import dynamic from "next/dynamic";
import type { AdminDashboardWidgetsProps } from "@/components/admin/AdminDashboardWidgets";

function AdminDashboardWidgetsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12" aria-busy="true">
      <div className="min-h-[260px] animate-pulse rounded border border-[#E2E8F0] bg-white p-5 lg:col-span-8">
        <div className="mb-4 h-5 w-48 rounded bg-[#E2E8F0]" />
        <div className="space-y-3">
          <div className="h-10 rounded bg-[#F1F5F9]" />
          <div className="h-10 rounded bg-[#F1F5F9]" />
          <div className="h-10 rounded bg-[#F1F5F9]" />
        </div>
      </div>
      <div className="min-h-[260px] animate-pulse rounded border border-[#E2E8F0] bg-white p-5 lg:col-span-4">
        <div className="mb-4 h-5 w-40 rounded bg-[#E2E8F0]" />
        <div className="space-y-2.5">
          <div className="h-14 rounded bg-[#F1F5F9]" />
          <div className="h-14 rounded bg-[#F1F5F9]" />
          <div className="h-14 rounded bg-[#F1F5F9]" />
        </div>
      </div>
    </div>
  );
}

const LazyAdminDashboardWidgets = dynamic(
  () => import("@/components/admin/AdminDashboardWidgets"),
  {
    ssr: false,
    loading: () => <AdminDashboardWidgetsSkeleton />,
  }
);

export function AdminDashboardClientLoader({
  pendingQueue,
  recentAuditLogs,
}: AdminDashboardWidgetsProps) {
  return (
    <LazyAdminDashboardWidgets
      pendingQueue={pendingQueue}
      recentAuditLogs={recentAuditLogs}
    />
  );
}
