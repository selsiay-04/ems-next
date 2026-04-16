"use client";

import LeaveTable from "@/components/LeaveTable";

export default function MyLeavesPage() {
  return (
    <div className="space-y-8 p-1">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">My Leave Requests</h1>
        <p className="text-gray-500 mt-1">Track status of all your submitted applications</p>
      </div>
      <LeaveTable view="my" />
    </div>
  );
}
