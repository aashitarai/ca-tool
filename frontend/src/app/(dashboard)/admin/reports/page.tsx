'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Download,
  FileText,
  BarChart3,
  Calendar,
  Users,
  TrendingUp,
  Clock,
} from 'lucide-react';
import { api } from '@/lib/api';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface ReportData {
  date: string;
  present: number;
  absent: number;
  onLeave: number;
  halfDay: number;
}

export default function AdminReportsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [reportData, setReportData] = useState<ReportData[]>([]);
  const [stats, setStats] = useState({
    totalEmployees: 0,
    avgAttendanceRate: 0,
    totalWorkedHours: 0,
    totalLeaves: 0,
  });

  useEffect(() => {
    fetchReportData();
  }, [startDate, endDate]);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/users');
      const users = response.data.data.users;

      // Generate date range
      const start = new Date(startDate);
      const end = new Date(endDate);
      const dateRange: Date[] = [];
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        dateRange.push(new Date(d));
      }

      // Calculate daily stats
      const dailyStats: ReportData[] = dateRange.map((date) => {
        const dateString = date.toISOString().split('T')[0];
        let present = 0;
        let absent = 0;
        let onLeave = 0;
        let halfDay = 0;

        users.forEach((user: any) => {
          const attendance = user.attendance?.find((att: any) => {
            if (!att.date) return false;
            try {
              const attDateString = new Date(att.date).toISOString().split('T')[0];
              return attDateString === dateString;
            } catch (e) {
              return false;
            }
          });

          if (attendance) {
            if (attendance.status === 'present') present++;
            else if (attendance.status === 'half-day') halfDay++;
            else if (attendance.status === 'on-leave') onLeave++;
          } else {
            absent++;
          }
        });

        return {
          date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          present,
          absent,
          onLeave,
          halfDay,
        };
      });

      setReportData(dailyStats);

      // Calculate overall stats
      const totalWorkedHours = users.reduce((sum: number, user: any) => {
        const userHours = user.attendance?.reduce(
          (userSum: number, att: any) => userSum + (att.totalWorkedMinutes || 0) / 60,
          0
        );
        return sum + (userHours || 0);
      }, 0);

      const totalLeaves = users.reduce((sum: number, user: any) => {
        return sum + (user.leaves?.filter((l: any) => l.status === 'approved').length || 0);
      }, 0);

      const avgAttendance = dailyStats.reduce((sum, day) => {
        const total = day.present + day.absent + day.onLeave + day.halfDay;
        return sum + (total > 0 ? (day.present + day.halfDay * 0.5) / total : 0);
      }, 0);

      setStats({
        totalEmployees: users.length,
        avgAttendanceRate: (avgAttendance / dailyStats.length) * 100,
        totalWorkedHours: totalWorkedHours,
        totalLeaves,
      });
    } catch (error) {
      console.error('Error fetching report data:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Present', 'Half Day', 'On Leave', 'Absent'];
    const rows = reportData.map((row) => [
      row.date,
      row.present,
      row.halfDay,
      row.onLeave,
      row.absent,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers, ...rows].map((e) => e.join(',')).join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `attendance_report_${startDate}_to_${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-slate-900">Reports & Analytics</h1>
        <p className="text-slate-600 mt-1">Generate and export attendance and performance reports</p>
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
              <Users className="w-8 h-8 text-indigo-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Avg Attendance</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.avgAttendanceRate.toFixed(1)}%
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Worked Hours</p>
                <p className="text-2xl font-bold text-blue-600">
                  {stats.totalWorkedHours.toFixed(0)}h
                </p>
              </div>
              <Clock className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Leaves</p>
                <p className="text-2xl font-bold text-orange-600">{stats.totalLeaves}</p>
              </div>
              <Calendar className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters & Export */}
      <Card className="mb-6 border-0 shadow-md">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Start Date
                </label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  End Date
                </label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={exportToCSV}>
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
              <Button className="bg-indigo-600 hover:bg-indigo-700">
                <FileText className="w-4 h-4 mr-2" />
                Export PDF
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <Tabs defaultValue="attendance" className="space-y-6">
        <TabsList>
          <TabsTrigger value="attendance">Attendance Trends</TabsTrigger>
          <TabsTrigger value="comparison">Comparison</TabsTrigger>
          <TabsTrigger value="summary">Summary</TabsTrigger>
        </TabsList>

        <TabsContent value="attendance">
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle>Daily Attendance Trend</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                  <p className="mt-4 text-slate-600">Loading report data...</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={reportData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="present"
                      stroke="#10b981"
                      strokeWidth={2}
                      name="Present"
                    />
                    <Line
                      type="monotone"
                      dataKey="halfDay"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      name="Half Day"
                    />
                    <Line
                      type="monotone"
                      dataKey="absent"
                      stroke="#ef4444"
                      strokeWidth={2}
                      name="Absent"
                    />
                    <Line
                      type="monotone"
                      dataKey="onLeave"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      name="On Leave"
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comparison">
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle>Status Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={reportData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="present" fill="#10b981" name="Present" />
                  <Bar dataKey="halfDay" fill="#f59e0b" name="Half Day" />
                  <Bar dataKey="onLeave" fill="#8b5cf6" name="On Leave" />
                  <Bar dataKey="absent" fill="#ef4444" name="Absent" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="summary">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle>Period Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <span className="font-medium text-slate-900">Total Present Days</span>
                    <span className="text-xl font-bold text-green-600">
                      {reportData.reduce((sum, day) => sum + day.present, 0)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                    <span className="font-medium text-slate-900">Total Half Days</span>
                    <span className="text-xl font-bold text-yellow-600">
                      {reportData.reduce((sum, day) => sum + day.halfDay, 0)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                    <span className="font-medium text-slate-900">Total Absent Days</span>
                    <span className="text-xl font-bold text-red-600">
                      {reportData.reduce((sum, day) => sum + day.absent, 0)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                    <span className="font-medium text-slate-900">Total Leave Days</span>
                    <span className="text-xl font-bold text-purple-600">
                      {reportData.reduce((sum, day) => sum + day.onLeave, 0)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle>Quick Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-slate-600 mb-2">Overall Attendance Rate</p>
                    <div className="w-full bg-slate-200 rounded-full h-3">
                      <div
                        className="bg-green-600 h-3 rounded-full"
                        style={{ width: `${stats.avgAttendanceRate}%` }}
                      ></div>
                    </div>
                    <p className="text-right text-sm font-medium text-slate-900 mt-1">
                      {stats.avgAttendanceRate.toFixed(1)}%
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200">
                    <p className="text-sm text-slate-600 mb-3">Report Period</p>
                    <p className="font-medium text-slate-900">
                      {new Date(startDate).toLocaleDateString()} -{' '}
                      {new Date(endDate).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      {reportData.length} days
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
}
