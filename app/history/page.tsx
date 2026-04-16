"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock, FileText, CheckCircle, CalendarCheck } from "lucide-react";

interface HistoryItem {
  id: string;
  type: "leave" | "attendance" | "payroll";
  date: string;
  status: string;
  details: string;
}

const sampleHistory: HistoryItem[] = [
  { id: "h1", type: "leave", date: "2026-03-25", status: "Approved", details: "Annual leave (2 days)" },
  { id: "h2", type: "attendance", date: "2026-03-24", status: "On time", details: "Clocked in 09:02, clocked out 17:13" },
  { id: "h3", type: "payroll", date: "2026-03-01", status: "Paid", details: "Salary for March 2026" },
  { id: "h4", type: "leave", date: "2026-02-10", status: "Rejected", details: "Sick leave (1 day)" },
];

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);

  useEffect(() => {
    // Replace with real API fetch when available
    setItems(sampleHistory);
  }, []);

  const grouped = useMemo(() => {
    const byType: Record<string, HistoryItem[]> = {};
    items.forEach((item) => {
      if (!byType[item.type]) byType[item.type] = [];
      byType[item.type].push(item);
    });
    return byType;
  }, [items]);

  return (
    <div className="min-h-screen bg-gray-50 p-6 lg:p-10">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
          <h1 className="text-3xl font-extrabold text-gray-900">Activity History</h1>
          <p className="mt-2 text-gray-500">All historical actions for your account are displayed here.</p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card icon={<FileText className="h-4 w-4" />} title="Leaves" value={grouped.leave?.length ?? 0} />
          <Card icon={<Clock className="h-4 w-4" />} title="Attendance" value={grouped.attendance?.length ?? 0} />
          <Card icon={<CalendarCheck className="h-4 w-4" />} title="Payroll" value={grouped.payroll?.length ?? 0} />
          <Card icon={<CheckCircle className="h-4 w-4" />} title="Total Events" value={items.length} />
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Recent History</h2>
          <div className="space-y-3">
            {items.length === 0 ? (
              <div className="text-gray-500">No history found.</div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="rounded-xl border border-gray-100 px-4 py-3 flex justify-between items-start gap-3">
                  <div>
                    <p className="font-semibold text-gray-800">{item.details}</p>
                    <p className="text-sm text-gray-500">{item.date} • {item.type.toUpperCase()}</p>
                  </div>
                  <span className="text-sm font-bold text-blue-700">{item.status}</span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function Card({ icon, title, value }: { icon: React.ReactNode; title: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white p-5 border border-gray-100 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="text-slate-600">{icon}</div>
        <span className="text-xs font-semibold uppercase text-gray-500">{title}</span>
      </div>
      <p className="mt-4 text-3xl font-black text-gray-900">{value}</p>
    </div>
  );
}
