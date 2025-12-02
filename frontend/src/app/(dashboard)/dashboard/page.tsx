'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowUpRight, CheckSquare, Clock, Calendar as CalendarIcon } from 'lucide-react';
import { api } from '@/lib/api';
import Link from 'next/link';

interface LeaveBalance {
  casual: { used: number; total: number };
  earned: { used: number; total: number };
  sick: { used: number; total: number };
  bereavement: { used: number; total: number };
  publicHolidays: { used: number; total: number };
  optionalHolidays: { used: number; total: number };
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [todayAttendance, setTodayAttendance] = useState<any>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [taskStats, setTaskStats] = useState({
    myTasks: 0,
    inProgress: 0,
    dueSoon: 0,
  });
  const [myTasks, setMyTasks] = useState<any[]>([]);
  const [leaveBalance, setLeaveBalance] = useState<LeaveBalance>({
    casual: { used: 0, total: 8 },
    earned: { used: 0, total: 8.75 },
    sick: { used: 0, total: 12 },
    bereavement: { used: 0, total: 3 },
    publicHolidays: { used: 0, total: 6 },
    optionalHolidays: { used: 0, total: 4 },
  });

  useEffect(() => {
    const token = sessionStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token) {
      router.push('/login');
      return;
    }

    if (userData) {
      const parsedUser = JSON.parse(userData);
      if (parsedUser.role === 'admin') {
        router.push('/admin/dashboard');
        return;
      }

      setUser(parsedUser);
      if (parsedUser._id) {
        fetchTodayAttendance(parsedUser._id);
        fetchMyTasks(parsedUser._id);
        fetchLeaveBalance(parsedUser._id);
      }
    }
  }, [router]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning) {
      interval = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const fetchTodayAttendance = async (userId: string) => {
    try {
      const response = await api.get(`/users/${userId}`);
      const userData = response.data.data.user;

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const todayRecord = userData.attendance?.find((att: any) => {
        const attDate = new Date(att.date);
        attDate.setHours(0, 0, 0, 0);
        return attDate.getTime() === today.getTime();
      });

      if (todayRecord) {
        setTodayAttendance(todayRecord);
        const activeSession = todayRecord.sessions.find(
          (session: any) => session.punchIn && !session.punchOut
        );

        if (activeSession) {
          setIsRunning(true);
          const punchInTime = new Date(activeSession.punchIn).getTime();
          const now = Date.now();
          const completedMinutes = todayRecord.totalWorkedMinutes || 0;
          const currentSessionSeconds = Math.floor((now - punchInTime) / 1000);
          setElapsedTime(completedMinutes * 60 + currentSessionSeconds);
        } else {
          setElapsedTime((todayRecord.totalWorkedMinutes || 0) * 60);
          setIsRunning(false);
        }
      }
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

  const fetchMyTasks = async (userId: string) => {
    try {
      const response = await api.get(`/tasks?assignedTo=${userId}&status=pending,in-progress,sent-for-review`);
      const tasks = response.data.data.tasks || [];

      setMyTasks(tasks.slice(0, 5));

      const now = new Date();
      const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

      const stats = {
        myTasks: tasks.length,
        inProgress: tasks.filter((t: any) => t.status === 'in-progress').length,
        dueSoon: tasks.filter((t: any) => {
          const dueDate = new Date(t.dueDate);
          return dueDate >= now && dueDate <= sevenDaysFromNow;
        }).length,
      };

      setTaskStats(stats);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const fetchLeaveBalance = async (userId: string) => {
    try {
      const response = await api.get(`/users/${userId}`);
      const userData = response.data.data.user;

      if (userData.leaveBalance) {
        setLeaveBalance(userData.leaveBalance);
      }

      // Calculate used leaves from approved leave requests
      const leavesResponse = await api.get(`/leaves?userId=${userId}&status=approved`);
      const approvedLeaves = leavesResponse.data.data.leaves || [];

      // Calculate used days by leave type
      const usedLeaves = {
        casual: 0,
        earned: 0,
        sick: 0,
        bereavement: 0,
        publicHolidays: 0,
        optionalHolidays: 0,
      };

      approvedLeaves.forEach((leave: any) => {
        const startDate = new Date(leave.startDate);
        const endDate = new Date(leave.endDate);
        const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

        if (leave.type && usedLeaves.hasOwnProperty(leave.type)) {
          usedLeaves[leave.type as keyof typeof usedLeaves] += days;
        }
      });

      setLeaveBalance((prev) => ({
        casual: { used: usedLeaves.casual, total: prev.casual.total },
        earned: { used: usedLeaves.earned, total: prev.earned.total },
        sick: { used: usedLeaves.sick, total: prev.sick.total },
        bereavement: { used: usedLeaves.bereavement, total: prev.bereavement.total },
        publicHolidays: { used: usedLeaves.publicHolidays, total: prev.publicHolidays.total },
        optionalHolidays: { used: usedLeaves.optionalHolidays, total: prev.optionalHolidays.total },
      }));
    } catch (error) {
      console.error('Error fetching leave balance:', error);
    }
  };

  const handlePunchIn = async () => {
    if (!user?._id) return;
    try {
      await api.post(`/users/${user._id}/attendance/check-in`, {});
      fetchTodayAttendance(user._id);
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error punching in');
    }
  };

  const handlePunchOut = async () => {
    if (!user?._id) return;
    try {
      await api.post(`/users/${user._id}/attendance/check-out`, {});
      fetchTodayAttendance(user._id);
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error punching out');
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return {
      hours: String(hours).padStart(2, '0'),
      minutes: String(minutes).padStart(2, '0'),
      seconds: String(secs).padStart(2, '0'),
    };
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  const time = formatTime(elapsedTime);

  return (
    <DashboardLayout>
      {/* Welcome Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">
          Welcome back, {user.firstName}!
        </h1>
        <p className="text-slate-600 mt-1">Here's your overview for today</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Attendance & Tasks */}
        <div className="lg:col-span-2 space-y-6">
          {/* Punch In/Out Widget */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="text-lg">Mark Attendance for Today</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Timer Display */}
              <div className="flex items-center justify-center gap-4 mb-6">
                <div className="text-center">
                  <div className="text-4xl font-bold text-slate-900">{time.hours}</div>
                  <div className="text-xs text-slate-600 mt-1">Hours</div>
                </div>
                <div className="text-3xl text-slate-400">:</div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-slate-900">{time.minutes}</div>
                  <div className="text-xs text-slate-600 mt-1">Minutes</div>
                </div>
                <div className="text-3xl text-slate-400">:</div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-slate-900">{time.seconds}</div>
                  <div className="text-xs text-slate-600 mt-1">Seconds</div>
                </div>
              </div>

              {/* Punch Button */}
              <div className="flex justify-center mb-4">
                {isRunning ? (
                  <Button
                    onClick={handlePunchOut}
                    className="bg-red-600 hover:bg-red-700 text-white px-8 py-6 text-lg"
                  >
                    Check Out
                  </Button>
                ) : (
                  <Button
                    onClick={handlePunchIn}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-6 text-lg"
                  >
                    Check In
                  </Button>
                )}
              </div>

              {/* Today's Summary */}
              {todayAttendance && (
                <div className="p-4 bg-slate-50 rounded-lg">
                  <p className="text-sm text-slate-600 mb-2">Today's Summary</p>
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <p className="text-xs text-slate-600">Sessions</p>
                      <p className="text-lg font-semibold text-slate-900">
                        {todayAttendance.sessions?.length || 0}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-600">Status</p>
                      <Badge className={
                        todayAttendance.status === 'present' ? 'bg-green-100 text-green-800' :
                        todayAttendance.status === 'half-day' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-slate-100 text-slate-800'
                      }>
                        {todayAttendance.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Task Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link href="/tasks">
              <Card className="border-0 shadow-md hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-sm font-medium text-slate-600">My Tasks</div>
                    <CheckSquare className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div className="flex items-end justify-between">
                    <div className="text-4xl font-bold text-slate-900">{taskStats.myTasks}</div>
                    <ArrowUpRight className="w-5 h-5 text-slate-400" />
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <p className="text-xs text-slate-600">Active tasks assigned to you</p>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link href="/tasks?status=in-progress">
              <Card className="border-0 shadow-md hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-sm font-medium text-slate-600">In Progress</div>
                    <Clock className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex items-end justify-between">
                    <div className="text-4xl font-bold text-slate-900">{taskStats.inProgress}</div>
                    <ArrowUpRight className="w-5 h-5 text-slate-400" />
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <p className="text-xs text-slate-600">Tasks you're currently working on</p>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link href="/tasks">
              <Card className="border-0 shadow-md hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-sm font-medium text-slate-600">Due Soon</div>
                    <CalendarIcon className="w-5 h-5 text-orange-600" />
                  </div>
                  <div className="flex items-end justify-between">
                    <div className="text-4xl font-bold text-slate-900">{taskStats.dueSoon}</div>
                    <ArrowUpRight className="w-5 h-5 text-slate-400" />
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <p className="text-xs text-slate-600">Due within next 7 days</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>

          {/* Recent Tasks */}
          <Card className="border-0 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Recent Tasks</CardTitle>
              <Link href="/tasks">
                <Button variant="ghost" size="sm">
                  View All
                  <ArrowUpRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {myTasks.length > 0 ? (
                <div className="space-y-3">
                  {myTasks.map((task: any) => (
                    <Link key={task._id} href={`/tasks/${task._id}`}>
                      <div className="p-3 border border-slate-200 rounded-lg hover:border-indigo-300 transition-colors cursor-pointer">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-slate-900 text-sm">{task.title}</h4>
                            <p className="text-xs text-slate-600 mt-1">
                              {task.clientId?.companyName || 'No client'}
                            </p>
                          </div>
                          <Badge className={
                            task.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                            task.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                            task.priority === 'medium' ? 'bg-blue-100 text-blue-800' :
                            'bg-slate-100 text-slate-800'
                          }>
                            {task.priority}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-xs text-slate-600">
                          <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                          <Badge variant="outline">{task.status}</Badge>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-center text-slate-500 py-8">No active tasks</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Leave Balance */}
        <div>
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="text-lg">Your Leave Balance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-slate-700">Casual Leave</span>
                  <span className="text-sm font-bold text-slate-900">
                    {leaveBalance.casual.total - leaveBalance.casual.used} / {leaveBalance.casual.total}
                  </span>
                </div>
                <div className="w-full bg-blue-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${((leaveBalance.casual.total - leaveBalance.casual.used) / leaveBalance.casual.total) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div className="p-3 bg-green-50 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-slate-700">Earned Leave</span>
                  <span className="text-sm font-bold text-slate-900">
                    {leaveBalance.earned.total - leaveBalance.earned.used} / {leaveBalance.earned.total}
                  </span>
                </div>
                <div className="w-full bg-green-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{ width: `${((leaveBalance.earned.total - leaveBalance.earned.used) / leaveBalance.earned.total) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div className="p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-slate-700">Sick Leave</span>
                  <span className="text-sm font-bold text-slate-900">
                    {leaveBalance.sick.total - leaveBalance.sick.used} / {leaveBalance.sick.total}
                  </span>
                </div>
                <div className="w-full bg-purple-200 rounded-full h-2">
                  <div
                    className="bg-purple-600 h-2 rounded-full"
                    style={{ width: `${((leaveBalance.sick.total - leaveBalance.sick.used) / leaveBalance.sick.total) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-slate-700">Bereavement Leave</span>
                  <span className="text-sm font-bold text-slate-900">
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

              <div className="p-3 bg-indigo-50 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-slate-700">Public Holidays</span>
                  <span className="text-sm font-bold text-slate-900">
                    {leaveBalance.publicHolidays.total - leaveBalance.publicHolidays.used} / {leaveBalance.publicHolidays.total}
                  </span>
                </div>
                <div className="w-full bg-indigo-200 rounded-full h-2">
                  <div
                    className="bg-indigo-600 h-2 rounded-full"
                    style={{ width: `${((leaveBalance.publicHolidays.total - leaveBalance.publicHolidays.used) / leaveBalance.publicHolidays.total) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div className="p-3 bg-amber-50 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-slate-700">Optional Holidays</span>
                  <span className="text-sm font-bold text-slate-900">
                    {leaveBalance.optionalHolidays.total - leaveBalance.optionalHolidays.used} / {leaveBalance.optionalHolidays.total}
                  </span>
                </div>
                <div className="w-full bg-amber-200 rounded-full h-2">
                  <div
                    className="bg-amber-600 h-2 rounded-full"
                    style={{ width: `${((leaveBalance.optionalHolidays.total - leaveBalance.optionalHolidays.used) / leaveBalance.optionalHolidays.total) * 100}%` }}
                  ></div>
                </div>
              </div>

              <Button
                variant="outline"
                className="w-full mt-4"
                onClick={() => router.push('/leaves')}
              >
                View Leaves Taken
              </Button>

              <Button
                className="w-full bg-indigo-600 hover:bg-indigo-700"
                onClick={() => router.push('/leaves')}
              >
                Apply Leave
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
