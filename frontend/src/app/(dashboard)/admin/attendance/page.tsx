'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Clock,
  Users,
  UserCheck,
  Search,
  Download,
  Calendar,
  TrendingUp,
  Edit,
  X,
} from 'lucide-react';
import { api } from '@/lib/api';

interface EmployeeAttendance {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  designation: string;
  todayAttendance?: {
    date: string;
    sessions: {
      punchIn: string;
      punchOut?: string;
    }[];
    totalWorkedMinutes: number;
    status: string;
  };
}

export default function AdminAttendancePage() {
  const router = useRouter();
  const [employees, setEmployees] = useState<EmployeeAttendance[]>([]);
  const [allEmployees, setAllEmployees] = useState<any[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [selectedEmployeeData, setSelectedEmployeeData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [viewMode, setViewMode] = useState<'list' | 'calendar' | 'employee'>('list');
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingAttendance, setEditingAttendance] = useState<any>(null);
  const [editFormData, setEditFormData] = useState({
    status: 'present',
    totalWorkedMinutes: 0,
  });
  const [stats, setStats] = useState({
    totalEmployees: 0,
    present: 0,
    absent: 0,
    onLeave: 0,
  });

  useEffect(() => {
    fetchAttendance();
  }, [selectedDate]);

  useEffect(() => {
    if (selectedEmployee) {
      fetchEmployeeAttendance(selectedEmployee);
    }
  }, [selectedEmployee, selectedMonth, selectedYear]);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const response = await api.get('/users');
      const users = response.data.data.users;

      // Get today's date for comparison
      const targetDate = new Date(selectedDate);
      targetDate.setHours(0, 0, 0, 0);
      const targetDateString = targetDate.toISOString().split('T')[0];

      // Process attendance for each employee
      const employeesWithAttendance = users.map((user: any) => {
        const todayRecord = user.attendance?.find((att: any) => {
          if (!att.date) return false;
          try {
            const attDateString = new Date(att.date).toISOString().split('T')[0];
            return attDateString === targetDateString;
          } catch (e) {
            return false;
          }
        });

        return {
          _id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          department: user.department,
          designation: user.designation,
          todayAttendance: todayRecord,
        };
      });

      setEmployees(employeesWithAttendance);
      setAllEmployees(users); // Store all employees for dropdown

      // Calculate stats
      const present = employeesWithAttendance.filter((e) => e.todayAttendance?.status === 'present').length;
      const onLeave = employeesWithAttendance.filter((e) => e.todayAttendance?.status === 'on-leave').length;
      const halfDay = employeesWithAttendance.filter((e) => e.todayAttendance?.status === 'half-day').length;
      const absent = employeesWithAttendance.length - present - onLeave - halfDay;

      setStats({
        totalEmployees: employeesWithAttendance.length,
        present: present + halfDay, // Include half-day as present
        absent,
        onLeave,
      });
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployeeAttendance = async (employeeId: string) => {
    try {
      const response = await api.get(`/users/${employeeId}`);
      const userData = response.data.data.user;

      // Filter attendance for selected month and year
      const filteredAttendance = userData.attendance?.filter((att: any) => {
        const attDate = new Date(att.date);
        return attDate.getMonth() === selectedMonth && attDate.getFullYear() === selectedYear;
      }) || [];

      setSelectedEmployeeData({
        ...userData,
        monthlyAttendance: filteredAttendance
      });
    } catch (error) {
      console.error('Error fetching employee attendance:', error);
    }
  };

  const filteredEmployees = employees.filter((employee) => {
    const searchLower = search.toLowerCase();
    return (
      employee.firstName?.toLowerCase().includes(searchLower) ||
      employee.lastName?.toLowerCase().includes(searchLower) ||
      employee.email?.toLowerCase().includes(searchLower) ||
      employee.department?.toLowerCase().includes(searchLower)
    );
  });

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'present':
        return 'bg-green-100 text-green-700 hover:bg-green-100';
      case 'half-day':
        return 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100';
      case 'on-leave':
        return 'bg-orange-100 text-orange-700 hover:bg-orange-100';
      default:
        return 'bg-red-100 text-red-700 hover:bg-red-100';
    }
  };

  const formatTime = (dateString?: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  // Generate calendar days for the selected month
  const generateCalendarDays = () => {
    const year = selectedYear;
    const month = selectedMonth;
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: Array<{ date: number | null; attendance?: any }> = [];

    // Add empty cells for days before the first day of month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push({ date: null });
    }

    // Add actual days
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = new Date(year, month, day).toISOString().split('T')[0];
      const attendanceRecord = selectedEmployeeData?.monthlyAttendance?.find((att: any) => {
        return new Date(att.date).toISOString().split('T')[0] === dateStr;
      });

      days.push({
        date: day,
        attendance: attendanceRecord
      });
    }

    return days;
  };

  const getCalendarDayColor = (attendance?: any) => {
    if (!attendance) return 'bg-white hover:bg-slate-50';
    switch (attendance.status) {
      case 'present':
        return 'bg-green-100 hover:bg-green-200 text-green-900';
      case 'half-day':
        return 'bg-yellow-100 hover:bg-yellow-200 text-yellow-900';
      case 'on-leave':
        return 'bg-red-100 hover:bg-red-200 text-red-900';
      default:
        return 'bg-slate-100 hover:bg-slate-200';
    }
  };

  const handleEditAttendance = (employee: EmployeeAttendance) => {
    setEditingAttendance(employee);
    setEditFormData({
      status: employee.todayAttendance?.status || 'present',
      totalWorkedMinutes: employee.todayAttendance?.totalWorkedMinutes || 0,
    });
    setShowEditModal(true);
  };

  const handleSaveAttendance = async () => {
    if (!editingAttendance) return;

    try {
      // Note: This is a simplified implementation
      // You'll need to create an admin endpoint to update attendance
      alert('Attendance update functionality needs backend endpoint implementation');
      setShowEditModal(false);
      fetchAttendance();
    } catch (error) {
      console.error('Error updating attendance:', error);
      alert('Failed to update attendance');
    }
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-slate-900">Attendance Management</h1>
        <p className="text-slate-600 mt-1">Monitor and manage employee attendance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Employees</p>
                <p className="text-2xl font-bold text-slate-900">{stats.totalEmployees}</p>
              </div>
              <Users className="w-8 h-8 text-slate-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Present</p>
                <p className="text-2xl font-bold text-green-600">{stats.present}</p>
              </div>
              <UserCheck className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">On Leave</p>
                <p className="text-2xl font-bold text-orange-600">{stats.onLeave}</p>
              </div>
              <Calendar className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Absent</p>
                <p className="text-2xl font-bold text-red-600">{stats.absent}</p>
              </div>
              <Clock className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* View Tabs */}
      <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as any)} className="mb-6">
        <TabsList>
          <TabsTrigger value="list">List View</TabsTrigger>
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
          <TabsTrigger value="employee">Employee Details</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Filters */}
      <Card className="mb-6 border-0 shadow-md">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {viewMode === 'list' && (
              <>
                <div className="md:col-span-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      placeholder="Search employees..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="md:col-span-2">
                  <Input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>
              </>
            )}

            {(viewMode === 'calendar' || viewMode === 'employee') && (
              <>
                <div className="md:col-span-2">
                  <select
                    value={selectedEmployee}
                    onChange={(e) => {
                      setSelectedEmployee(e.target.value);
                      if (viewMode === 'list') setViewMode('employee');
                    }}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Select an employee...</option>
                    {allEmployees.map((emp) => (
                      <option key={emp._id} value={emp._id}>
                        {emp.firstName} {emp.lastName} - {emp.designation}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((month, idx) => (
                      <option key={idx} value={idx}>{month}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {[2024, 2025, 2026].map((year) => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* List View - Attendance Table */}
      {viewMode === 'list' && (
        <Card className="border-0 shadow-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Attendance for {new Date(selectedDate).toLocaleDateString()}</CardTitle>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
              <p className="mt-4 text-slate-600">Loading attendance...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Employee</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Department</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">First Punch In</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Last Punch Out</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Total Hours</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Sessions</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((employee) => {
                    const firstPunchIn = employee.todayAttendance?.sessions?.[0]?.punchIn;
                    const lastSession = employee.todayAttendance?.sessions?.[employee.todayAttendance.sessions.length - 1];
                    const lastPunchOut = lastSession?.punchOut;

                    return (
                      <tr key={employee._id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-medium">
                              {employee.firstName?.[0] || ''}{employee.lastName?.[0] || ''}
                            </div>
                            <div>
                              <p className="font-medium text-slate-900">
                                {employee.firstName} {employee.lastName}
                              </p>
                              <p className="text-sm text-slate-600">{employee.designation}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-sm text-slate-600">
                          {employee.department}
                        </td>
                        <td className="py-4 px-4">
                          <Badge className={getStatusColor(employee.todayAttendance?.status)}>
                            {employee.todayAttendance?.status?.toUpperCase() || 'ABSENT'}
                          </Badge>
                        </td>
                        <td className="py-4 px-4 text-sm text-slate-600">
                          {formatTime(firstPunchIn)}
                        </td>
                        <td className="py-4 px-4 text-sm text-slate-600">
                          {formatTime(lastPunchOut)}
                        </td>
                        <td className="py-4 px-4 text-sm font-medium text-slate-900">
                          {employee.todayAttendance?.totalWorkedMinutes
                            ? formatDuration(employee.todayAttendance.totalWorkedMinutes)
                            : '-'}
                        </td>
                        <td className="py-4 px-4 text-sm text-slate-600">
                          {employee.todayAttendance?.sessions?.length || 0}
                        </td>
                        <td className="py-4 px-4">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditAttendance(employee)}
                          >
                            <Edit className="w-4 h-4 mr-1" />
                            Edit
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filteredEmployees.length === 0 && (
                <div className="text-center py-12">
                  <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600">No employees found</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
        </Card>
      )}

      {/* Calendar View */}
      {viewMode === 'calendar' && selectedEmployee && selectedEmployeeData && (
        <Card className="border-0 shadow-md">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Calendar View - {selectedEmployeeData.firstName} {selectedEmployeeData.lastName}</CardTitle>
                <p className="text-sm text-slate-600 mt-1">
                  {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][selectedMonth]} {selectedYear}
                </p>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-100 rounded"></div>
                  <span>Present</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-yellow-100 rounded"></div>
                  <span>Half-day</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-red-100 rounded"></div>
                  <span>Leave</span>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2">
              {/* Day Headers */}
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="text-center font-semibold text-slate-700 py-2">
                  {day}
                </div>
              ))}

              {/* Calendar Days */}
              {generateCalendarDays().map((day, index) => (
                <div
                  key={index}
                  className={`min-h-[100px] border border-slate-200 rounded-lg p-2 ${
                    day.date ? getCalendarDayColor(day.attendance) : 'bg-slate-50'
                  }`}
                >
                  {day.date && (
                    <>
                      <div className="font-semibold text-sm mb-2">{day.date}</div>
                      {day.attendance && (
                        <div className="text-xs space-y-1">
                          <Badge className="text-xs">
                            {day.attendance.status}
                          </Badge>
                          {day.attendance.totalWorkedMinutes > 0 && (
                            <p className="font-medium">
                              {formatDuration(day.attendance.totalWorkedMinutes)}
                            </p>
                          )}
                          <p className="text-slate-600">
                            {day.attendance.sessions?.length || 0} session(s)
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {viewMode === 'calendar' && !selectedEmployee && (
        <Card className="border-0 shadow-md">
          <CardContent className="py-12 text-center">
            <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600">Please select an employee to view calendar</p>
          </CardContent>
        </Card>
      )}

      {/* Employee Details View */}
      {viewMode === 'employee' && selectedEmployee && selectedEmployeeData && (
        <Card className="border-0 shadow-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Employee Attendance Details</CardTitle>
              <p className="text-sm text-slate-600 mt-1">
                {selectedEmployeeData.firstName} {selectedEmployeeData.lastName} - {selectedEmployeeData.designation}
              </p>
            </div>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </CardHeader>
          <CardContent>
            {selectedEmployeeData.monthlyAttendance?.length > 0 ? (
              <div className="space-y-4">
                {selectedEmployeeData.monthlyAttendance.map((record: any, index: number) => (
                  <div key={index} className="border border-slate-200 rounded-lg p-4 hover:border-indigo-300 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-sm text-slate-600">
                          {new Date(record.date).toLocaleDateString('en-IN', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={getStatusColor(record.status)}>
                            {record.status?.toUpperCase() || 'N/A'}
                          </Badge>
                          <span className="text-sm text-slate-600">
                            {record.sessions?.length || 0} session(s)
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-indigo-600">
                          {formatDuration(record.totalWorkedMinutes || 0)}
                        </p>
                        <p className="text-xs text-slate-600">Total Worked</p>
                      </div>
                    </div>

                    {/* Session Details */}
                    {record.sessions && record.sessions.length > 0 && (
                      <div className="space-y-2">
                        {record.sessions.map((session: any, sessionIndex: number) => (
                          <div key={sessionIndex} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                            <div className="flex items-center gap-3">
                              <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-semibold">
                                {sessionIndex + 1}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-slate-900">Session {sessionIndex + 1}</p>
                                <p className="text-xs text-slate-600">
                                  {formatTime(session.punchIn)} → {session.punchOut ? formatTime(session.punchOut) : 'Active'}
                                </p>
                              </div>
                            </div>
                            {session.punchOut && (
                              <Badge className="bg-green-100 text-green-800">
                                {Math.floor((new Date(session.punchOut).getTime() - new Date(session.punchIn).getTime()) / (1000 * 60))}m
                              </Badge>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <CalendarIcon className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600">No attendance records for this month</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {viewMode === 'employee' && !selectedEmployee && (
        <Card className="border-0 shadow-md">
          <CardContent className="py-12 text-center">
            <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600">Please select an employee to view details</p>
          </CardContent>
        </Card>
      )}

      {/* Edit Attendance Modal */}
      {showEditModal && editingAttendance && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Edit Attendance</CardTitle>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-1 hover:bg-slate-100 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-slate-600 mb-2">
                  Employee: {editingAttendance.firstName} {editingAttendance.lastName}
                </p>
                <p className="text-sm text-slate-600">
                  Date: {new Date(selectedDate).toLocaleDateString()}
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Status</label>
                <select
                  value={editFormData.status}
                  onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="present">Present</option>
                  <option value="half-day">Half Day</option>
                  <option value="on-leave">On Leave</option>
                  <option value="absent">Absent</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Total Worked Hours</label>
                <Input
                  type="number"
                  value={Math.floor(editFormData.totalWorkedMinutes / 60)}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      totalWorkedMinutes: parseInt(e.target.value) * 60,
                    })
                  }
                  placeholder="Hours"
                />
                <p className="text-xs text-slate-600">
                  Current: {formatDuration(editingAttendance.todayAttendance?.totalWorkedMinutes || 0)}
                </p>
              </div>

              <div className="p-3 rounded-lg bg-orange-50 border border-orange-200">
                <p className="text-xs text-orange-800">
                  Note: Backend endpoint for attendance editing needs to be implemented. This is a UI preview.
                </p>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowEditModal(false)}
                >
                  Cancel
                </Button>
                <Button className="flex-1 bg-indigo-600 hover:bg-indigo-700" onClick={handleSaveAttendance}>
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </DashboardLayout>
  );
}
