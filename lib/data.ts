
// lib/data.ts

export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

export interface LeaveRequest {
  id: string;
  email: string;
  leaveType: string;
  fromDate?: string;
  toDate?: string;
  status: LeaveStatus;
  createdAt: string;
}

// In-memory array (clears on server restart)
export const leaves: LeaveRequest[] = [
  {
    id: '1',
    email: 'admin@example.com',
    leaveType: 'Annual',
    fromDate: '2024-03-27',
    toDate: '2024-03-29',
    reason: 'Family event',
    status: 'Approved',
    createdAt: new Date(Date.now() - 5*24*60*60*1000).toISOString() // 5 days ago
  },
  {
    id: '2',
    email: 'admin@example.com',
    leaveType: 'Sick',
    fromDate: '2024-04-01',
    toDate: '2024-04-02',
    reason: 'Flu',
    status: 'Approved',
    createdAt: new Date(Date.now() - 3*24*60*60*1000).toISOString() // 3 days ago
  },
  {
    id: '3',
    email: 'admin@example.com',
    leaveType: 'Casual',
    fromDate: '2024-04-05',
    toDate: '2024-04-05',
    reason: 'Personal day',
    status: 'Pending',
    createdAt: new Date(Date.now() - 1*24*60*60*1000).toISOString() // yesterday
  },
  {
    id: '4',
    email: 'admin@example.com',
    leaveType: 'Annual',
    fromDate: '2024-04-10',
    toDate: '2024-04-12',
    reason: 'Vacation',
    status: 'Rejected',
    createdAt: new Date(Date.now() - 7*24*60*60*1000).toISOString() // 7 days ago
  }
];

export const users = [
  {
    uid: '123',
    firstName: 'ADMIN',
    lastName: 'USER',
    email: 'admin@example.com',
    role: 'admin',
    department: 'Management',
    designation: 'HR Manager',
    phone: '+1 234-567-8900',
    location: 'Head Office',
    employeeId: 'EMP-ADMIN01',
    joinDate: '2023-01-01'
  }
];

export const attendance = [
  {
    id: 'a1',
    email: 'admin@example.com',
    date: '2024-03-26',
    clockIn: '09:00',
    clockOut: '17:00',
    createdAt: new Date().toISOString()
  },
  {
    id: 'a2',
    email: 'admin@example.com',
    date: new Date().toISOString().split('T')[0],
    clockIn: '09:15',
    clockOut: null,
    createdAt: new Date().toISOString()
  }
];

export const payroll = [
  {
    id: 'p1',
    email: 'admin@example.com',
    month: '2024-03',
    basicPay: 5000,
    allowances: 500,
    deductions: 200,
    netPay: 5300,
    status: 'Deposited',
    createdAt: new Date().toISOString()
  }
];
