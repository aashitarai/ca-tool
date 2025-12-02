'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AtSign,
  FileText,
  Receipt,
  Certificate,
  FileCheck,
  Calendar,
  DollarSign,
  CheckCircle2,
  XCircle,
  Eye,
  AlertTriangle,
} from 'lucide-react';
import axios from 'axios';

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  role: string;
}

interface Leave {
  _id: string;
  type: string;
  from: string;
  to: string;
  days: number;
  reason: string;
  status: string;
  userId: {
    _id: string;
    firstName: string;
    lastName: string;
    designation: string;
  };
  appliedAt: string;
}

interface Task {
  _id: string;
  taskId: string;
  title: string;
  status: string;
  priority: string;
  clientId?: {
    companyName: string;
  };
  assignedTo: Array<{
    firstName: string;
    lastName: string;
  }>;
  updatedAt: string;
}

interface Client {
  _id: string;
  companyName: string;
  dsc: Array<{
    _id: string;
    holderName: string;
    expiryDate: string;
    status: string;
  }>;
  licenses: Array<{
    _id: string;
    licenseType: string;
    expiryDate: string;
    status: string;
  }>;
}

export default function ActionCenterPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [pendingLeaves, setPendingLeaves] = useState<Leave[]>([]);
  const [reviewTasks, setReviewTasks] = useState<Task[]>([]);
  const [expiredDSC, setExpiredDSC] = useState<any[]>([]);
  const [expiredLicenses, setExpiredLicenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) {
      const parsedUser = JSON.parse(user);
      setCurrentUser(parsedUser);

      if (parsedUser.role === 'admin' || parsedUser.role === 'partner') {
        fetchActionItems();
      } else {
        router.push('/dashboard');
      }
    }
  }, []);

  const fetchActionItems = async () => {
    try {
      const token = localStorage.getItem('token');

      // Fetch all users with their leaves
      const usersResponse = await axios.get('http://localhost:5000/api/v1/users', {
        headers: { Authorization: `Bearer ${token}` },
        params: { limit: 100 },
      });

      // Extract pending leaves from all users
      const allLeaves: Leave[] = [];
      usersResponse.data.data.users.forEach((user: any) => {
        if (user.leaves && user.leaves.length > 0) {
          user.leaves.forEach((leave: any) => {
            if (leave.status === 'pending') {
              allLeaves.push({
                ...leave,
                userId: {
                  _id: user._id,
                  firstName: user.firstName,
                  lastName: user.lastName,
                  designation: user.designation,
                },
              });
            }
          });
        }
      });
      setPendingLeaves(allLeaves);

      // Fetch tasks in review
      const tasksResponse = await axios.get('http://localhost:5000/api/v1/tasks', {
        headers: { Authorization: `Bearer ${token}` },
        params: { status: 'sent-for-review', limit: 100 },
      });
      setReviewTasks(tasksResponse.data.data.tasks);

      // Fetch clients to check expired DSC and licenses
      const clientsResponse = await axios.get('http://localhost:5000/api/v1/clients', {
        headers: { Authorization: `Bearer ${token}` },
        params: { limit: 1000 },
      });

      const clients = clientsResponse.data.data.clients;
      const now = new Date();
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(now.getDate() + 30);

      const expDSC: any[] = [];
      const expLicenses: any[] = [];

      clients.forEach((client: Client) => {
        // Check DSC
        if (client.dsc && client.dsc.length > 0) {
          client.dsc.forEach((dsc) => {
            const expiryDate = new Date(dsc.expiryDate);
            if (expiryDate <= thirtyDaysFromNow) {
              expDSC.push({
                ...dsc,
                clientId: client._id,
                clientName: client.companyName,
              });
            }
          });
        }

        // Check Licenses
        if (client.licenses && client.licenses.length > 0) {
          client.licenses.forEach((license) => {
            const expiryDate = new Date(license.expiryDate);
            if (expiryDate <= thirtyDaysFromNow) {
              expLicenses.push({
                ...license,
                clientId: client._id,
                clientName: client.companyName,
              });
            }
          });
        }
      });

      setExpiredDSC(expDSC);
      setExpiredLicenses(expLicenses);
    } catch (error) {
      console.error('Error fetching action items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveAction = async (leaveId: string, userId: string, action: 'approved' | 'rejected') => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/v1/users/leaves/${leaveId}`,
        { status: action },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(`Leave ${action} successfully!`);
      fetchActionItems();
    } catch (error: any) {
      alert(error.response?.data?.message || `Error ${action}ing leave`);
    }
  };

  const getLeaveTypeColor = (type: string) => {
    switch (type) {
      case 'casual':
        return 'bg-blue-100 text-blue-800';
      case 'sick':
        return 'bg-orange-100 text-orange-800';
      case 'earned':
        return 'bg-green-100 text-green-800';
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

  const getDaysUntilExpiry = (expiryDate: string) => {
    const now = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getExpiryBadge = (expiryDate: string) => {
    const days = getDaysUntilExpiry(expiryDate);
    if (days < 0) {
      return <Badge className="bg-red-100 text-red-800">Expired {Math.abs(days)} days ago</Badge>;
    } else if (days === 0) {
      return <Badge className="bg-red-100 text-red-800">Expires today</Badge>;
    } else if (days <= 7) {
      return <Badge className="bg-red-100 text-red-800">Expires in {days} days</Badge>;
    } else if (days <= 30) {
      return <Badge className="bg-orange-100 text-orange-800">Expires in {days} days</Badge>;
    } else {
      return <Badge className="bg-green-100 text-green-800">Valid</Badge>;
    }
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
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Action Center</h1>
        <p className="text-slate-600 mt-1">Manage approvals and important actions</p>
      </div>

      <Tabs defaultValue="mentions">
        <TabsList className="mb-6">
          <TabsTrigger value="mentions">@Mentions</TabsTrigger>
          <TabsTrigger value="tasks-review">
            Tasks in Review
            {reviewTasks.length > 0 && (
              <Badge variant="secondary" className="ml-2 bg-indigo-100 text-indigo-800">
                {reviewTasks.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="unpaid-invoice">Unpaid Invoice</TabsTrigger>
          <TabsTrigger value="expired-dsc">
            Expired DSC
            {expiredDSC.length > 0 && (
              <Badge variant="secondary" className="ml-2 bg-red-100 text-red-800">
                {expiredDSC.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="expired-license">
            Expired License
            {expiredLicenses.length > 0 && (
              <Badge variant="secondary" className="ml-2 bg-orange-100 text-orange-800">
                {expiredLicenses.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="leave-approvals">
            Leave Approvals
            {pendingLeaves.length > 0 && (
              <Badge variant="secondary" className="ml-2 bg-yellow-100 text-yellow-800">
                {pendingLeaves.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="reimbursement">Reimbursement</TabsTrigger>
        </TabsList>

        {/* @Mentions Tab */}
        <TabsContent value="mentions">
          <Card className="p-12">
            <div className="text-center">
              <AtSign className="w-16 h-16 text-indigo-200 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No @Mentions Yet!</h3>
              <p className="text-slate-600 max-w-md mx-auto">
                There are currently no @mentions across any modules. When team members mention you in
                leads, clients, service, tasks, and dsc register, they'll appear here for quick action.
              </p>
            </div>
          </Card>
        </TabsContent>

        {/* Tasks in Review Tab */}
        <TabsContent value="tasks-review">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Tasks Sent for Review</h3>
            {reviewTasks.length === 0 ? (
              <p className="text-center text-slate-500 py-8">No tasks in review</p>
            ) : (
              <div className="space-y-3">
                {reviewTasks.map((task) => (
                  <div
                    key={task._id}
                    className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                    onClick={() => router.push(`/tasks/${task._id}`)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-mono text-slate-500">{task.taskId}</span>
                          <Badge className={getPriorityColor(task.priority)} variant="secondary">
                            {task.priority}
                          </Badge>
                        </div>
                        <h4 className="font-medium text-slate-900 mb-1">{task.title}</h4>
                        {task.clientId && (
                          <p className="text-sm text-slate-600">Client: {task.clientId.companyName}</p>
                        )}
                        <p className="text-xs text-slate-500 mt-2">
                          Assigned to:{' '}
                          {task.assignedTo.map((u) => `${u.firstName} ${u.lastName}`).join(', ')}
                        </p>
                      </div>
                      <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700">
                        <Eye className="w-4 h-4 mr-2" />
                        Review
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>

        {/* Unpaid Invoice Tab */}
        <TabsContent value="unpaid-invoice">
          <Card className="p-12">
            <div className="text-center">
              <Receipt className="w-16 h-16 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-500">No unpaid invoices</p>
            </div>
          </Card>
        </TabsContent>

        {/* Expired DSC Tab */}
        <TabsContent value="expired-dsc">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              DSC Expiring Soon or Expired
            </h3>
            {expiredDSC.length === 0 ? (
              <p className="text-center text-slate-500 py-8">No expired or expiring DSC</p>
            ) : (
              <div className="space-y-3">
                {expiredDSC.map((dsc) => (
                  <div
                    key={dsc._id}
                    className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Certificate className="w-5 h-5 text-indigo-600" />
                          <h4 className="font-medium text-slate-900">{dsc.holderName}</h4>
                          {getExpiryBadge(dsc.expiryDate)}
                        </div>
                        <p className="text-sm text-slate-600">Client: {dsc.clientName}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          Expiry Date:{' '}
                          {new Date(dsc.expiryDate).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => router.push(`/clients/${dsc.clientId}`)}
                      >
                        View Client
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>

        {/* Expired License Tab */}
        <TabsContent value="expired-license">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Licenses Expiring Soon or Expired
            </h3>
            {expiredLicenses.length === 0 ? (
              <p className="text-center text-slate-500 py-8">No expired or expiring licenses</p>
            ) : (
              <div className="space-y-3">
                {expiredLicenses.map((license) => (
                  <div
                    key={license._id}
                    className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <FileCheck className="w-5 h-5 text-indigo-600" />
                          <h4 className="font-medium text-slate-900">{license.licenseType}</h4>
                          {getExpiryBadge(license.expiryDate)}
                        </div>
                        <p className="text-sm text-slate-600">Client: {license.clientName}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          Expiry Date:{' '}
                          {new Date(license.expiryDate).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => router.push(`/clients/${license.clientId}`)}
                      >
                        View Client
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>

        {/* Leave Approvals Tab */}
        <TabsContent value="leave-approvals">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Pending Leave Approvals</h3>
            {pendingLeaves.length === 0 ? (
              <p className="text-center text-slate-500 py-8">No pending leave approvals</p>
            ) : (
              <div className="space-y-3">
                {pendingLeaves.map((leave) => (
                  <div
                    key={leave._id}
                    className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                            <span className="text-sm font-medium text-indigo-600">
                              {leave.userId.firstName[0]}
                              {leave.userId.lastName[0]}
                            </span>
                          </div>
                          <div>
                            <h4 className="font-medium text-slate-900">
                              {leave.userId.firstName} {leave.userId.lastName}
                            </h4>
                            <p className="text-xs text-slate-500">{leave.userId.designation}</p>
                          </div>
                          <Badge className={getLeaveTypeColor(leave.type)} variant="secondary">
                            {leave.type}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-3">
                          <div>
                            <p className="text-xs text-slate-600">From</p>
                            <p className="text-sm font-medium text-slate-900">
                              {new Date(leave.from).toLocaleDateString('en-IN')}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-600">To</p>
                            <p className="text-sm font-medium text-slate-900">
                              {new Date(leave.to).toLocaleDateString('en-IN')}
                            </p>
                          </div>
                        </div>
                        <p className="text-sm text-slate-700 mt-2">
                          <span className="font-medium">Duration:</span> {leave.days} day
                          {leave.days > 1 ? 's' : ''}
                        </p>
                        <p className="text-sm text-slate-700 mt-2">
                          <span className="font-medium">Reason:</span> {leave.reason}
                        </p>
                        <p className="text-xs text-slate-500 mt-2">
                          Applied:{' '}
                          {new Date(leave.appliedAt || leave.from).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2 pt-3 border-t">
                      <Button
                        size="sm"
                        onClick={() => handleLeaveAction(leave._id, leave.userId._id, 'approved')}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleLeaveAction(leave._id, leave.userId._id, 'rejected')}
                        variant="outline"
                        className="border-red-300 text-red-600 hover:bg-red-50"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>

        {/* Reimbursement Tab */}
        <TabsContent value="reimbursement">
          <Card className="p-12">
            <div className="text-center">
              <DollarSign className="w-16 h-16 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-500">No pending reimbursements</p>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
}
