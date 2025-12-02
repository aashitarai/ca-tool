'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar, AlertCircle, CheckCircle, Clock, Plus, Filter, Edit, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';

interface ComplianceEvent {
  _id: string;
  title: string;
  description: string;
  type: 'gst' | 'income-tax' | 'tds' | 'audit' | 'roc' | 'other';
  dueDate: string;
  status: 'pending' | 'completed' | 'overdue';
  priority: 'low' | 'medium' | 'high';
  createdBy: {
    firstName: string;
    lastName: string;
  };
}

export default function CompliancePage() {
  const [events, setEvents] = useState<ComplianceEvent[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<ComplianceEvent[]>([]);
  const [overdueEvents, setOverdueEvents] = useState<ComplianceEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ type: 'all', status: 'all' });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ComplianceEvent | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'gst' as const,
    dueDate: '',
    priority: 'medium' as const,
    reminderDays: 7,
  });
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [allRes, upcomingRes, overdueRes] = await Promise.all([
        api.get('/compliance'),
        api.get('/compliance/upcoming'),
        api.get('/compliance/overdue'),
      ]);

      setEvents(allRes.data.data.events || []);
      setUpcomingEvents(upcomingRes.data.data.events || []);
      setOverdueEvents(overdueRes.data.data.events || []);
    } catch (error) {
      console.error('Error fetching compliance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (id: string) => {
    try {
      await api.patch(`/compliance/${id}/complete`, { notes: 'Completed' });
      fetchAllData();
    } catch (error) {
      console.error('Error completing event:', error);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setCreating(true);
      await api.post('/compliance', formData);
      setShowCreateModal(false);
      setFormData({
        title: '',
        description: '',
        type: 'gst',
        dueDate: '',
        priority: 'medium',
        reminderDays: 7,
      });
      fetchAllData();
    } catch (error) {
      console.error('Error creating compliance event:', error);
      alert('Failed to create compliance event');
    } finally {
      setCreating(false);
    }
  };

  const handleEditClick = (event: ComplianceEvent) => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description,
      type: event.type,
      dueDate: event.dueDate.split('T')[0],
      priority: event.priority,
      reminderDays: 7,
    });
    setShowEditModal(true);
  };

  const handleUpdateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;

    try {
      setUpdating(true);
      await api.put(`/compliance/${editingEvent._id}`, formData);
      setShowEditModal(false);
      setEditingEvent(null);
      setFormData({
        title: '',
        description: '',
        type: 'gst',
        dueDate: '',
        priority: 'medium',
        reminderDays: 7,
      });
      fetchAllData();
    } catch (error) {
      console.error('Error updating compliance event:', error);
      alert('Failed to update compliance event');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this compliance event?')) {
      return;
    }

    try {
      setDeleting(id);
      await api.delete(`/compliance/${id}`);
      fetchAllData();
    } catch (error) {
      console.error('Error deleting compliance event:', error);
      alert('Failed to delete compliance event');
    } finally {
      setDeleting(null);
    }
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      gst: 'bg-blue-100 text-blue-700 hover:bg-blue-100',
      'income-tax': 'bg-green-100 text-green-700 hover:bg-green-100',
      tds: 'bg-purple-100 text-purple-700 hover:bg-purple-100',
      audit: 'bg-orange-100 text-orange-700 hover:bg-orange-100',
      roc: 'bg-pink-100 text-pink-700 hover:bg-pink-100',
      other: 'bg-gray-100 text-gray-700 hover:bg-gray-100',
    };
    return colors[type] || colors.other;
  };

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      high: 'bg-red-100 text-red-700 hover:bg-red-100',
      medium: 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100',
      low: 'bg-blue-100 text-blue-700 hover:bg-blue-100',
    };
    return colors[priority] || colors.low;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'overdue':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-600" />;
    }
  };

  const filteredEvents = events.filter((event) => {
    if (filter.type !== 'all' && event.type !== filter.type) return false;
    if (filter.status !== 'all' && event.status !== filter.status) return false;
    return true;
  });

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Compliance Calendar</h1>
          <p className="text-slate-600 mt-1">Track tax deadlines and compliance requirements</p>
        </div>
        <Button className="flex items-center gap-2" onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4" />
          Add Compliance Event
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Events</p>
                <p className="text-2xl font-bold text-slate-900">{events.length}</p>
              </div>
              <Calendar className="w-8 h-8 text-slate-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Upcoming (30 days)</p>
                <p className="text-2xl font-bold text-blue-600">{upcomingEvents.length}</p>
              </div>
              <Clock className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Overdue</p>
                <p className="text-2xl font-bold text-red-600">{overdueEvents.length}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Completed</p>
                <p className="text-2xl font-bold text-green-600">
                  {events.filter((e) => e.status === 'completed').length}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm mb-6">
        <CardContent className="pt-6">
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <Label>Type</Label>
              <select
                value={filter.type}
                onChange={(e) => setFilter({ ...filter, type: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-md"
              >
                <option value="all">All Types</option>
                <option value="gst">GST</option>
                <option value="income-tax">Income Tax</option>
                <option value="tds">TDS</option>
                <option value="audit">Audit</option>
                <option value="roc">ROC</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="flex-1">
              <Label>Status</Label>
              <select
                value={filter.status}
                onChange={(e) => setFilter({ ...filter, status: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-md"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
            <Button
              variant="outline"
              onClick={() => setFilter({ type: 'all', status: 'all' })}
            >
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading compliance events...</p>
        </div>
      ) : (
        <>
          {/* Overdue Events */}
          {overdueEvents.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                Overdue Events
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {overdueEvents.map((event) => (
                  <Card key={event._id} className="border-2 border-red-200 shadow-md">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            {getStatusIcon(event.status)}
                            <h3 className="font-semibold text-slate-900">{event.title}</h3>
                          </div>
                          <p className="text-sm text-slate-600 mb-2">{event.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mb-3">
                        <Badge className={getTypeColor(event.type)}>
                          {event.type.toUpperCase()}
                        </Badge>
                        <Badge className={getPriorityColor(event.priority)}>
                          {event.priority.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-slate-500">
                          Due: {new Date(event.dueDate).toLocaleDateString()}
                        </p>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditClick(event)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDelete(event._id)}
                            disabled={deleting === event._id}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleComplete(event._id)}
                          >
                            Mark Complete
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* All Events */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle>All Compliance Events</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredEvents.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600">No compliance events found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredEvents.map((event) => (
                    <div
                      key={event._id}
                      className="border border-slate-200 rounded-lg p-4 hover:border-indigo-300 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            {getStatusIcon(event.status)}
                            <h3 className="font-semibold text-slate-900">{event.title}</h3>
                            <Badge className={getTypeColor(event.type)}>
                              {event.type.toUpperCase()}
                            </Badge>
                            <Badge className={getPriorityColor(event.priority)}>
                              {event.priority.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-slate-700 mb-3">{event.description}</p>
                          <div className="flex items-center gap-4 text-xs text-slate-500">
                            <span>Due: {new Date(event.dueDate).toLocaleDateString()}</span>
                            <span>
                              Created by: {event.createdBy.firstName} {event.createdBy.lastName}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditClick(event)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDelete(event._id)}
                            disabled={deleting === event._id}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                          {event.status !== 'completed' && (
                            <Button
                              size="sm"
                              onClick={() => handleComplete(event._id)}
                            >
                              Complete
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
        </>
      )}

      {/* Create Event Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Create Compliance Event</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateEvent} className="space-y-4">
                <div>
                  <Label htmlFor="title">Event Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., GST Return Filing"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description *</Label>
                  <textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Event details..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-md min-h-[100px]"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="type">Type *</Label>
                    <select
                      id="type"
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md"
                      required
                    >
                      <option value="gst">GST</option>
                      <option value="income-tax">Income Tax</option>
                      <option value="tds">TDS</option>
                      <option value="audit">Audit</option>
                      <option value="roc">ROC</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="priority">Priority *</Label>
                    <select
                      id="priority"
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md"
                      required
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="dueDate">Due Date *</Label>
                    <Input
                      id="dueDate"
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="reminderDays">Reminder (Days Before)</Label>
                    <Input
                      id="reminderDays"
                      type="number"
                      value={formData.reminderDays}
                      onChange={(e) => setFormData({ ...formData, reminderDays: Number(e.target.value) })}
                      min="0"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCreateModal(false)}
                    disabled={creating}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={creating}>
                    {creating ? 'Creating...' : 'Create Event'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Edit Event Modal */}
      {showEditModal && editingEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Edit Compliance Event</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdateEvent} className="space-y-4">
                <div>
                  <Label htmlFor="edit-title">Event Title *</Label>
                  <Input
                    id="edit-title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., GST Return Filing"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="edit-description">Description *</Label>
                  <textarea
                    id="edit-description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Event details..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-md min-h-[100px]"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-type">Type *</Label>
                    <select
                      id="edit-type"
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md"
                      required
                    >
                      <option value="gst">GST</option>
                      <option value="income-tax">Income Tax</option>
                      <option value="tds">TDS</option>
                      <option value="audit">Audit</option>
                      <option value="roc">ROC</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="edit-priority">Priority *</Label>
                    <select
                      id="edit-priority"
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md"
                      required
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-dueDate">Due Date *</Label>
                    <Input
                      id="edit-dueDate"
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-reminderDays">Reminder (Days Before)</Label>
                    <Input
                      id="edit-reminderDays"
                      type="number"
                      value={formData.reminderDays}
                      onChange={(e) => setFormData({ ...formData, reminderDays: Number(e.target.value) })}
                      min="0"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowEditModal(false);
                      setEditingEvent(null);
                    }}
                    disabled={updating}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={updating}>
                    {updating ? 'Updating...' : 'Update Event'}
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
