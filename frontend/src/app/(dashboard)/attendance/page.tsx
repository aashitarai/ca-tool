'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { api } from '@/lib/api';

interface AttendanceRecord {
  _id: string;
  date: string;
  sessions: {
    punchIn: string;
    punchOut?: string;
  }[];
  totalWorkedMinutes: number;
  status: 'present' | 'absent' | 'half-day' | 'on-leave' | 'weekend';
  remarks?: string;
}

interface Leave {
  _id?: string;
  type: 'casual' | 'earned' | 'sick' | 'bereavement' | 'publicHolidays' | 'optionalHolidays';
  from: string;
  to: string;
  days: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
}

interface LeaveBalanceType {
  used: number;
  total: number;
}

interface LeaveBalance {
  casual: LeaveBalanceType;
  earned: LeaveBalanceType;
  sick: LeaveBalanceType;
  bereavement: LeaveBalanceType;
  publicHolidays: LeaveBalanceType;
  optionalHolidays: LeaveBalanceType;
}

export default function AttendancePage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [monthlyAttendance, setMonthlyAttendance] = useState<AttendanceRecord[]>([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);
  const [todayAttendance, setTodayAttendance] = useState<any>(null);
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [leaveBalance, setLeaveBalance] = useState<LeaveBalance>({
    casual: { used: 0, total: 8 },
    earned: { used: 0, total: 8.75 },
    sick: { used: 0, total: 12 },
    bereavement: { used: 0, total: 3 },
    publicHolidays: { used: 0, total: 6 },
    optionalHolidays: { used: 0, total: 4 },
  });
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [formData, setFormData] = useState({
    type: 'casual' as const,
    from: '',
    to: '',
    days: 1,
    reason: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) {
      const parsedUser = JSON.parse(user);
      if (parsedUser.role === 'admin') {
        router.push('/admin/attendance');
        return;
      }
      setCurrentUser(parsedUser);
      if (parsedUser._id) {
        fetchData(parsedUser._id);
      }
    } else {
      router.push('/login');
    }
  }, [selectedMonth, selectedYear]);

  const fetchData = async (userId: string) => {
    try {
      setLoading(true);
      const response = await api.get(`/users/${userId}`);
      const user = response.data.data.user;

      // Get today's attendance
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayRecord = user.attendance?.find((att: AttendanceRecord) => {
        const attDate = new Date(att.date);
        attDate.setHours(0, 0, 0, 0);
        return attDate.getTime() === today.getTime();
      });

      setTodayAttendance(todayRecord);
      const activeSession = todayRecord?.sessions.find((s: any) => s.punchIn && !s.punchOut);
      setIsCheckedIn(!!activeSession);

      // Get monthly attendance
      const filteredAttendance = user.attendance?.filter((att: AttendanceRecord) => {
        const attDate = new Date(att.date);
        return attDate.getMonth() === selectedMonth && attDate.getFullYear() === selectedYear;
      }) || [];
      setMonthlyAttendance(filteredAttendance);

      // Get leave balance
      if (user.leaveBalance) {
        setLeaveBalance(user.leaveBalance);
      }

      // Get leaves
      const leavesResponse = await api.get(`/users/${userId}/leaves`);
      setLeaves(leavesResponse.data.data.leaves || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    try {
      await api.post(`/users/${currentUser._id}/attendance/check-in`, {
        location: { type: 'office' },
      });
      alert('Checked in successfully!');
      fetchData(currentUser._id);
    } catch (error: any) {
      console.error('Error checking in:', error);
      alert(error.response?.data?.message || 'Failed to check in');
    }
  };

  const handleCheckOut = async () => {
    try {
      await api.post(`/users/${currentUser._id}/attendance/check-out`);
      alert('Checked out successfully!');
      fetchData(currentUser._id);
    } catch (error: any) {
      console.error('Error checking out:', error);
      alert(error.response?.data?.message || 'Failed to check out');
    }
  };

  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await api.post(`/users/${currentUser._id}/leaves`, formData);
      alert('Leave application submitted successfully!');
      setShowApplyModal(false);
      setFormData({
        type: 'casual',
        from: '',
        to: '',
        days: 1,
        reason: '',
      });
      fetchData(currentUser._id);
    } catch (error: any) {
      console.error('Error applying leave:', error);
      alert(error.response?.data?.message || 'Failed to apply for leave');
    } finally {
      setSubmitting(false);
    }
  };

  const calculateDays = () => {
    if (formData.from && formData.to) {
      const from = new Date(formData.from);
      const to = new Date(formData.to);
      const diffTime = Math.abs(to.getTime() - from.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      setFormData({ ...formData, days: diffDays });
    }
  };

  useEffect(() => {
    calculateDays();
  }, [formData.from, formData.to]);

  const changeMonth = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      if (selectedMonth === 0) {
        setSelectedMonth(11);
        setSelectedYear(selectedYear - 1);
      } else {
        setSelectedMonth(selectedMonth - 1);
      }
    } else {
      if (selectedMonth === 11) {
        setSelectedMonth(0);
        setSelectedYear(selectedYear + 1);
      } else {
        setSelectedMonth(selectedMonth + 1);
      }
    }
  };

  const goToToday = () => {
    setSelectedMonth(new Date().getMonth());
    setSelectedYear(new Date().getFullYear());
  };

  const renderCalendar = () => {
    const firstDay = new Date(selectedYear, selectedMonth, 1);
    const lastDay = new Date(selectedYear, selectedMonth + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    // Add week day headers
    weekDays.forEach((day) => {
      days.push(
        <div key={`header-${day}`} className="text-center text-sm font-medium text-slate-400 py-2">
          {day}
        </div>
      );
    });

    // Add empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(<div key={`empty-${i}`} className="p-2"></div>);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const currentDate = new Date(selectedYear, selectedMonth, day);
      const dateString = currentDate.toISOString().split('T')[0];

      const attendance = monthlyAttendance.find((att) => {
        const attDate = new Date(att.date);
        attDate.setHours(0, 0, 0, 0);
        currentDate.setHours(0, 0, 0, 0);
        return attDate.getTime() === currentDate.getTime();
      });

      const isToday =
        day === new Date().getDate() &&
        selectedMonth === new Date().getMonth() &&
        selectedYear === new Date().getFullYear();

      let bgColor = 'bg-slate-800 hover:bg-slate-700';
      if (attendance) {
        if (attendance.status === 'present') bgColor = 'bg-green-900 hover:bg-green-800';
        else if (attendance.status === 'half-day') bgColor = 'bg-yellow-900 hover:bg-yellow-800';
        else if (attendance.status === 'on-leave') bgColor = 'bg-red-900 hover:bg-red-800';
        else if (attendance.status === 'absent') bgColor = 'bg-red-900 hover:bg-red-800';
      }

      days.push(
        <div
          key={`day-${day}`}
          className={`p-2 text-center rounded-lg cursor-pointer transition-colors ${bgColor} ${
            isToday ? 'ring-2 ring-blue-500' : ''
          }`}
        >
          <div className="text-sm font-medium text-white">{day}</div>
        </div>
      );
    }

    return days;
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const pendingLeaves = leaves.filter((l) => l.status === 'pending');

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Mark Attendance Section */}
          <Card className="border-0 shadow-md">
            <CardContent className="pt-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-2">
                Mark attendance for today ({new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })})
              </h2>
              <p className="text-sm text-slate-600 mb-4">You can mark your attendance for today.</p>

              {isCheckedIn ? (
                <Button onClick={handleCheckOut} className="bg-red-600 hover:bg-red-700">
                  Check Out
                </Button>
              ) : (
                <Button onClick={handleCheckIn} className="bg-blue-600 hover:bg-blue-700">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Check In
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Calendar View */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Button variant="ghost" size="sm" onClick={() => changeMonth('prev')}>
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <h3 className="text-lg font-semibold text-slate-900">
                    {monthNames[selectedMonth]} {selectedYear}
                  </h3>
                  <Button variant="ghost" size="sm" onClick={() => changeMonth('next')}>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
                <Button variant="outline" size="sm" onClick={goToToday}>
                  Today
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-1">
                {renderCalendar()}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center gap-4 mt-6 pt-4 border-t border-slate-200">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-600 rounded"></div>
                  <span className="text-xs text-slate-600">Present</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-yellow-600 rounded"></div>
                  <span className="text-xs text-slate-600">Half Day</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-red-600 rounded"></div>
                  <span className="text-xs text-slate-600">Leave</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Apply Leave Button */}
          <Button
            className="w-full bg-blue-600 hover:bg-blue-700"
            onClick={() => setShowApplyModal(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Apply Leave
          </Button>

          {/* Open Requests */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle>Open Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {pendingLeaves.length === 0 ? (
                <p className="text-sm text-slate-500">No pending leave requests</p>
              ) : (
                <div className="space-y-3">
                  {pendingLeaves.map((leave) => (
                    <div key={leave._id} className="p-3 bg-slate-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <Badge className="bg-yellow-100 text-yellow-700">Pending</Badge>
                        <span className="text-xs text-slate-500">
                          {new Date(leave.from).toLocaleDateString()} - {new Date(leave.to).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700">
                        <strong>{leave.type.charAt(0).toUpperCase() + leave.type.slice(1)} Leave</strong> - {leave.days} day(s)
                      </p>
                      <p className="text-xs text-slate-600 mt-1">{leave.reason}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Leave Balance */}
        <div>
          <Card className="border-0 shadow-md sticky top-6">
            <CardHeader>
              <CardTitle>Your leave balance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Casual leave</span>
                  <span className="text-sm font-semibold text-slate-900">
                    {leaveBalance.casual.total - leaveBalance.casual.used} / {leaveBalance.casual.total}
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${((leaveBalance.casual.total - leaveBalance.casual.used) / leaveBalance.casual.total) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Earned Leave</span>
                  <span className="text-sm font-semibold text-slate-900">
                    {leaveBalance.earned.total - leaveBalance.earned.used} / {leaveBalance.earned.total}
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{ width: `${((leaveBalance.earned.total - leaveBalance.earned.used) / leaveBalance.earned.total) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Sick Leave</span>
                  <span className="text-sm font-semibold text-slate-900">
                    {leaveBalance.sick.total - leaveBalance.sick.used} / {leaveBalance.sick.total}
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-purple-600 h-2 rounded-full"
                    style={{ width: `${((leaveBalance.sick.total - leaveBalance.sick.used) / leaveBalance.sick.total) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Bereavement Leave</span>
                  <span className="text-sm font-semibold text-slate-900">
                    {leaveBalance.bereavement.total - leaveBalance.bereavement.used} / {leaveBalance.bereavement.total}
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-slate-600 h-2 rounded-full"
                    style={{ width: `${((leaveBalance.bereavement.total - leaveBalance.bereavement.used) / leaveBalance.bereavement.total) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Public Holidays</span>
                  <span className="text-sm font-semibold text-slate-900">
                    {leaveBalance.publicHolidays.total - leaveBalance.publicHolidays.used} / {leaveBalance.publicHolidays.total}
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-indigo-600 h-2 rounded-full"
                    style={{ width: `${((leaveBalance.publicHolidays.total - leaveBalance.publicHolidays.used) / leaveBalance.publicHolidays.total) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Optional Public holiday</span>
                  <span className="text-sm font-semibold text-slate-900">
                    {leaveBalance.optionalHolidays.total - leaveBalance.optionalHolidays.used} / {leaveBalance.optionalHolidays.total}
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-amber-600 h-2 rounded-full"
                    style={{ width: `${((leaveBalance.optionalHolidays.total - leaveBalance.optionalHolidays.used) / leaveBalance.optionalHolidays.total) * 100}%` }}
                  ></div>
                </div>
              </div>

              <Button variant="link" className="w-full mt-4 text-blue-600">
                View leaves taken
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Apply Leave Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>Apply for Leave</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleApplyLeave} className="space-y-4">
                <div>
                  <Label htmlFor="type">Leave Type *</Label>
                  <select
                    id="type"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    required
                  >
                    <option value="casual">Casual Leave</option>
                    <option value="earned">Earned Leave</option>
                    <option value="sick">Sick Leave</option>
                    <option value="bereavement">Bereavement Leave</option>
                    <option value="publicHolidays">Public Holiday</option>
                    <option value="optionalHolidays">Optional Holiday</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="from">From Date *</Label>
                    <Input
                      id="from"
                      type="date"
                      value={formData.from}
                      onChange={(e) => setFormData({ ...formData, from: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="to">To Date *</Label>
                    <Input
                      id="to"
                      type="date"
                      value={formData.to}
                      onChange={(e) => setFormData({ ...formData, to: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label>Number of Days</Label>
                  <Input type="number" value={formData.days} disabled />
                </div>

                <div>
                  <Label htmlFor="reason">Reason *</Label>
                  <textarea
                    id="reason"
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    rows={3}
                    required
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowApplyModal(false);
                      setFormData({
                        type: 'casual',
                        from: '',
                        to: '',
                        days: 1,
                        reason: '',
                      });
                    }}
                    disabled={submitting}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Leave Request'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </DashboardLayout>
  );
}
