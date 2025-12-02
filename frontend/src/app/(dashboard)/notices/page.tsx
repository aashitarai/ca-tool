'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bell, Pin, Calendar } from 'lucide-react';
import { api } from '@/lib/api';

interface Notice {
  _id: string;
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high';
  isPinned: boolean;
  createdAt: string;
  createdBy: {
    firstName: string;
    lastName: string;
  };
}

export default function NoticesPage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const response = await api.get('/notices');
      setNotices(response.data.data.notices || []);
    } catch (error) {
      console.error('Error fetching notices:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-700 hover:bg-red-100';
      case 'medium':
        return 'bg-orange-100 text-orange-700 hover:bg-orange-100';
      case 'low':
        return 'bg-blue-100 text-blue-700 hover:bg-blue-100';
      default:
        return 'bg-slate-100 text-slate-700 hover:bg-slate-100';
    }
  };

  const pinnedNotices = notices.filter((n) => n.isPinned);
  const unpinnedNotices = notices.filter((n) => !n.isPinned);

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-slate-900">Notice Board</h1>
        <p className="text-slate-600 mt-1">Stay updated with company announcements and notices</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Notices</p>
                <p className="text-2xl font-bold text-slate-900">{notices.length}</p>
              </div>
              <Bell className="w-8 h-8 text-slate-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Pinned</p>
                <p className="text-2xl font-bold text-indigo-600">{pinnedNotices.length}</p>
              </div>
              <Pin className="w-8 h-8 text-indigo-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">High Priority</p>
                <p className="text-2xl font-bold text-red-600">
                  {notices.filter((n) => n.priority === 'high').length}
                </p>
              </div>
              <Bell className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading notices...</p>
        </div>
      ) : (
        <>
          {/* Pinned Notices */}
          {pinnedNotices.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <Pin className="w-5 h-5 text-indigo-600" />
                Pinned Notices
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pinnedNotices.map((notice) => (
                  <Card key={notice._id} className="border-2 border-indigo-200 shadow-md">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-semibold text-slate-900 text-lg">{notice.title}</h3>
                        <Badge className={getPriorityColor(notice.priority)}>
                          {notice.priority.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-slate-700 mb-4">{notice.message}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <Calendar className="w-3 h-3" />
                          {new Date(notice.createdAt).toLocaleDateString()} by{' '}
                          {notice.createdBy.firstName} {notice.createdBy.lastName}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* All Notices */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle>All Notices</CardTitle>
            </CardHeader>
            <CardContent>
              {unpinnedNotices.length === 0 && pinnedNotices.length === 0 ? (
                <div className="text-center py-12">
                  <Bell className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600">No notices to display</p>
                </div>
              ) : unpinnedNotices.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-slate-600">All notices are pinned above</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {unpinnedNotices.map((notice) => (
                    <div
                      key={notice._id}
                      className="border border-slate-200 rounded-lg p-4 hover:border-indigo-300 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-slate-900">{notice.title}</h3>
                            <Badge className={getPriorityColor(notice.priority)}>
                              {notice.priority.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-slate-700 mb-3">{notice.message}</p>
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <Calendar className="w-3 h-3" />
                            {new Date(notice.createdAt).toLocaleDateString()} by{' '}
                            {notice.createdBy.firstName} {notice.createdBy.lastName}
                          </div>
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
    </DashboardLayout>
  );
}
