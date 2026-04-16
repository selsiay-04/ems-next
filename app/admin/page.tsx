"use client";

import { useAuth } from "@/providers/AuthProvider";
import LeaveTable from "@/components/LeaveTable";

export default function AdminPage() {
  const { user, role } = useAuth() as any;

  return (
    <div className="space-y-8 p-1">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Leave Approvals Dashboard</h1>
          <p className="text-gray-500 mt-1">Manage all pending leave requests from employees</p>
        </div>
        <div className="text-sm text-gray-500 font-medium">
          Logged in as: <span className="font-bold text-gray-900">{user?.email}</span> ({role})
        </div>
      </div>
      <LeaveTable view="admin" />
    </div>
  );
}
