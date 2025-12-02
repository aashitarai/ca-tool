'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DollarSign, CheckCircle, Clock, XCircle, Upload, Plus, Calendar } from 'lucide-react';
import { api } from '@/lib/api';

interface Reimbursement {
  _id: string;
  amount: number;
  reason: string;
  date: string;
  paidBy: 'employee' | 'client' | 'auditor';
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: {
    firstName: string;
    lastName: string;
  };
  approvedAt?: string;
  receiptUrl?: string;
}

export default function ReimbursementsPage() {
  const [user, setUser] = useState<any>(null);
  const [reimbursements, setReimbursements] = useState<Reimbursement[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ status: 'all', paidBy: 'all' });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    amount: '',
    reason: '',
    date: new Date().toISOString().split('T')[0],
    paidBy: 'employee' as const,
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsed = JSON.parse(userData);
      setUser(parsed);
      fetchReimbursements(parsed._id);
    }
  }, []);

  const fetchReimbursements = async (userId: string) => {
    try {
      setLoading(true);
      const response = await api.get(`/users/${userId}`);
      setReimbursements(response.data.data.user.reimbursements || []);
    } catch (error) {
      console.error('Error fetching reimbursements:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReimbursement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      setSubmitting(true);
      // Note: Backend endpoint needs to be created
      await api.post(`/users/${user._id}/reimbursements`, {
        amount: Number(formData.amount),
        reason: formData.reason,
        date: formData.date,
        paidBy: formData.paidBy,
      });
      setShowCreateModal(false);
      setFormData({
        amount: '',
        reason: '',
        date: new Date().toISOString().split('T')[0],
        paidBy: 'employee',
      });
      fetchReimbursements(user._id);
      alert('Reimbursement request submitted successfully!');
    } catch (error) {
      console.error('Error submitting reimbursement:', error);
      alert('Failed to submit reimbursement. Please try again.');
    } finally {
      setSubmitting(false);
    }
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

  const getStatusBadge = (status: string) => {
    const styles = {
      approved: 'bg-green-100 text-green-700 hover:bg-green-100',
      rejected: 'bg-red-100 text-red-700 hover:bg-red-100',
      pending: 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100',
    };
    return <Badge className={styles[status as keyof typeof styles]}>{status.toUpperCase()}</Badge>;
  };

  const getPaidByColor = (paidBy: string) => {
    const colors = {
      employee: 'bg-blue-100 text-blue-700 hover:bg-blue-100',
      client: 'bg-purple-100 text-purple-700 hover:bg-purple-100',
      auditor: 'bg-indigo-100 text-indigo-700 hover:bg-indigo-100',
    };
    return colors[paidBy as keyof typeof colors] || colors.employee;
  };

  const filteredReimbursements = reimbursements.filter((r) => {
    if (filter.status !== 'all' && r.status !== filter.status) return false;
    if (filter.paidBy !== 'all' && r.paidBy !== filter.paidBy) return false;
    return true;
  });

  const stats = {
    total: reimbursements.length,
    pending: reimbursements.filter((r) => r.status === 'pending').length,
    approved: reimbursements.filter((r) => r.status === 'approved').length,
    rejected: reimbursements.filter((r) => r.status === 'rejected').length,
    totalAmount: reimbursements
      .filter((r) => r.status === 'approved')
      .reduce((sum, r) => sum + r.amount, 0),
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Reimbursements</h1>
          <p className="text-slate-600 mt-1">Track and manage expense reimbursements</p>
        </div>
        <Button className="flex items-center gap-2" onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4" />
          New Reimbursement
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Requests</p>
                <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
              </div>
              <DollarSign className="w-8 h-8 text-slate-600" />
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

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Approved</p>
                <p className="text-2xl font-bold text-indigo-600">
                  ₹{stats.totalAmount.toLocaleString()}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-indigo-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm mb-6">
        <CardContent className="pt-6">
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <Label>Status</Label>
              <select
                value={filter.status}
                onChange={(e) => setFilter({ ...filter, status: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-md"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div className="flex-1">
              <Label>Paid By</Label>
              <select
                value={filter.paidBy}
                onChange={(e) => setFilter({ ...filter, paidBy: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-md"
              >
                <option value="all">All Types</option>
                <option value="employee">Employee</option>
                <option value="client">Client</option>
                <option value="auditor">Auditor</option>
              </select>
            </div>
            <Button
              variant="outline"
              onClick={() => setFilter({ status: 'all', paidBy: 'all' })}
            >
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading reimbursements...</p>
        </div>
      ) : (
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle>All Reimbursements</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredReimbursements.length === 0 ? (
              <div className="text-center py-12">
                <DollarSign className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600">No reimbursements found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredReimbursements.map((reimbursement, index) => (
                  <div
                    key={index}
                    className="border border-slate-200 rounded-lg p-4 hover:border-indigo-300 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        {getStatusIcon(reimbursement.status)}
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-slate-900">{reimbursement.reason}</h3>
                            <Badge className={getPaidByColor(reimbursement.paidBy)}>
                              {reimbursement.paidBy.toUpperCase()}
                            </Badge>
                            {getStatusBadge(reimbursement.status)}
                          </div>
                          <div className="flex items-center gap-6 text-sm text-slate-600">
                            <div className="flex items-center gap-2">
                              <DollarSign className="w-4 h-4" />
                              <span className="font-semibold">₹{reimbursement.amount.toLocaleString()}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              <span>{new Date(reimbursement.date).toLocaleDateString()}</span>
                            </div>
                          </div>
                          {reimbursement.status === 'approved' && reimbursement.approvedBy && (
                            <p className="text-xs text-green-600 mt-2">
                              Approved by {reimbursement.approvedBy.firstName}{' '}
                              {reimbursement.approvedBy.lastName} on{' '}
                              {new Date(reimbursement.approvedAt!).toLocaleDateString()}
                            </p>
                          )}
                          {reimbursement.status === 'rejected' && reimbursement.approvedBy && (
                            <p className="text-xs text-red-600 mt-2">
                              Rejected by {reimbursement.approvedBy.firstName}{' '}
                              {reimbursement.approvedBy.lastName}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {reimbursement.receiptUrl && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => window.open(reimbursement.receiptUrl, '_blank')}
                          >
                            <Upload className="w-4 h-4 mr-1" />
                            View Receipt
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Create Reimbursement Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Request Reimbursement</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitReimbursement} className="space-y-4">
                <div>
                  <Label htmlFor="amount">Amount (₹) *</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="Enter amount"
                    required
                    min="0"
                    step="0.01"
                  />
                </div>

                <div>
                  <Label htmlFor="reason">Reason *</Label>
                  <textarea
                    id="reason"
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    placeholder="Describe the expense..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-md min-h-[100px]"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="date">Expense Date *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="paidBy">Paid By *</Label>
                  <select
                    id="paidBy"
                    value={formData.paidBy}
                    onChange={(e) => setFormData({ ...formData, paidBy: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    required
                  >
                    <option value="employee">Employee</option>
                    <option value="client">Client</option>
                    <option value="auditor">Auditor</option>
                  </select>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCreateModal(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Request'}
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
