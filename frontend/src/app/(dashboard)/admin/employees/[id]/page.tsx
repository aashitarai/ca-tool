'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ArrowLeft,
  Edit,
  Mail,
  Phone,
  Calendar,
  Briefcase,
  Clock,
  CheckCircle,
  FileText,
  TrendingUp,
} from 'lucide-react';
import { api } from '@/lib/api';

interface Employee {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  designation: string;
  department: string;
  status: string;
  joiningDate: string;
  attendance: any[];
  leaves: any[];
  leaveBalance: {
    casual: number;
    sick: number;
    paid: number;
  };
}

export default function EmployeeDetailPage() {
  const router = useRouter();
  const params = useParams();
  const employeeId = params.id as string;
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (employeeId) {
      fetchEmployeeDetails();
    }
  }, [employeeId]);

  const fetchEmployeeDetails = async () => {
    try {
      const response = await api.get(`/users/${employeeId}`);
      setEmployee(response.data.data.user);
    } catch (error) {
      console.error('Error fetching employee:', error);
      alert('Failed to fetch employee details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading employee details...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!employee) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-slate-600">Employee not found</p>
        </div>
      </DashboardLayout>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-700';
      case 'inactive':
        return 'bg-red-100 text-red-700';
      case 'on-leave':
        return 'bg-orange-100 text-orange-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const totalAttendanceDays = employee.attendance.length;
  const presentDays = employee.attendance.filter((a: any) => a.status === 'present').length;
  const halfDays = employee.attendance.filter((a: any) => a.status === 'half-day').length;
  const totalWorkedHours = employee.attendance.reduce(
    (sum: number, a: any) => sum + (a.totalWorkedMinutes || 0) / 60,
    0
  );

  const pendingLeaves = employee.leaves.filter((l: any) => l.status === 'pending').length;
  const approvedLeaves = employee.leaves.filter((l: any) => l.status === 'approved').length;

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6">
        <Button variant="outline" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      </div>

      {/* Profile Card */}
      <Card className="mb-6 border-0 shadow-md">
        <CardContent className="pt-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-6">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold">
                {employee.firstName?.[0] || ''}{employee.lastName?.[0] || ''}
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-semibold text-slate-900">
                    {employee.firstName} {employee.lastName}
                  </h1>
                  <Badge className={getStatusColor(employee.status)}>
                    {employee.status.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-lg text-slate-600 mb-4">{employee.designation}</p>

                <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                  <div className="flex items-center gap-2 text-slate-600">
                    <Mail className="w-4 h-4" />
                    <span className="text-sm">{employee.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Phone className="w-4 h-4" />
                    <span className="text-sm">{employee.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Briefcase className="w-4 h-4" />
                    <span className="text-sm">{employee.department}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm">
                      Joined {new Date(employee.joiningDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <Button
              onClick={() => router.push(`/admin/employees/${employeeId}/edit`)}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit Employee
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Attendance Days</p>
                <p className="text-2xl font-bold text-slate-900">{totalAttendanceDays}</p>
              </div>
              <Clock className="w-8 h-8 text-indigo-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Present Days</p>
                <p className="text-2xl font-bold text-green-600">{presentDays}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Worked Hours</p>
                <p className="text-2xl font-bold text-blue-600">{totalWorkedHours.toFixed(1)}h</p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Pending Leaves</p>
                <p className="text-2xl font-bold text-orange-600">{pendingLeaves}</p>
              </div>
              <FileText className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Information */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="attendance">Attendance History</TabsTrigger>
          <TabsTrigger value="leaves">Leave Records</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Leave Balance */}
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle>Leave Balance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <span className="font-medium text-slate-900">Casual Leave</span>
                    <span className="text-lg font-bold text-blue-600">
                      {employee.leaveBalance.casual} days
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                    <span className="font-medium text-slate-900">Sick Leave</span>
                    <span className="text-lg font-bold text-red-600">
                      {employee.leaveBalance.sick} days
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <span className="font-medium text-slate-900">Paid Leave</span>
                    <span className="text-lg font-bold text-green-600">
                      {employee.leaveBalance.paid} days
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle>Performance Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-600">Attendance Rate</span>
                      <span className="font-medium">
                        {totalAttendanceDays > 0
                          ? ((presentDays / totalAttendanceDays) * 100).toFixed(1)
                          : 0}
                        %
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{
                          width: `${totalAttendanceDays > 0 ? (presentDays / totalAttendanceDays) * 100 : 0}%`,
                        }}
                      ></div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <div className="text-center p-3 bg-slate-50 rounded-lg">
                      <p className="text-2xl font-bold text-slate-900">{approvedLeaves}</p>
                      <p className="text-sm text-slate-600">Approved Leaves</p>
                    </div>
                    <div className="text-center p-3 bg-slate-50 rounded-lg">
                      <p className="text-2xl font-bold text-slate-900">{halfDays}</p>
                      <p className="text-sm text-slate-600">Half Days</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="attendance">
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle>Attendance History</CardTitle>
            </CardHeader>
            <CardContent>
              {employee.attendance.length === 0 ? (
                <p className="text-center py-8 text-slate-500">No attendance records</p>
              ) : (
                <div className="space-y-2">
                  {employee.attendance.slice(0, 10).map((record: any) => (
                    <div
                      key={record._id}
                      className="flex items-center justify-between p-3 border border-slate-200 rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-slate-900">
                          {new Date(record.date).toLocaleDateString('en-IN', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </p>
                        <p className="text-sm text-slate-600">
                          {record.sessions?.length || 0} sessions •{' '}
                          {Math.floor((record.totalWorkedMinutes || 0) / 60)}h{' '}
                          {(record.totalWorkedMinutes || 0) % 60}m
                        </p>
                      </div>
                      <Badge
                        className={
                          record.status === 'present'
                            ? 'bg-green-100 text-green-700'
                            : record.status === 'half-day'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-slate-100 text-slate-700'
                        }
                      >
                        {record.status?.toUpperCase()}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leaves">
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle>Leave Records</CardTitle>
            </CardHeader>
            <CardContent>
              {employee.leaves.length === 0 ? (
                <p className="text-center py-8 text-slate-500">No leave records</p>
              ) : (
                <div className="space-y-3">
                  {employee.leaves.map((leave: any) => (
                    <div
                      key={leave._id}
                      className="p-4 border border-slate-200 rounded-lg"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Badge className="bg-blue-100 text-blue-700">
                              {leave.type.toUpperCase()}
                            </Badge>
                            <Badge
                              className={
                                leave.status === 'approved'
                                  ? 'bg-green-100 text-green-700'
                                  : leave.status === 'rejected'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-orange-100 text-orange-700'
                              }
                            >
                              {leave.status.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="font-medium text-slate-900">
                            {new Date(leave.from).toLocaleDateString()} -{' '}
                            {new Date(leave.to).toLocaleDateString()}
                          </p>
                          <p className="text-sm text-slate-600">{leave.days} day(s)</p>
                        </div>
                      </div>
                      <p className="text-sm text-slate-700 mt-2">{leave.reason}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
}
