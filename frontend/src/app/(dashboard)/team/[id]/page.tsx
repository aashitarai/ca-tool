'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Mail,
  Phone,
  Briefcase,
  Calendar,
  MapPin,
  Edit,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileText,
} from 'lucide-react';
import axios from 'axios';
import { ApplyLeaveForm } from '@/components/employees/apply-leave-form';

interface User {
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
  address?: string;
  emergencyContact?: {
    name: string;
    relation: string;
    phone: string;
  };
  leaveBalance: {
    casual: number;
    sick: number;
    earned: number;
  };
  attendance: Array<{
    _id: string;
    checkIn: string;
    checkOut?: string;
    geoLocation?: {
      latitude: number;
      longitude: number;
    };
  }>;
  leaves: Array<{
    _id: string;
    type: string;
    from: string;
    to: string;
    days: number;
    reason: string;
    status: string;
    reviewedBy?: {
      firstName: string;
      lastName: string;
    };
    reviewedAt?: string;
  }>;
}

interface Task {
  _id: string;
  taskId: string;
  title: string;
  status: string;
  priority: string;
  dueDate: string;
  estimatedHours?: number;
  clientId?: {
    companyName: string;
  };
}

interface WorkloadStats {
  total: number;
  overdue: number;
  highPriority: number;
  dueSoon: number;
  estimatedHours: number;
}

export default function EmployeeDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const userId = params.id as string;

  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [workloadStats, setWorkloadStats] = useState<WorkloadStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchUserDetails();
    fetchUserTasks();
  }, [userId]);

  const fetchUserDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }

      const response = await axios.get(`http://localhost:5000/api/v1/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUser(response.data.data.user);
    } catch (error) {
      console.error('Error fetching user details:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserTasks = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/v1/users/${userId}/load`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setTasks(response.data.data.tasks);
      setWorkloadStats(response.data.data.stats);
    } catch (error) {
      console.error('Error fetching user tasks:', error);
    }
  };

  const handleCheckIn = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `http://localhost:5000/api/v1/users/${userId}/attendance/check-in`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Checked in successfully!');
      fetchUserDetails();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error checking in');
    }
  };

  const handleCheckOut = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `http://localhost:5000/api/v1/users/${userId}/attendance/check-out`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Checked out successfully!');
      fetchUserDetails();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error checking out');
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-purple-100 text-purple-800';
      case 'partner':
        return 'bg-blue-100 text-blue-800';
      case 'manager':
        return 'bg-indigo-100 text-indigo-800';
      case 'senior':
        return 'bg-green-100 text-green-800';
      case 'junior':
        return 'bg-yellow-100 text-yellow-800';
      case 'intern':
        return 'bg-slate-100 text-slate-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-red-100 text-red-800';
      case 'on-leave':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'medium':
        return 'bg-blue-100 text-blue-800';
      case 'low':
        return 'bg-slate-100 text-slate-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const getTaskStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800';
      case 'sent-for-review':
        return 'bg-purple-100 text-purple-800';
      case 'request-changes':
        return 'bg-orange-100 text-orange-800';
      case 'on-hold':
        return 'bg-yellow-100 text-yellow-800';
      case 'overdue':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-slate-100 text-slate-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const getLeaveStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const checkTodayAttendance = () => {
    if (!user) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return user.attendance.find((att) => {
      const attDate = new Date(att.checkIn);
      attDate.setHours(0, 0, 0, 0);
      return attDate.getTime() === today.getTime();
    });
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

  if (!user) {
    return (
      <DashboardLayout>
        <Card className="p-12 text-center">
          <p className="text-slate-500">Employee not found</p>
        </Card>
      </DashboardLayout>
    );
  }

  const todayAttendance = checkTodayAttendance();

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center">
            <span className="text-2xl font-semibold text-indigo-600">
              {user.firstName[0]}
              {user.lastName[0]}
            </span>
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              {user.firstName} {user.lastName}
            </h1>
            <p className="text-slate-600 mt-1">{user.designation}</p>
            <div className="flex items-center gap-2 mt-2">
              <Badge className={getRoleColor(user.role)} variant="secondary">
                {user.role}
              </Badge>
              <Badge className={getStatusColor(user.status)} variant="secondary">
                {user.status}
              </Badge>
            </div>
          </div>
        </div>
        <Button variant="outline">
          <Edit className="w-4 h-4 mr-2" />
          Edit Profile
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Active Tasks</p>
              <p className="text-2xl font-semibold text-slate-900 mt-1">
                {workloadStats?.total || 0}
              </p>
            </div>
            <FileText className="w-8 h-8 text-indigo-600" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Overdue Tasks</p>
              <p className="text-2xl font-semibold text-red-600 mt-1">
                {workloadStats?.overdue || 0}
              </p>
            </div>
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Estimated Hours</p>
              <p className="text-2xl font-semibold text-slate-900 mt-1">
                {workloadStats?.estimatedHours || 0}h
              </p>
            </div>
            <Clock className="w-8 h-8 text-blue-600" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Today's Status</p>
              <p className="text-sm font-medium text-slate-900 mt-1">
                {todayAttendance
                  ? todayAttendance.checkOut
                    ? 'Checked Out'
                    : 'Checked In'
                  : 'Not Checked In'}
              </p>
            </div>
            {todayAttendance ? (
              todayAttendance.checkOut ? (
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              ) : (
                <Clock className="w-8 h-8 text-blue-600" />
              )
            ) : (
              <XCircle className="w-8 h-8 text-slate-400" />
            )}
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="leaves">Leaves</TabsTrigger>
          <TabsTrigger value="tasks">
            Tasks
            {tasks.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {tasks.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">
                Personal Information
              </h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-600">Email</p>
                    <p className="text-sm font-medium text-slate-900">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-600">Phone</p>
                    <p className="text-sm font-medium text-slate-900">{user.phone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Briefcase className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-600">Department</p>
                    <p className="text-sm font-medium text-slate-900">{user.department}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-600">Joining Date</p>
                    <p className="text-sm font-medium text-slate-900">
                      {new Date(user.joiningDate).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
                {user.address && (
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-slate-400" />
                    <div>
                      <p className="text-sm text-slate-600">Address</p>
                      <p className="text-sm font-medium text-slate-900">{user.address}</p>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Leave Balance</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm font-medium text-slate-900">Casual Leave</span>
                  <span className="text-lg font-semibold text-blue-600">
                    {user.leaveBalance.casual} days
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <span className="text-sm font-medium text-slate-900">Sick Leave</span>
                  <span className="text-lg font-semibold text-orange-600">
                    {user.leaveBalance.sick} days
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <span className="text-sm font-medium text-slate-900">Earned Leave</span>
                  <span className="text-lg font-semibold text-green-600">
                    {user.leaveBalance.earned} days
                  </span>
                </div>
              </div>
            </Card>

            {user.emergencyContact && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">
                  Emergency Contact
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-slate-600">Name</p>
                    <p className="text-sm font-medium text-slate-900">
                      {user.emergencyContact.name}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Relation</p>
                    <p className="text-sm font-medium text-slate-900">
                      {user.emergencyContact.relation}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Phone</p>
                    <p className="text-sm font-medium text-slate-900">
                      {user.emergencyContact.phone}
                    </p>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Attendance Tab */}
        <TabsContent value="attendance">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-slate-900">Attendance Records</h3>
              <div className="flex gap-2">
                {!todayAttendance ? (
                  <Button onClick={handleCheckIn} className="bg-green-600 hover:bg-green-700">
                    <Clock className="w-4 h-4 mr-2" />
                    Check In
                  </Button>
                ) : !todayAttendance.checkOut ? (
                  <Button onClick={handleCheckOut} className="bg-red-600 hover:bg-red-700">
                    <Clock className="w-4 h-4 mr-2" />
                    Check Out
                  </Button>
                ) : (
                  <Badge className="bg-green-100 text-green-800">Completed for today</Badge>
                )}
              </div>
            </div>

            {user.attendance.length === 0 ? (
              <p className="text-center text-slate-500 py-8">No attendance records found</p>
            ) : (
              <div className="space-y-3">
                {user.attendance
                  .slice()
                  .reverse()
                  .slice(0, 30)
                  .map((att) => (
                    <div
                      key={att._id}
                      className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                          <Calendar className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900">
                            {new Date(att.checkIn).toLocaleDateString('en-IN', {
                              weekday: 'long',
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </p>
                          <div className="flex items-center gap-4 mt-1">
                            <span className="text-xs text-slate-600">
                              In: {new Date(att.checkIn).toLocaleTimeString('en-IN')}
                            </span>
                            {att.checkOut && (
                              <span className="text-xs text-slate-600">
                                Out: {new Date(att.checkOut).toLocaleTimeString('en-IN')}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      {att.checkOut ? (
                        <Badge className="bg-green-100 text-green-800">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Completed
                        </Badge>
                      ) : (
                        <Badge className="bg-blue-100 text-blue-800">
                          <Clock className="w-3 h-3 mr-1" />
                          In Progress
                        </Badge>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </Card>
        </TabsContent>

        {/* Leaves Tab */}
        <TabsContent value="leaves">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-slate-900">Leave Applications</h3>
              <ApplyLeaveForm
                userId={userId}
                leaveBalance={user.leaveBalance}
                onSuccess={fetchUserDetails}
              />
            </div>

            {user.leaves.length === 0 ? (
              <p className="text-center text-slate-500 py-8">No leave applications found</p>
            ) : (
              <div className="space-y-3">
                {user.leaves
                  .slice()
                  .reverse()
                  .map((leave) => (
                    <div
                      key={leave._id}
                      className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium text-slate-900 capitalize">
                              {leave.type} Leave
                            </h4>
                            <Badge className={getLeaveStatusColor(leave.status)}>
                              {leave.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-600">
                            {new Date(leave.from).toLocaleDateString('en-IN')} -{' '}
                            {new Date(leave.to).toLocaleDateString('en-IN')}
                          </p>
                          <p className="text-sm text-slate-600 mt-1">
                            Duration: {leave.days} day{leave.days > 1 ? 's' : ''}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm text-slate-700 mt-2">
                        <span className="font-medium">Reason:</span> {leave.reason}
                      </p>
                      {leave.reviewedBy && (
                        <p className="text-xs text-slate-500 mt-2">
                          Reviewed by {leave.reviewedBy.firstName} {leave.reviewedBy.lastName} on{' '}
                          {new Date(leave.reviewedAt!).toLocaleDateString('en-IN')}
                        </p>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </Card>
        </TabsContent>

        {/* Tasks Tab */}
        <TabsContent value="tasks">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-6">Assigned Tasks</h3>

            {tasks.length === 0 ? (
              <p className="text-center text-slate-500 py-8">No tasks assigned</p>
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div
                    key={task._id}
                    className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
                    onClick={() => router.push(`/tasks/${task._id}`)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-mono text-slate-500">{task.taskId}</span>
                          <Badge className={getPriorityColor(task.priority)} variant="secondary">
                            {task.priority}
                          </Badge>
                          <Badge className={getTaskStatusColor(task.status)} variant="secondary">
                            {task.status}
                          </Badge>
                        </div>
                        <h4 className="font-medium text-slate-900">{task.title}</h4>
                        {task.clientId && (
                          <p className="text-sm text-slate-600 mt-1">
                            Client: {task.clientId.companyName}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-600 mt-2">
                      <span>
                        Due: {new Date(task.dueDate).toLocaleDateString('en-IN')}
                      </span>
                      {task.estimatedHours && <span>{task.estimatedHours}h estimated</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
}
