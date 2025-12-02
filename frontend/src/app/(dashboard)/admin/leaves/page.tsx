'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Search,
  Filter,
  Edit,
  Users,
} from 'lucide-react';
import { api } from '@/lib/api';

interface Leave {
  _id: string;
  userId: string;
  userName: string;
  userEmail: string;
  type: string;
  from: string;
  to: string;
  days: number;
  reason: string;
  status: string;
  appliedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

interface LeaveBalanceType {
  used: number;
  total: number;
}

interface Employee {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  department: string;
  leaveBalance: {
    casual: LeaveBalanceType;
    earned: LeaveBalanceType;
    sick: LeaveBalanceType;
    bereavement: LeaveBalanceType;
    publicHolidays: LeaveBalanceType;
    optionalHolidays: LeaveBalanceType;
  };
}

export default function LeavesPage() {
  const router = useRouter();
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [search, setSearch] = useState('');
  const [selectedLeave, setSelectedLeave] = useState<Leave | null>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [showAllocationModal, setShowAllocationModal] = useState(false);
  const [allocationForm, setAllocationForm] = useState({
    casual: 8,
    earned: 8.75,
    sick: 12,
    bereavement: 3,
    publicHolidays: 6,
    optionalHolidays: 4,
  });
  const [submittingAllocation, setSubmittingAllocation] = useState(false);

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      // Fetch all users and their leaves
      const response = await api.get('/users');
      const users = response.data.data.users;

      // Store employees for allocation management
      setEmployees(users);

      // Extract all leaves from all users
      const allLeaves: Leave[] = [];
      users.forEach((user: any) => {
        if (user.leaves && user.leaves.length > 0) {
          user.leaves.forEach((leave: any) => {
            allLeaves.push({
              ...leave,
              userId: user._id,
              userName: `${user.firstName} ${user.lastName}`,
              userEmail: user.email,
            });
          });
        }
      });

      setLeaves(allLeaves.sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime()));
    } catch (error) {
      console.error('Error fetching leaves:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveReject = async (leaveId: string, userId: string, status: 'approved' | 'rejected') => {
    try {
      await api.put(`/users/leaves/${leaveId}`, {
        userId,
        status,
      });

      alert(`Leave ${status} successfully!`);
      fetchLeaves();
      setSelectedLeave(null);
    } catch (error: any) {
      console.error('Error updating leave:', error);
      alert(error.response?.data?.message || `Failed to ${status} leave`);
    }
  };

  const handleEditAllocation = (employee: Employee) => {
    setSelectedEmployee(employee);
    setAllocationForm({
      casual: employee.leaveBalance.casual.total,
      earned: employee.leaveBalance.earned.total,
      sick: employee.leaveBalance.sick.total,
      bereavement: employee.leaveBalance.bereavement.total,
      publicHolidays: employee.leaveBalance.publicHolidays.total,
      optionalHolidays: employee.leaveBalance.optionalHolidays.total,
    });
    setShowAllocationModal(true);
  };

  const handleUpdateAllocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;

    try {
      setSubmittingAllocation(true);
      await api.put(`/users/${selectedEmployee._id}/leave-balance`, {
        leaveBalance: {
          casual: { total: allocationForm.casual },
          earned: { total: allocationForm.earned },
          sick: { total: allocationForm.sick },
          bereavement: { total: allocationForm.bereavement },
          publicHolidays: { total: allocationForm.publicHolidays },
          optionalHolidays: { total: allocationForm.optionalHolidays },
        },
      });

      alert('Leave allocation updated successfully!');
      setShowAllocationModal(false);
      setSelectedEmployee(null);
      fetchLeaves();
    } catch (error: any) {
      console.error('Error updating leave allocation:', error);
      alert(error.response?.data?.message || 'Failed to update leave allocation');
    } finally {
      setSubmittingAllocation(false);
    }
  };

  const filteredLeaves = leaves.filter((leave) => {
    const matchesStatus = activeTab === 'all' || leave.status === activeTab;
    const matchesSearch =
      leave.userName?.toLowerCase().includes(search.toLowerCase()) ||
      leave.reason?.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-700 hover:bg-green-100';
      case 'rejected':
        return 'bg-red-100 text-red-700 hover:bg-red-100';
      case 'pending':
        return 'bg-orange-100 text-orange-700 hover:bg-orange-100';
      default:
        return 'bg-slate-100 text-slate-700 hover:bg-slate-100';
    }
  };

  const getLeaveTypeColor = (type: string) => {
    switch (type) {
      case 'casual':
        return 'bg-blue-100 text-blue-700 hover:bg-blue-100';
      case 'sick':
        return 'bg-red-100 text-red-700 hover:bg-red-100';
      case 'paid':
        return 'bg-green-100 text-green-700 hover:bg-green-100';
      case 'unpaid':
        return 'bg-slate-100 text-slate-700 hover:bg-slate-100';
      default:
        return 'bg-slate-100 text-slate-700 hover:bg-slate-100';
    }
  };

  const pendingCount = leaves.filter((l) => l.status === 'pending').length;
  const approvedCount = leaves.filter((l) => l.status === 'approved').length;
  const rejectedCount = leaves.filter((l) => l.status === 'rejected').length;

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-slate-900">Leave Management</h1>
        <p className="text-slate-600 mt-1">Review and approve employee leave requests</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Requests</p>
                <p className="text-2xl font-bold text-slate-900">{leaves.length}</p>
              </div>
              <Calendar className="w-8 h-8 text-slate-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Pending</p>
                <p className="text-2xl font-bold text-orange-600">{pendingCount}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Approved</p>
                <p className="text-2xl font-bold text-green-600">{approvedCount}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Rejected</p>
                <p className="text-2xl font-bold text-red-600">{rejectedCount}</p>
              </div>
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Card className="border-0 shadow-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Leave Requests</CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Search by name or reason..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="pending">Pending ({pendingCount})</TabsTrigger>
              <TabsTrigger value="approved">Approved ({approvedCount})</TabsTrigger>
              <TabsTrigger value="rejected">Rejected ({rejectedCount})</TabsTrigger>
              <TabsTrigger value="all">All ({leaves.length})</TabsTrigger>
              <TabsTrigger value="allocations">
                <Users className="w-4 h-4 mr-2" />
                Allocations
              </TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab}>
              {loading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                  <p className="mt-4 text-slate-600">Loading leaves...</p>
                </div>
              ) : filteredLeaves.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600">No leave requests found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredLeaves.map((leave) => (
                    <div
                      key={leave._id}
                      className="border border-slate-200 rounded-lg p-4 hover:border-indigo-300 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-medium">
                              {leave.userName.split(' ').map((n) => n[0]).join('')}
                            </div>
                            <div>
                              <p className="font-medium text-slate-900">{leave.userName}</p>
                              <p className="text-sm text-slate-600">{leave.userEmail}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
                            <div>
                              <p className="text-xs text-slate-500">Leave Type</p>
                              <Badge className={getLeaveTypeColor(leave.type)}>
                                {leave.type.charAt(0).toUpperCase() + leave.type.slice(1)}
                              </Badge>
                            </div>

                            <div>
                              <p className="text-xs text-slate-500">Duration</p>
                              <p className="text-sm font-medium text-slate-900">
                                {new Date(leave.from).toLocaleDateString()} - {new Date(leave.to).toLocaleDateString()}
                              </p>
                              <p className="text-xs text-slate-600">{leave.days} day(s)</p>
                            </div>

                            <div>
                              <p className="text-xs text-slate-500">Applied On</p>
                              <p className="text-sm font-medium text-slate-900">
                                {new Date(leave.appliedAt).toLocaleDateString()}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-slate-500">Status</p>
                              <Badge className={getStatusColor(leave.status)}>
                                {leave.status.toUpperCase()}
                              </Badge>
                            </div>
                          </div>

                          <div className="mt-4">
                            <p className="text-xs text-slate-500 mb-1">Reason</p>
                            <p className="text-sm text-slate-700">{leave.reason}</p>
                          </div>
                        </div>

                        {leave.status === 'pending' && (
                          <div className="flex gap-2 ml-4">
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => handleApproveReject(leave._id, leave.userId, 'approved')}
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-red-300 text-red-600 hover:bg-red-50"
                              onClick={() => handleApproveReject(leave._id, leave.userId, 'rejected')}
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              Reject
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="allocations">
              {loading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                  <p className="mt-4 text-slate-600">Loading employees...</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                          Employee
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">
                          Casual
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">
                          Earned
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">
                          Sick
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">
                          Bereavement
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">
                          Public
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">
                          Optional
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {employees.map((employee) => (
                        <tr key={employee._id} className="hover:bg-slate-50">
                          <td className="px-4 py-4">
                            <div>
                              <p className="font-medium text-slate-900">
                                {employee.firstName} {employee.lastName}
                              </p>
                              <p className="text-sm text-slate-500">{employee.department}</p>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-center">
                            <div className="text-sm">
                              <span className="font-semibold text-slate-900">
                                {employee.leaveBalance.casual.total - employee.leaveBalance.casual.used}
                              </span>
                              <span className="text-slate-500"> / {employee.leaveBalance.casual.total}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-center">
                            <div className="text-sm">
                              <span className="font-semibold text-slate-900">
                                {employee.leaveBalance.earned.total - employee.leaveBalance.earned.used}
                              </span>
                              <span className="text-slate-500"> / {employee.leaveBalance.earned.total}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-center">
                            <div className="text-sm">
                              <span className="font-semibold text-slate-900">
                                {employee.leaveBalance.sick.total - employee.leaveBalance.sick.used}
                              </span>
                              <span className="text-slate-500"> / {employee.leaveBalance.sick.total}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-center">
                            <div className="text-sm">
                              <span className="font-semibold text-slate-900">
                                {employee.leaveBalance.bereavement.total - employee.leaveBalance.bereavement.used}
                              </span>
                              <span className="text-slate-500"> / {employee.leaveBalance.bereavement.total}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-center">
                            <div className="text-sm">
                              <span className="font-semibold text-slate-900">
                                {employee.leaveBalance.publicHolidays.total - employee.leaveBalance.publicHolidays.used}
                              </span>
                              <span className="text-slate-500"> / {employee.leaveBalance.publicHolidays.total}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-center">
                            <div className="text-sm">
                              <span className="font-semibold text-slate-900">
                                {employee.leaveBalance.optionalHolidays.total - employee.leaveBalance.optionalHolidays.used}
                              </span>
                              <span className="text-slate-500"> / {employee.leaveBalance.optionalHolidays.total}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-center">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEditAllocation(employee)}
                            >
                              <Edit className="w-4 h-4 mr-1" />
                              Edit
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Leave Allocation Modal */}
      {showAllocationModal && selectedEmployee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>
                Update Leave Allocation - {selectedEmployee.firstName} {selectedEmployee.lastName}
              </CardTitle>
              <p className="text-sm text-slate-600 mt-1">
                Set annual leave allocations for this employee. Used leaves will remain unchanged.
              </p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdateAllocation} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="casual" className="block text-sm font-medium text-slate-700 mb-1">
                      Casual Leave (Days)
                    </label>
                    <Input
                      id="casual"
                      type="number"
                      step="0.25"
                      min="0"
                      value={allocationForm.casual}
                      onChange={(e) =>
                        setAllocationForm({ ...allocationForm, casual: parseFloat(e.target.value) })
                      }
                      required
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Used: {selectedEmployee.leaveBalance.casual.used} days
                    </p>
                  </div>

                  <div>
                    <label htmlFor="earned" className="block text-sm font-medium text-slate-700 mb-1">
                      Earned Leave (Days)
                    </label>
                    <Input
                      id="earned"
                      type="number"
                      step="0.25"
                      min="0"
                      value={allocationForm.earned}
                      onChange={(e) =>
                        setAllocationForm({ ...allocationForm, earned: parseFloat(e.target.value) })
                      }
                      required
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Used: {selectedEmployee.leaveBalance.earned.used} days
                    </p>
                  </div>

                  <div>
                    <label htmlFor="sick" className="block text-sm font-medium text-slate-700 mb-1">
                      Sick Leave (Days)
                    </label>
                    <Input
                      id="sick"
                      type="number"
                      step="0.25"
                      min="0"
                      value={allocationForm.sick}
                      onChange={(e) =>
                        setAllocationForm({ ...allocationForm, sick: parseFloat(e.target.value) })
                      }
                      required
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Used: {selectedEmployee.leaveBalance.sick.used} days
                    </p>
                  </div>

                  <div>
                    <label htmlFor="bereavement" className="block text-sm font-medium text-slate-700 mb-1">
                      Bereavement Leave (Days)
                    </label>
                    <Input
                      id="bereavement"
                      type="number"
                      step="0.25"
                      min="0"
                      value={allocationForm.bereavement}
                      onChange={(e) =>
                        setAllocationForm({ ...allocationForm, bereavement: parseFloat(e.target.value) })
                      }
                      required
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Used: {selectedEmployee.leaveBalance.bereavement.used} days
                    </p>
                  </div>

                  <div>
                    <label htmlFor="publicHolidays" className="block text-sm font-medium text-slate-700 mb-1">
                      Public Holidays (Days)
                    </label>
                    <Input
                      id="publicHolidays"
                      type="number"
                      step="0.25"
                      min="0"
                      value={allocationForm.publicHolidays}
                      onChange={(e) =>
                        setAllocationForm({ ...allocationForm, publicHolidays: parseFloat(e.target.value) })
                      }
                      required
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Used: {selectedEmployee.leaveBalance.publicHolidays.used} days
                    </p>
                  </div>

                  <div>
                    <label htmlFor="optionalHolidays" className="block text-sm font-medium text-slate-700 mb-1">
                      Optional Holidays (Days)
                    </label>
                    <Input
                      id="optionalHolidays"
                      type="number"
                      step="0.25"
                      min="0"
                      value={allocationForm.optionalHolidays}
                      onChange={(e) =>
                        setAllocationForm({ ...allocationForm, optionalHolidays: parseFloat(e.target.value) })
                      }
                      required
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Used: {selectedEmployee.leaveBalance.optionalHolidays.used} days
                    </p>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowAllocationModal(false);
                      setSelectedEmployee(null);
                    }}
                    disabled={submittingAllocation}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={submittingAllocation}>
                    {submittingAllocation ? 'Updating...' : 'Update Allocation'}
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
