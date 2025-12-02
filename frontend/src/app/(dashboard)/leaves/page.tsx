'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar, Plus, Clock, CheckCircle, XCircle } from 'lucide-react';
import { api } from '@/lib/api';

interface Leave {
  _id?: string;
  type: 'casual' | 'earned' | 'sick' | 'bereavement' | 'publicHolidays' | 'optionalHolidays';
  from: string;
  to: string;
  days: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: {
    firstName: string;
    lastName: string;
  };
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

export default function LeavesPage() {
  const [user, setUser] = useState<any>(null);
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [leaveBalance, setLeaveBalance] = useState<LeaveBalance>({
    casual: { used: 0, total: 8 },
    earned: { used: 0, total: 8.75 },
    sick: { used: 0, total: 12 },
    bereavement: { used: 0, total: 3 },
    publicHolidays: { used: 0, total: 6 },
    optionalHolidays: { used: 0, total: 4 },
  });
  const [loading, setLoading] = useState(true);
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
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsed = JSON.parse(userData);
      setUser(parsed);
      fetchLeaves(parsed._id);
    }
  }, []);

  const fetchLeaves = async (userId: string) => {
    try {
      setLoading(true);
      const response = await api.get(`/users/${userId}/leaves`);
      setLeaves(response.data.data.leaves || []);
      setLeaveBalance(response.data.data.leaveBalance || {
        casual: { used: 0, total: 8 },
        earned: { used: 0, total: 8.75 },
        sick: { used: 0, total: 12 },
        bereavement: { used: 0, total: 3 },
        publicHolidays: { used: 0, total: 6 },
        optionalHolidays: { used: 0, total: 4 },
      });
    } catch (error) {
      console.error('Error fetching leaves:', error);
    } finally {
      setLoading(false);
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

  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      setSubmitting(true);
      await api.post(`/users/${user._id}/leaves`, formData);
      setShowApplyModal(false);
      setFormData({
        type: 'casual',
        from: '',
        to: '',
        days: 1,
        reason: '',
      });
      fetchLeaves(user._id);
      alert('Leave application submitted successfully!');
    } catch (error: any) {
      console.error('Error applying for leave:', error);
      alert(error.response?.data?.message || 'Failed to apply for leave');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      approved: 'bg-green-100 text-green-700 hover:bg-green-100',
      rejected: 'bg-red-100 text-red-700 hover:bg-red-100',
      pending: 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100',
    };
    return <Badge className={styles[status as keyof typeof styles]}>{status.toUpperCase()}</Badge>;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-600" />;
    }
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      casual: 'bg-blue-100 text-blue-700 hover:bg-blue-100',
      earned: 'bg-green-100 text-green-700 hover:bg-green-100',
      sick: 'bg-purple-100 text-purple-700 hover:bg-purple-100',
      bereavement: 'bg-slate-100 text-slate-700 hover:bg-slate-100',
      publicHolidays: 'bg-indigo-100 text-indigo-700 hover:bg-indigo-100',
      optionalHolidays: 'bg-amber-100 text-amber-700 hover:bg-amber-100',
    };
    return colors[type] || colors.casual;
  };

  const stats = {
    total: leaves.length,
    pending: leaves.filter((l) => l.status === 'pending').length,
    approved: leaves.filter((l) => l.status === 'approved').length,
    rejected: leaves.filter((l) => l.status === 'rejected').length,
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">My Leaves</h1>
          <p className="text-slate-600 mt-1">Apply and track your leave applications</p>
        </div>
        <Button className="flex items-center gap-2" onClick={() => setShowApplyModal(true)}>
          <Plus className="w-4 h-4" />
          Apply for Leave
        </Button>
      </div>

      {/* Leave Balance */}
      <Card className="border-0 shadow-md mb-6">
        <CardHeader>
          <CardTitle>Leave Balance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-600 font-medium">Casual</p>
              <p className="text-2xl font-bold text-blue-700">
                {leaveBalance.casual.total - leaveBalance.casual.used} / {leaveBalance.casual.total}
              </p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-green-600 font-medium">Earned</p>
              <p className="text-2xl font-bold text-green-700">
                {leaveBalance.earned.total - leaveBalance.earned.used} / {leaveBalance.earned.total}
              </p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <p className="text-sm text-purple-600 font-medium">Sick</p>
              <p className="text-2xl font-bold text-purple-700">
                {leaveBalance.sick.total - leaveBalance.sick.used} / {leaveBalance.sick.total}
              </p>
            </div>
            <div className="text-center p-4 bg-slate-50 rounded-lg">
              <p className="text-sm text-slate-600 font-medium">Bereavement</p>
              <p className="text-2xl font-bold text-slate-700">
                {leaveBalance.bereavement.total - leaveBalance.bereavement.used} / {leaveBalance.bereavement.total}
              </p>
            </div>
            <div className="text-center p-4 bg-indigo-50 rounded-lg">
              <p className="text-sm text-indigo-600 font-medium">Public Holidays</p>
              <p className="text-2xl font-bold text-indigo-700">
                {leaveBalance.publicHolidays.total - leaveBalance.publicHolidays.used} / {leaveBalance.publicHolidays.total}
              </p>
            </div>
            <div className="text-center p-4 bg-amber-50 rounded-lg">
              <p className="text-sm text-amber-600 font-medium">Optional</p>
              <p className="text-2xl font-bold text-amber-700">
                {leaveBalance.optionalHolidays.total - leaveBalance.optionalHolidays.used} / {leaveBalance.optionalHolidays.total}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Applied</p>
                <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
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
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Approved</p>
                <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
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
                <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
              </div>
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading leaves...</p>
        </div>
      ) : (
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle>Leave History</CardTitle>
          </CardHeader>
          <CardContent>
            {leaves.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600">No leave applications found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {leaves.map((leave, index) => (
                  <div
                    key={index}
                    className="border border-slate-200 rounded-lg p-4 hover:border-indigo-300 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        {getStatusIcon(leave.status)}
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <Badge className={getTypeColor(leave.type)}>
                              {leave.type.toUpperCase()}
                            </Badge>
                            {getStatusBadge(leave.status)}
                            <span className="text-sm font-semibold text-slate-900">
                              {leave.days} {leave.days === 1 ? 'Day' : 'Days'}
                            </span>
                          </div>
                          <p className="text-slate-700 mb-2">{leave.reason}</p>
                          <div className="flex items-center gap-4 text-sm text-slate-600">
                            <span>From: {new Date(leave.from).toLocaleDateString()}</span>
                            <span>To: {new Date(leave.to).toLocaleDateString()}</span>
                          </div>
                          {leave.status === 'approved' && leave.approvedBy && (
                            <p className="text-xs text-green-600 mt-2">
                              Approved by {leave.approvedBy.firstName} {leave.approvedBy.lastName}
                            </p>
                          )}
                          {leave.status === 'rejected' && leave.approvedBy && (
                            <p className="text-xs text-red-600 mt-2">
                              Rejected by {leave.approvedBy.firstName} {leave.approvedBy.lastName}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Apply Leave Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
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
                  <p className="text-xs text-slate-500 mt-1">
                    Available: {leaveBalance[formData.type]} days
                  </p>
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
                      min={formData.from}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="days">Number of Days</Label>
                  <Input
                    id="days"
                    type="number"
                    value={formData.days}
                    disabled
                    className="bg-slate-50"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Calculated automatically based on date range
                  </p>
                </div>

                <div>
                  <Label htmlFor="reason">Reason *</Label>
                  <textarea
                    id="reason"
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    placeholder="Please provide a reason for leave..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-md min-h-[100px]"
                    required
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowApplyModal(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Application'}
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
