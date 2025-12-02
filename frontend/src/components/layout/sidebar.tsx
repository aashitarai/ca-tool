'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Users,
  UserCircle,
  ShoppingCart,
  CheckSquare,
  FileText,
  Award,
  CreditCard,
  Key,
  FolderOpen,
  UsersRound,
  BarChart3,
  Clock,
  CalendarDays,
  Bell,
  Timer,
  Shield,
  UserCheck,
  Receipt,
  Gift,
  ClipboardCheck,
} from 'lucide-react';

const employeeNavigation = [
  { name: 'Home', href: '/dashboard', icon: Home },
  { name: 'Client', href: '/clients', icon: UserCircle },
  { name: 'Task', href: '/tasks', icon: CheckSquare },
  { name: 'Docs', href: '/documents', icon: FolderOpen },
  { name: 'Complianc', href: '/compliance', icon: ClipboardCheck },
  { name: 'Reimburse', href: '/reimbursements', icon: Receipt },
  { name: 'Notices', href: '/notices', icon: Bell },
  { name: 'Calendar', href: '/calendar', icon: CalendarDays },
  { name: 'Attend', href: '/attendance', icon: Clock },
  { name: 'Timesheet', href: '/timesheet', icon: Timer },
  { name: 'Team', href: '/team', icon: UsersRound },
  { name: 'Profile', href: '/profile', icon: UserCheck },
];

const adminNavigation = [
  { name: 'Home', href: '/admin/dashboard', icon: Home },
  { name: 'Employees', href: '/admin/employees', icon: Users },
  { name: 'Complianc', href: '/compliance', icon: ClipboardCheck },
  { name: 'Reimburse', href: '/reimbursements', icon: Receipt },
  { name: 'Attendance', href: '/admin/attendance', icon: Clock },
  { name: 'Leaves', href: '/admin/leaves', icon: CalendarDays },
  { name: 'Tasks', href: '/admin/tasks', icon: CheckSquare },
  { name: 'Notices', href: '/admin/notices', icon: Bell },
  { name: 'Reports', href: '/admin/reports', icon: BarChart3 },
  { name: 'Settings', href: '/admin/settings', icon: Shield },
];

export function Sidebar() {
  const pathname = usePathname();
  const [userRole, setUserRole] = useState<string>('');

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const user = JSON.parse(userData);
      setUserRole(user.role);
    }
  }, []);

  const navigation = userRole === 'admin' ? adminNavigation : employeeNavigation;

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-16 bg-white border-r border-slate-200">
      {/* Logo */}
      <div className="flex h-16 items-center justify-center border-b border-slate-200">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-600">
          <svg
            className="w-6 h-6 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col items-center py-4 space-y-2">
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`
                group relative flex flex-col items-center justify-center w-12 h-12 rounded-lg transition-all
                ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }
              `}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[9px] mt-0.5 font-medium">{item.name}</span>

              {/* Tooltip on hover */}
              <span className="absolute left-full ml-2 px-2 py-1 bg-slate-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
