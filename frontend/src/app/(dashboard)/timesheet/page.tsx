'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChevronLeft, ChevronRight, Clock, Users } from 'lucide-react';
import axios from 'axios';

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  role: string;
}

interface TimeEntry {
  taskId: string;
  taskTitle: string;
  startTime: string;
  endTime: string;
  duration: number; // in minutes
  clientName?: string;
}

interface DayTimesheet {
  date: string;
  entries: TimeEntry[];
  totalHours: number;
  expectedHours: number;
}

export default function TimesheetPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [view, setView] = useState<'user' | 'team'>('user');
  const [timesheet, setTimesheet] = useState<DayTimesheet | null>(null);
  const [loading, setLoading] = useState(true);

  // Time slots from 7 AM to 10 PM
  const timeSlots = [
    '7:00 AM',
    '8:00 AM',
    '9:00 AM',
    '10:00 AM',
    '11:00 AM',
    '12:00 PM',
    '1:00 PM',
    '2:00 PM',
    '3:00 PM',
    '4:00 PM',
    '5:00 PM',
    '6:00 PM',
    '7:00 PM',
    '8:00 PM',
    '9:00 PM',
    '10:00 PM',
  ];

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) {
      const parsedUser = JSON.parse(user);
      setCurrentUser(parsedUser);
      // For now, showing empty timesheet - will be populated when backend adds timesheet tracking
      setTimesheet({
        date: selectedDate.toISOString(),
        entries: [],
        totalHours: 0,
        expectedHours: 8,
      });
      setLoading(false);
    }
  }, [selectedDate]);

  const isAdmin = () => {
    return currentUser?.role === 'admin' || currentUser?.role === 'partner';
  };

  const goToPreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setSelectedDate(newDate);
  };

  const goToNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    setSelectedDate(newDate);
  };

  const goToToday = () => {
    setSelectedDate(new Date());
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getDifferenceColor = () => {
    if (!timesheet) return 'text-slate-600';
    const diff = timesheet.totalHours - timesheet.expectedHours;
    if (diff > 0) return 'text-green-600';
    if (diff < 0) return 'text-red-600';
    return 'text-slate-600';
  };

  if (loading) {
    return (
      <DashboardLayout>
        <Card className="p-12">
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Tabs defaultValue="attendance">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">TimeSheet</h1>
            <p className="text-slate-600 mt-1">Track time spent on tasks and projects</p>
          </div>
          <TabsList>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="task">Task</TabsTrigger>
            <TabsTrigger value="timesheet">TimeSheet</TabsTrigger>
            <TabsTrigger value="sales">Sales</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="attendance">
          <Card className="p-12 text-center">
            <p className="text-slate-500">Switch to Attendance tab</p>
            <Button
              className="mt-4 bg-indigo-600 hover:bg-indigo-700"
              onClick={() => router.push('/attendance')}
            >
              Go to Attendance
            </Button>
          </Card>
        </TabsContent>

        <TabsContent value="task">
          <Card className="p-12 text-center">
            <p className="text-slate-500">Task view coming soon</p>
          </Card>
        </TabsContent>

        <TabsContent value="timesheet">
          {/* Date Navigation and Filters */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Button size="sm" variant="outline" onClick={goToToday}>
                Today
              </Button>
              <div className="flex items-center gap-2">
                <Button size="icon" variant="outline" onClick={goToPreviousDay}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-sm font-medium text-slate-900 min-w-[140px] text-center">
                  {formatDate(selectedDate)}
                </span>
                <Button size="icon" variant="outline" onClick={goToNextDay}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {isAdmin() && (
                <>
                  <select
                    className="flex h-9 rounded-md border border-slate-200 bg-white px-3 py-1 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2"
                    value="all"
                  >
                    <option value="all">All Users</option>
                  </select>
                  <select
                    className="flex h-9 rounded-md border border-slate-200 bg-white px-3 py-1 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2"
                    value="user"
                    onChange={(e) => setView(e.target.value as 'user' | 'team')}
                  >
                    <option value="user">Team View</option>
                  </select>
                </>
              )}
            </div>
          </div>

          {/* Time Summary */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-600 mb-1">Expected</p>
                  <p className="text-2xl font-semibold text-slate-900">
                    {timesheet?.expectedHours.toFixed(2) || '00:00'}
                  </p>
                </div>
                <Clock className="w-8 h-8 text-blue-600" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-600 mb-1">Total</p>
                  <p className="text-2xl font-semibold text-slate-900">
                    {timesheet?.totalHours.toFixed(2) || '00:00'}
                  </p>
                </div>
                <Clock className="w-8 h-8 text-green-600" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-600 mb-1">Difference</p>
                  <p className={`text-2xl font-semibold ${getDifferenceColor()}`}>
                    {timesheet
                      ? (timesheet.totalHours - timesheet.expectedHours >= 0 ? '+' : '') +
                        (timesheet.totalHours - timesheet.expectedHours).toFixed(2)
                      : '+00:00'}
                  </p>
                </div>
                <Clock className="w-8 h-8 text-slate-400" />
              </div>
            </Card>
          </div>

          {/* Timesheet Grid */}
          <Card className="p-6">
            <div className="relative">
              {/* Time Slots */}
              <div className="space-y-0 border border-slate-200 rounded-lg overflow-hidden">
                {timeSlots.map((slot, index) => (
                  <div
                    key={slot}
                    className={`flex items-center border-b border-slate-200 last:border-b-0 hover:bg-slate-50 transition-colors ${
                      index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'
                    }`}
                  >
                    <div className="w-24 px-4 py-3 border-r border-slate-200 flex-shrink-0">
                      <span className="text-sm font-medium text-slate-900">{slot}</span>
                    </div>
                    <div className="flex-1 min-h-[48px] px-4 py-2 relative">
                      {/* Time entries would appear here */}
                      {timesheet?.entries
                        .filter((entry) => {
                          const entryHour = new Date(entry.startTime).getHours();
                          const slotHour = index + 7; // Starting from 7 AM
                          return entryHour === slotHour;
                        })
                        .map((entry, idx) => (
                          <div
                            key={idx}
                            className="inline-block px-3 py-1 bg-indigo-100 text-indigo-800 rounded text-xs font-medium mr-2"
                          >
                            {entry.taskTitle} ({entry.duration}m)
                          </div>
                        ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Empty State */}
              {timesheet?.entries.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="text-center">
                    <Clock className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                    <p className="text-slate-500 text-sm">No time entries for this day</p>
                    <p className="text-slate-400 text-xs mt-1">
                      Start tracking time on your tasks to see them here
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Instructions */}
          <Card className="p-4 mt-6 bg-blue-50 border-blue-200">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-blue-900 mb-1">
                  How to track time in tasks?
                </h4>
                <p className="text-sm text-blue-800">
                  Go to any task and use the "Start Timer" button to begin tracking time. The time
                  spent will automatically appear in your timesheet. You can also manually add time
                  entries for tasks.
                </p>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="sales">
          <Card className="p-12 text-center">
            <p className="text-slate-500">Sales view coming soon</p>
          </Card>
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
}
