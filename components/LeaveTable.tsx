"use client";

import { useEffect, useState } from "react";
import type { LeaveStatus } from '@/lib/data';
import { useAuth } from "@/providers/AuthProvider";
import { Calendar, Search, Filter, Shield, Clock, CheckCircle2, XCircle } from "lucide-react";
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import StatusBadge from "@/components/StatusBadge"


interface LeaveTableProps {
  view: 'my' | 'admin';
}

export default function LeaveTable({ view }: LeaveTableProps) {
  const { user, role } = useAuth() as any;
  const [leaves, setLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  
  interface Notification {
    id: string;
    employeeEmail: string;
    status: string;
    message: string;
    timestamp: string;
  }
  
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/leaves');
      const data = await res.json();
      
      if (view === 'my') {
        setLeaves(data.filter((l: any) => l.email === user?.email));
      } else {
        setLeaves(data);
      }
    } catch (err) {
      console.error("Failed to fetch leaves", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchLeaves();
  }, [user, view]);

const updateStatus = async (id: string, newStatus: string) => {
    // Optimistic update
    setLeaves(prev => prev.map(l => 
      l.id === id 
        ? { ...l, status: newStatus as LeaveStatus }
        : l
    ));

    try {
      // Call API to update shared data
      await fetch(`/api/leaves`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });

      // Refetch to ensure sync
      await fetchLeaves();

      // Admin-only notifications/toast
      if (view === 'admin') {
    const leave = leaves.find((l) => l.id === id);
        if (leave) {
          const message = newStatus === 'Approved' 
            ? `Leave request approved for ${leave.email.split('@')[0]}` 
            : `Leave request rejected for ${leave.email.split('@')[0]}`;
          
          toast.success(message);

          const notification: Notification = {
            id,
            employeeEmail: leave.email,
            status: newStatus,
            message,
            timestamp: new Date().toISOString(),
          };
          
          setNotifications(prev => [notification, ...prev.slice(0, 9)]);
        }
      }
    } catch (error) {
      console.error('Failed to update status:', error);
      // Revert optimistic update on error
      await fetchLeaves();
      toast.error('Failed to update status');
    }
  };

  const filteredLeaves = leaves.filter(l => {
    const matchesSearch = l.leaveType.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          l.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || l.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) return <div className="p-20 text-center text-gray-500 animate-pulse font-medium">Synchronizing with server...</div>;

  return (
    <div className="space-y-6">
      {view === 'admin' && notifications.length > 0 && (
        <Card className="w-full">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-lg text-gray-900">Recent Notifications</h3>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setNotifications([])}
                className="text-gray-500 hover:text-gray-900 h-8 px-2"
              >
                Clear All
              </Button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {notifications.slice(0, 5).map((notif) => (
                <div key={notif.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all">
                  <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-2 ${
                    notif.status === 'Approved' ? 'bg-green-500' : 'bg-red-500'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-gray-900 truncate" title={notif.employeeEmail}>
                      {notif.employeeEmail.split('@')[0]}
                    </div>
                    <p className="text-sm text-gray-700 mt-0.5">{notif.message}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(notif.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 text-gray-400 hover:text-gray-900"
                    onClick={() => setNotifications(prev => prev.filter(n => n.id !== notif.id))}
                  >
                    <XCircle className="h-3 w-3" />
                  </Button>
                </div>
              ))}
              {notifications.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">No recent notifications</p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {view === 'admin' ? 'Leave Approvals' : 'Leave History'}
          </h1>
          <p className="text-gray-500 text-sm font-medium mt-1">
            {view === 'admin' ? 'Review and manage employee time-off requests.' : 'Track your submitted leave applications.'}
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Search record..."
              className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg focus:border-blue-500 outline-none w-full sm:w-64 text-sm font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="px-3 py-2 bg-white border border-gray-200 rounded-lg outline-none focus:border-blue-500 text-sm font-bold"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-b">
                <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider p-4">Type</TableHead>
                {view === 'admin' && <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider p-4">Employee</TableHead>}
                <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider p-4">Period</TableHead>
                <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider p-4">Reason</TableHead>
                <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider p-4">Status</TableHead>
                <TableHead className="text-right w-48 text-xs font-bold text-gray-500 uppercase tracking-wider p-4">Actions</TableHead>

              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLeaves.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={view === 'admin' ? 6 : 5} className="p-12 text-center">
                    <Calendar className="mx-auto text-gray-200 mb-3" size={48} />
                    <p className="text-lg font-bold text-gray-900">No Records Found</p>
                    <p className="text-gray-400 text-sm">There are no leave requests matching your criteria.</p>
                  </TableCell>
                </TableRow>
              ) : filteredLeaves.map((l) => (
                <TableRow key={l.id} className="hover:bg-gray-50/50 transition">
                  <TableCell className="font-bold text-sm">{l.leaveType}</TableCell>
                  {view === 'admin' && (
                    <TableCell>
                      <div className="font-bold text-sm text-gray-700">{l.email.split('@')[0]}</div>
                      <div className="text-xs text-gray-400 font-medium">{l.email}</div>
                    </TableCell>
                  )}
                  <TableCell className="text-sm text-gray-600 font-medium tabular-nums">
                    {l.fromDate} - {l.toDate}
                  </TableCell>
                  <TableCell>
                    <div className="max-w-[150px] truncate text-xs text-gray-500" title={l.reason}>{l.reason}</div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={l.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    {l.status === 'Pending' ? (
                      <div className="flex gap-2 justify-end">
                        <Button 
                          disabled={l.status !== 'Pending'}
                          onClick={() => updateStatus(l.id, 'Approved')}
                          size="sm"
                          variant="outline"
                          className="h-9 border-green-200 bg-green-50 hover:bg-green-500 hover:text-white hover:border-green-400 text-green-700 shadow-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <CheckCircle2 className="mr-1 h-4 w-4" />
                          Approve
                        </Button>
                        <Button 
                          disabled={l.status !== 'Pending'}
                          onClick={() => updateStatus(l.id, 'Rejected')}
                          size="sm"
                          variant="destructive"
                          className="h-9 border-red-200 bg-red-50 hover:bg-red-500 hover:text-white hover:border-red-400 text-red-700 shadow-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <XCircle className="mr-1 h-4 w-4" />
                          Reject
                        </Button>
                      </div>
                    ) : (
                      <StatusBadge status={l.status} />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}


