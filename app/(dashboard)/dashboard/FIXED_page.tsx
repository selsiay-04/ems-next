"use client";

import { useEffect, useState, useCallback } from "react";
import { DashboardSkeleton } from "@/components/Skeleton";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import { FileText, CheckCircle, Clock, Calendar, Play, Pause, Clock as ClockIcon, Activity, TrendingUp } from "lucide-react";
import { toast } from 'sonner';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface LeaveRequest {
  id: string;
  email: string;
  leaveType: string;
  fromDate: string;
  toDate: string;
  status: string;
  createdAt: string;
}

interface AttendanceRecord {
  id: string;
  date: string;
  clockIn?: string;
  clockOut?: string;
}

export default function Dashboard() {
  const router = useRouter();
  const { user, loading: authLoading, initialized } = useAuth() as any;
  const [userLeaves, setUserLeaves] = useState<LeaveRequest[]>([]);
  const [todayAttendance, setTodayAttendance] = useState<AttendanceRecord | null>(null);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [leaveDistribution, setLeaveDistribution] = useState<Record<string, number>>({});
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [attendanceStatus, setAttendanceStatus] = useState<'clocked_in' | 'clocked_out'>('clocked_out');
  const [clockInTime, setClockInTime] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const leavesRes = await fetch('/api/leaves');
      const leavesData = await leavesRes.json();
      const userLeavesData = leavesData.filter((l: LeaveRequest) => l.email === user?.email);
      setUserLeaves(userLeavesData);

      // Stats
      const total = userLeavesData.length;
      const pending = userLeavesData.filter((l: LeaveRequest) => l.status === 'Pending').length;
      const approved = userLeavesData.filter((l: LeaveRequest) => l.status === 'Approved').length;
      const rejected = userLeavesData.filter((l: LeaveRequest) => l.status === 'Rejected').length;
      setStats({ total, pending, approved, rejected });

      // Distribution
      const dist: Record<string, number> = {};
      userLeavesData.forEach((l: LeaveRequest) => {
        dist[l.leaveType] = (dist[l.leaveType] || 0) + 1;
      });
      setLeaveDistribution(dist);

      // Recent activity with full details (reverse chrono)
      const activity = userLeavesData.slice(0, 5).map(l => ({
        description: `${l.status === 'Pending' ? 'Applied for' : 'Admin approved'} ${l.leaveType.toLowerCase()} leave for Apr 2–Apr 4`,
        date: new Date(l.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
        by: 'Admin',
        time: new Date(l.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
      })).reverse();
      setRecentActivity(activity);

      // Today attendance
      const today = new Date().toISOString().split('T')[0];
      const res = await fetch('/api/attendance');
      const attData = await res.json();
      const todayAtt = attData.find((a: AttendanceRecord) => a.date === today);
      setTodayAttendance(todayAtt || null);

      if (todayAtt?.clockOut) {
        setAttendanceStatus('clocked_out');
        setClockInTime(todayAtt.clockIn || null);
      } else if (todayAtt?.clockIn) {
        setAttendanceStatus('clocked_in');
        setClockInTime(todayAtt.clockIn);
      } else {
        setAttendanceStatus('clocked_out');
        setClockInTime(null);
      }

    } catch (err) {
      console.error('Failed to fetch dashboard data', err);
    } finally {
      setLoading(false);
    }
  }, [user?.email]);

  useEffect(() => {
    if (!initialized || authLoading || !user) return;
    fetchData();

    // Auto refresh every 30s
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData, initialized, authLoading, user]);

  const handleClockIn = async () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    const today = now.toISOString().split('T')[0];

    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email, date: today, clockIn: timeStr }),
      });
      if (res.ok) {
        toast.success('Clocked in successfully!');
        setAttendanceStatus('clocked_in');
        setClockInTime(timeStr);
        fetchData();
      }
    } catch (err) {
      toast.error('Failed to clock in');
    }
  };

  const handleClockOut = async () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    const today = now.toISOString().split('T')[0];

    try {
      const res = await fetch('/api/attendance', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email, date: today, clockOut: timeStr }),
      });
      if (res.ok) {
        toast.success('Clocked out successfully!');
        setAttendanceStatus('clocked_out');
        fetchData();
      }
    } catch (err) {
      toast.error('Failed to clock out');
    }
  };

  const totalEntitlement = 20;
  const usedLeaves = stats.approved;
  const remainingLeaves = totalEntitlement - usedLeaves;

  if (loading) {
    return (
      <div className="p-12">
        <div className="max-w-4xl mx-auto">
          <DashboardSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Dashboard Overview</h1>
        <p className="text-gray-500 font-medium mt-1 text-lg">Dynamic analytics powered by your leave & attendance data</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardStatCard icon={<FileText className="text-blue-500" size={24} />} label="Total Applied" value={stats.total.toString()} />
        <DashboardStatCard icon={<CheckCircle className="text-green-500" size={24} />} label="Approved" value={stats.approved.toString()} />
        <DashboardStatCard icon={<Clock className="text-orange-500" size={24} />} label="Pending" value={stats.pending.toString()} />
        <DashboardStatCard icon={<Activity className="text-red-500" size={24} />} label="Rejected" value={stats.rejected.toString()} />
        <div className="col-span-full sm:col-span-2 lg:col-span-1 p-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl text-white shadow-2xl">
          <h3 className="text-lg font-black uppercase tracking-wider mb-6">Leave Balance</h3>
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <p className="text-sm font-bold text-indigo-200 uppercase tracking-wide">Total Leaves</p>
              <p className="text-3xl font-black mt-1">20</p>
            </div>
            <div>
              <p className="text-sm font-bold text-amber-200 uppercase tracking-wide">Used</p>
              <p className="text-3xl font-black mt-1">{usedLeaves}</p>
            </div>
            <div>
              <p className="text-sm font-bold text-emerald-200 uppercase tracking-wide">Remaining</p>
              <p className="text-3xl font-black mt-1">{remainingLeaves}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Attendance & Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Enhanced Attendance Tracker */}
        <div className="lg:col-span-2 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-3xl p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10" />
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-white/20 backdrop-blur-sm rounded-2xl">
                <ClockIcon className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-black text-white">Today's Attendance</h2>
                <Badge variant={attendanceStatus === 'clocked_in' ? 'default' : 'secondary'} className="mt-2 font-bold">
                  {attendanceStatus === 'clocked_in' ? 'Clocked In' : 'Clocked Out'}
                </Badge>
              </div>
            </div>
            <div className="space-y-4 text-white mb-8">
              {clockInTime && (
                <p className="text-xl font-bold">Clocked In: <span className="text-emerald-200">{clockInTime}</span></p>
              )}
              {todayAttendance?.clockOut && (
                <p className="text-xl font-bold">Clocked Out: <span className="text-emerald-200">{todayAttendance.clockOut}</span></p>
              )}
              <p className="text-lg font-bold mt-4 pt-4 border-t border-white/30">Total Hours: 8h</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                onClick={handleClockIn} 
                disabled={attendanceStatus === 'clocked_in'}
                className="flex-1 bg-white text-emerald-700 font-black py-6 text-lg hover:bg-emerald-50 shadow-lg"
              >
                <Play className="mr-2 h-5 w-5" />
                Clock In
              </Button>
              <Button 
                onClick={handleClockOut}
                disabled={attendanceStatus === 'clocked_out'}
                variant="outline" 
                className="flex-1 border-white/50 text-white font-black py-6 text-lg hover:bg-white/10"
              >
                <Pause className="mr-2 h-5 w-5" />
                Clock Out
              </Button>
            </div>
          </div>
        </div>

        {/* Leave Distribution */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 border border-white/50 shadow-xl">
          <h3 className="text-xl font-black text-gray-900 mb-8 flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-emerald-600" />
            Leave Distribution
          </h3>
          <div className="space-y-6">
            {Object.entries(leaveDistribution).map(([type, count]) => {
              const pct = ((count / stats.total) * 100 || 0).toFixed(0);
              return (
                <div key={type} className="flex items-center justify-between">
                  <span className="font-bold text-gray-900 capitalize">{type.replace(/([A-Z])/g, ' $1')} - {count} ({pct}%)</span>
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <span className="font-black text-white text-lg">{count}</span>
                  </div>
                </div>
              );
            })}
            {Object.keys(leaveDistribution).length === 0 && (
              <p className="text-gray-400 font-medium text-center py-12">No leave data yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <div className="flex items-center gap-4 mb-10">
          <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl shadow-lg">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-3xl font-black text-gray-900 tracking-tight">Recent Activity</h3>
        </div>
        <div className="grid gap-4">
          {recentActivity.map((act, idx) => (
            <div key={idx} className="group flex items-start gap-4 p-6 bg-white border border-gray-100 rounded-2xl hover:shadow-md transition-all hover:-translate-y-1">
              <div className="flex-shrink-0 w-2 h-2 mt-3 bg-gradient-to-b from-purple-400 to-pink-500 rounded-full group-hover:scale-125 transition-transform" />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-900 mb-1">{act.description}</p>
                <p className="text-sm text-gray-500">by {act.by} on {act.date} at {act.time}</p>
              </div>
            </div>
          ))}
          {recentActivity.length === 0 && (
            <div className="border-2 border-dashed border-gray-200 rounded-3xl p-16 text-center">
              <Activity className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-lg font-bold text-gray-500">No recent activity</p>
              <p className="text-gray-400">Actions like leave approvals will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DashboardStatCard({ 
  icon, 
  label, 
  value, 
  change 
}: { 
  icon: React.ReactNode; 
  label: string; 
  value: string;
  change?: string | number;
}) {
  return (
    <div className="group bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all hover:-translate-y-2 cursor-pointer">
      <div className="flex items-start justify-between">
        <div className="p-4 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl group-hover:from-emerald-100 group-hover:to-emerald-200 transition-colors">
          {icon}
        </div>
        <div className="text-right ml-4">
          <p className="text-[11px] font-black text-gray-400 tracking-widest uppercase">{label}</p>
          <p className="text-4xl font-black text-gray-900 mt-1 leading-none">{value}</p>
          {change && (
            <p className="text-sm font-bold text-emerald-600 mt-1 flex items-center gap-1">
              <TrendingUp className="w-4 h-4" />
              +{change}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

