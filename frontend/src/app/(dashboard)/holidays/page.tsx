'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar as CalendarIcon, Gift, Briefcase, Plus, Edit, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Holiday {
  _id: string;
  name: string;
  date: string;
  type: 'public' | 'company' | 'restricted';
  description?: string;
  isRecurring: boolean;
  createdBy: {
    firstName: string;
    lastName: string;
  };
}

export default function HolidaysPage() {
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [upcomingHolidays, setUpcomingHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<Holiday | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    type: 'public' as const,
    description: '',
    isRecurring: false,
  });
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    fetchHolidays();
  }, [selectedYear]);

  const fetchHolidays = async () => {
    try {
      setLoading(true);
      const [allRes, upcomingRes] = await Promise.all([
        api.get('/holidays', { params: { year: selectedYear } }),
        api.get('/holidays/upcoming'),
      ]);

      setHolidays(allRes.data.data.holidays || []);
      setUpcomingHolidays(upcomingRes.data.data.holidays || []);
    } catch (error) {
      console.error('Error fetching holidays:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setCreating(true);
      await api.post('/holidays', formData);
      setShowCreateModal(false);
      setFormData({
        name: '',
        date: '',
        type: 'public',
        description: '',
        isRecurring: false,
      });
      fetchHolidays();
    } catch (error) {
      console.error('Error creating holiday:', error);
      alert('Failed to create holiday');
    } finally {
      setCreating(false);
    }
  };

  const handleEditClick = (holiday: Holiday) => {
    setEditingHoliday(holiday);
    setFormData({
      name: holiday.name,
      date: holiday.date.split('T')[0],
      type: holiday.type,
      description: holiday.description || '',
      isRecurring: holiday.isRecurring,
    });
    setShowEditModal(true);
  };

  const handleUpdateHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingHoliday) return;

    try {
      setUpdating(true);
      await api.put(`/holidays/${editingHoliday._id}`, formData);
      setShowEditModal(false);
      setEditingHoliday(null);
      setFormData({
        name: '',
        date: '',
        type: 'public',
        description: '',
        isRecurring: false,
      });
      fetchHolidays();
    } catch (error) {
      console.error('Error updating holiday:', error);
      alert('Failed to update holiday');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this holiday?')) {
      return;
    }

    try {
      setDeleting(id);
      await api.delete(`/holidays/${id}`);
      fetchHolidays();
    } catch (error) {
      console.error('Error deleting holiday:', error);
      alert('Failed to delete holiday');
    } finally {
      setDeleting(null);
    }
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      public: 'bg-green-100 text-green-700 hover:bg-green-100',
      company: 'bg-blue-100 text-blue-700 hover:bg-blue-100',
      restricted: 'bg-orange-100 text-orange-700 hover:bg-orange-100',
    };
    return colors[type] || colors.public;
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'public':
        return <Gift className="w-5 h-5 text-green-600" />;
      case 'company':
        return <Briefcase className="w-5 h-5 text-blue-600" />;
      default:
        return <CalendarIcon className="w-5 h-5 text-orange-600" />;
    }
  };

  const groupByMonth = (holidays: Holiday[]) => {
    const grouped: Record<string, Holiday[]> = {};
    holidays.forEach((holiday) => {
      const month = new Date(holiday.date).toLocaleString('default', { month: 'long', year: 'numeric' });
      if (!grouped[month]) {
        grouped[month] = [];
      }
      grouped[month].push(holiday);
    });
    return grouped;
  };

  const groupedHolidays = groupByMonth(holidays);

  const stats = {
    total: holidays.length,
    public: holidays.filter((h) => h.type === 'public').length,
    company: holidays.filter((h) => h.type === 'company').length,
    restricted: holidays.filter((h) => h.type === 'restricted').length,
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Holiday Calendar</h1>
          <p className="text-slate-600 mt-1">Company holidays and leave planning</p>
        </div>
        <div className="flex gap-3">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-4 py-2 border border-slate-300 rounded-md"
          >
            {[2024, 2025, 2026].map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
          <Button className="flex items-center gap-2" onClick={() => setShowCreateModal(true)}>
            <Plus className="w-4 h-4" />
            Add Holiday
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Holidays</p>
                <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
              </div>
              <CalendarIcon className="w-8 h-8 text-slate-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Public Holidays</p>
                <p className="text-2xl font-bold text-green-600">{stats.public}</p>
              </div>
              <Gift className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Company Holidays</p>
                <p className="text-2xl font-bold text-blue-600">{stats.company}</p>
              </div>
              <Briefcase className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Restricted Holidays</p>
                <p className="text-2xl font-bold text-orange-600">{stats.restricted}</p>
              </div>
              <CalendarIcon className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading holidays...</p>
        </div>
      ) : (
        <>
          {/* Upcoming Holidays */}
          {upcomingHolidays.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <Gift className="w-5 h-5 text-indigo-600" />
                Upcoming Holidays (Next 90 Days)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {upcomingHolidays.map((holiday) => (
                  <Card key={holiday._id} className="border-2 border-indigo-200 shadow-md">
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-3 mb-3">
                        {getTypeIcon(holiday.type)}
                        <div className="flex-1">
                          <h3 className="font-semibold text-slate-900">{holiday.name}</h3>
                          <p className="text-sm text-slate-600 mt-1">
                            {new Date(holiday.date).toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <Badge className={getTypeColor(holiday.type)}>
                          {holiday.type.toUpperCase()}
                        </Badge>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditClick(holiday)}
                          >
                            <Edit className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDelete(holiday._id)}
                            disabled={deleting === holiday._id}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                      {holiday.description && (
                        <p className="text-xs text-slate-500 mt-2">{holiday.description}</p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* All Holidays by Month */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle>All Holidays - {selectedYear}</CardTitle>
            </CardHeader>
            <CardContent>
              {Object.keys(groupedHolidays).length === 0 ? (
                <div className="text-center py-12">
                  <CalendarIcon className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600">No holidays found for {selectedYear}</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {Object.entries(groupedHolidays).map(([month, monthHolidays]) => (
                    <div key={month}>
                      <h3 className="text-md font-semibold text-slate-900 mb-3 pb-2 border-b">
                        {month}
                      </h3>
                      <div className="space-y-3">
                        {monthHolidays.map((holiday) => (
                          <div
                            key={holiday._id}
                            className="border border-slate-200 rounded-lg p-4 hover:border-indigo-300 transition-colors"
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex items-start gap-3 flex-1">
                                {getTypeIcon(holiday.type)}
                                <div className="flex-1">
                                  <h4 className="font-semibold text-slate-900">{holiday.name}</h4>
                                  {holiday.description && (
                                    <p className="text-sm text-slate-600 mt-1">{holiday.description}</p>
                                  )}
                                  <div className="flex items-center gap-4 mt-2">
                                    <span className="text-sm text-slate-500">
                                      {new Date(holiday.date).toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                      })}
                                    </span>
                                    <Badge className={getTypeColor(holiday.type)}>
                                      {holiday.type.toUpperCase()}
                                    </Badge>
                                  </div>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleEditClick(holiday)}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleDelete(holiday._id)}
                                  disabled={deleting === holiday._id}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* Create Holiday Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Add Holiday</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateHoliday} className="space-y-4">
                <div>
                  <Label htmlFor="name">Holiday Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Independence Day"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="date">Date *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="type">Type *</Label>
                  <select
                    id="type"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    required
                  >
                    <option value="public">Public Holiday</option>
                    <option value="company">Company Holiday</option>
                    <option value="restricted">Restricted Holiday</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="description">Description (Optional)</Label>
                  <textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Holiday details..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-md min-h-[80px]"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isRecurring"
                    checked={formData.isRecurring}
                    onChange={(e) => setFormData({ ...formData, isRecurring: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-300"
                  />
                  <Label htmlFor="isRecurring">Recurring (Annual)</Label>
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
                    {creating ? 'Creating...' : 'Add Holiday'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Edit Holiday Modal */}
      {showEditModal && editingHoliday && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Edit Holiday</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdateHoliday} className="space-y-4">
                <div>
                  <Label htmlFor="edit-name">Holiday Name *</Label>
                  <Input
                    id="edit-name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Independence Day"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="edit-date">Date *</Label>
                  <Input
                    id="edit-date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="edit-type">Type *</Label>
                  <select
                    id="edit-type"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    required
                  >
                    <option value="public">Public Holiday</option>
                    <option value="company">Company Holiday</option>
                    <option value="restricted">Restricted Holiday</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="edit-description">Description (Optional)</Label>
                  <textarea
                    id="edit-description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Holiday details..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-md min-h-[80px]"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="edit-isRecurring"
                    checked={formData.isRecurring}
                    onChange={(e) => setFormData({ ...formData, isRecurring: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-300"
                  />
                  <Label htmlFor="edit-isRecurring">Recurring (Annual)</Label>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowEditModal(false);
                      setEditingHoliday(null);
                    }}
                    disabled={updating}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={updating}>
                    {updating ? 'Updating...' : 'Update Holiday'}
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
