'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  TrendingUp,
  CheckSquare,
  AlertCircle,
  Calendar,
  BarChart3,
} from 'lucide-react';
import { api } from '@/lib/api';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';

interface TeamStats {
  totalEmployees: number;
  onLeave: number;
  checkedIn: number;
  notCheckedIn: number;
  departments: { _id: string; count: number }[];
}

interface LeaveRequest {
  _id: string;
  status: string;
}

interface EmployeeAttendance {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: string;
  lastPunchIn?: string;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [teamStats, setTeamStats] = useState<TeamStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [pendingLeaveCount, setPendingLeaveCount] = useState(0);
  const [taskStats, setTaskStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    overdue: 0,
    highPriority: 0,
    dueSoon: 0,
  });

  // Generate department data from real API data
  const departmentColors = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];
  const departmentData = teamStats?.departments.map((dept, index) => ({
    name: dept._id || 'Unassigned',
    value: dept.count,
    color: departmentColors[index % departmentColors.length],
  })) || [];

  useEffect(() => {
    const token = sessionStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token) {
      router.push('/login');
      return;
    }

    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);

      // Check if user is admin
      if (parsedUser.role !== 'admin') {
        router.push('/dashboard'); // Redirect non-admin to employee dashboard
        return;
      }

      fetchTeamStats();
      fetchTaskStats();
      fetchPendingLeaves();
    }
  }, [router]);

  const fetchTeamStats = async () => {
    try {
      const response = await api.get('/users/stats/team');
      setTeamStats(response.data.data);
    } catch (error) {
      console.error('Error fetching team stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTaskStats = async () => {
    try {
      const response = await api.get('/tasks/stats');
      setTaskStats(response.data.data);
    } catch (error) {
      console.error('Error fetching task stats:', error);
    }
  };

  const fetchPendingLeaves = async () => {
    try {
      const response = await api.get('/leaves', {
        params: { status: 'pending', limit: 100 }
      });
      setPendingLeaveCount(response.data.data?.leaves?.length || 0);
    } catch (error) {
      console.error('Error fetching pending leaves:', error);
    }
  };

  if (!user || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-slate-900">
          Admin Dashboard
        </h1>
        <p className="text-slate-600 mt-1">Welcome back, {user.firstName}! Here's your team overview</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card className="border-0 shadow-md">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-indigo-100 flex items-center justify-center">
                <Users className="w-6 h-6 text-indigo-600" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900">{teamStats?.totalEmployees || 0}</div>
            <p className="text-sm text-slate-600 mt-1">Total Employees</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
                <UserCheck className="w-6 h-6 text-green-600" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900">{teamStats?.checkedIn || 0}</div>
            <p className="text-sm text-slate-600 mt-1">Present Today</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-orange-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-slate-900">{teamStats?.onLeave || 0}</div>
            <p className="text-sm text-slate-600 mt-1">On Leave</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center">
                <UserX className="w-6 h-6 text-red-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-slate-900">{teamStats?.notCheckedIn || 0}</div>
            <p className="text-sm text-slate-600 mt-1">Not Checked In</p>
          </CardContent>
        </Card>
      </div>

      {/* Task Statistics Section */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">Task Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-0 shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-lg bg-indigo-100 flex items-center justify-center">
                  <CheckSquare className="w-6 h-6 text-indigo-600" />
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-900">{taskStats.total}</div>
              <p className="text-sm text-slate-600 mt-1">Total Tasks</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-lg bg-yellow-100 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
              <div className="text-2xl font-bold text-yellow-600">{taskStats.pending}</div>
              <p className="text-sm text-slate-600 mt-1">Pending Tasks</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-orange-600" />
                </div>
              </div>
              <div className="text-2xl font-bold text-orange-600">{taskStats.inProgress}</div>
              <p className="text-sm text-slate-600 mt-1">In Progress</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                </div>
              </div>
              <div className="text-2xl font-bold text-red-600">{taskStats.overdue}</div>
              <p className="text-sm text-slate-600 mt-1">Overdue Tasks</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick Action: View All Tasks */}
      <Card className="mb-6 border-0 shadow-md bg-gradient-to-r from-indigo-50 to-purple-50">
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-900">Task Management</h3>
              <p className="text-sm text-slate-600 mt-1">
                {taskStats.highPriority} high priority tasks · {taskStats.dueSoon} due soon
              </p>
            </div>
            <Button
              onClick={() => router.push('/admin/tasks')}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              View All Tasks
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Charts Section */}
      {departmentData.length > 0 && (
        <div className="grid grid-cols-1 gap-6 mb-6">
          {/* Department Distribution */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle>Department Distribution</CardTitle>
              <CardDescription>Employee count by department</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Chart */}
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={departmentData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {departmentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                {/* Legend */}
                <div className="flex flex-col justify-center space-y-3">
                  {departmentData.map((dept, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 rounded-full" style={{ backgroundColor: dept.color }} />
                        <span className="font-medium text-slate-900">{dept.name}</span>
                      </div>
                      <span className="text-slate-600">{dept.value} employees</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Quick Actions & Pending Approvals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Pending Approvals */}
        <Card className="border-0 shadow-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Pending Approvals</CardTitle>
              <CardDescription>Items requiring your attention</CardDescription>
            </div>
            <AlertCircle className="w-5 h-5 text-orange-600" />
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingLeaveCount > 0 && (
              <div className="flex items-center justify-between p-3 rounded-lg bg-orange-50 border border-orange-200">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-orange-600" />
                  <div>
                    <p className="font-medium text-slate-900">Leave Requests</p>
                    <p className="text-sm text-slate-600">{pendingLeaveCount} pending request{pendingLeaveCount !== 1 ? 's' : ''}</p>
                  </div>
                </div>
                <Button size="sm" onClick={() => router.push('/admin/leaves')}>
                  Review
                </Button>
              </div>
            )}

            {(taskStats.pending + taskStats.inProgress) > 0 && (
              <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50 border border-blue-200">
                <div className="flex items-center gap-3">
                  <CheckSquare className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="font-medium text-slate-900">Active Tasks</p>
                    <p className="text-sm text-slate-600">{taskStats.pending + taskStats.inProgress} tasks in progress</p>
                  </div>
                </div>
                <Button size="sm" onClick={() => router.push('/admin/tasks')}>
                  View
                </Button>
              </div>
            )}

            {pendingLeaveCount === 0 && (taskStats.pending + taskStats.inProgress) === 0 && (
              <div className="text-center py-8 text-slate-500">
                <CheckSquare className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                <p>No pending approvals</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common administrative tasks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <button
              onClick={() => router.push('/admin/employees/new')}
              className="w-full text-left px-4 py-3 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors"
            >
              <div className="font-medium text-slate-900">Add New Employee</div>
              <div className="text-sm text-slate-600">Register a new team member</div>
            </button>

            <button
              onClick={() => router.push('/admin/tasks/new')}
              className="w-full text-left px-4 py-3 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors"
            >
              <div className="font-medium text-slate-900">Create Task</div>
              <div className="text-sm text-slate-600">Assign a new task to team</div>
            </button>

            <button
              onClick={() => router.push('/admin/notices/new')}
              className="w-full text-left px-4 py-3 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors"
            >
              <div className="font-medium text-slate-900">Post Notice</div>
              <div className="text-sm text-slate-600">Create announcement for team</div>
            </button>

            <button
              onClick={() => router.push('/admin/reports')}
              className="w-full text-left px-4 py-3 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors"
            >
              <div className="font-medium text-slate-900">Generate Reports</div>
              <div className="text-sm text-slate-600">Export attendance & performance data</div>
            </button>
          </CardContent>
        </Card>
      </div>

    </DashboardLayout>
  );
}
