'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar as BigCalendar, dateFnsLocalizer, View } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { api } from '@/lib/api';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { AddTaskForm } from '@/components/tasks/add-task-form';

const locales = {
  'en-US': enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

interface Task {
  _id: string;
  taskId: string;
  title: string;
  status: string;
  priority: string;
  dueDate: string;
  startDate?: string;
  clientId?: {
    _id: string;
    companyName: string;
  };
  assignedTo: Array<{
    _id: string;
    firstName: string;
    lastName: string;
  }>;
}

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource: Task;
}

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  role: string;
}

interface Client {
  _id: string;
  companyName: string;
}

export default function CalendarPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedView, setSelectedView] = useState<View>('month');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) {
      const parsedUser = JSON.parse(user);
      setCurrentUser(parsedUser);
      fetchTasks(parsedUser);
    }
  }, []);

  const isAdmin = () => {
    return currentUser?.role === 'admin' || currentUser?.role === 'partner';
  };

  const fetchTasks = async (user: User) => {
    try {
      let params: any = { limit: 1000 };

      // If not admin, only fetch tasks assigned to the user
      if (user.role !== 'admin' && user.role !== 'partner') {
        params.assignedTo = user._id;
      }

      const response = await api.get('/tasks', { params });

      const tasksData = response.data.data.tasks;
      setTasks(tasksData);

      // Convert tasks to calendar events
      const calendarEvents: CalendarEvent[] = tasksData.map((task: Task) => {
        const startDate = task.startDate ? new Date(task.startDate) : new Date(task.dueDate);
        const endDate = new Date(task.dueDate);

        return {
          id: task._id,
          title: `${task.taskId}: ${task.title}`,
          start: startDate,
          end: endDate,
          resource: task,
        };
      });

      setEvents(calendarEvents);

      // Fetch all users and clients
      fetchAllUsers();
      fetchClients();
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const response = await api.get('/users', {
        params: { limit: 100, status: 'active' },
      });

      setAllUsers(response.data.data.users);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchClients = async () => {
    try {
      const response = await api.get('/clients', {
        params: { limit: 1000, status: 'active' },
      });

      setClients(response.data.data.clients);
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  const handleSelectEvent = (event: CalendarEvent) => {
    router.push(`/tasks/${event.id}`);
  };

  const eventStyleGetter = (event: CalendarEvent) => {
    const task = event.resource;
    let backgroundColor = '#6366f1'; // Default indigo

    // Color based on priority
    switch (task.priority) {
      case 'urgent':
        backgroundColor = '#ef4444'; // Red
        break;
      case 'high':
        backgroundColor = '#f97316'; // Orange
        break;
      case 'medium':
        backgroundColor = '#3b82f6'; // Blue
        break;
      case 'low':
        backgroundColor = '#64748b'; // Slate
        break;
    }

    // Dim if completed
    if (task.status === 'completed') {
      backgroundColor = '#10b981'; // Green
    }

    return {
      style: {
        backgroundColor,
        borderRadius: '4px',
        opacity: task.status === 'completed' ? 0.7 : 1,
        color: 'white',
        border: '0px',
        display: 'block',
        fontSize: '12px',
        padding: '2px 4px',
      },
    };
  };

  const filteredEvents = selectedUsers.length > 0
    ? events.filter((event) =>
        event.resource.assignedTo.some((user) => selectedUsers.includes(user._id))
      )
    : events;

  const toggleUserFilter = (userId: string) => {
    setSelectedUsers((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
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

  const handleTaskCreated = () => {
    if (currentUser) {
      fetchTasks(currentUser);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Calendar</h1>
            <p className="text-slate-600 mt-1">
              {isAdmin()
                ? 'View team tasks and workload across calendar'
                : 'View your assigned tasks on calendar'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <AddTaskForm clients={clients} users={allUsers} onSuccess={handleTaskCreated} />
            <div className="flex items-center gap-2">
              <Badge className="bg-red-100 text-red-800">Urgent</Badge>
              <Badge className="bg-orange-100 text-orange-800">High</Badge>
              <Badge className="bg-blue-100 text-blue-800">Medium</Badge>
              <Badge className="bg-slate-100 text-slate-800">Low</Badge>
              <Badge className="bg-green-100 text-green-800">Completed</Badge>
            </div>
          </div>
        </div>
      </div>

      {/* User Filter - Admin Only */}
      {isAdmin() && allUsers.length > 0 && (
        <Card className="p-4 mb-6">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Filter by Team Member</h3>
          <div className="flex flex-wrap gap-2">
            {allUsers.map((user) => (
              <Badge
                key={user._id}
                onClick={() => toggleUserFilter(user._id)}
                className={`cursor-pointer ${
                  selectedUsers.includes(user._id)
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                }`}
              >
                {user.firstName} {user.lastName}
              </Badge>
            ))}
            {selectedUsers.length > 0 && (
              <Badge
                onClick={() => setSelectedUsers([])}
                className="cursor-pointer bg-red-100 text-red-800 hover:bg-red-200"
              >
                Clear Filters
              </Badge>
            )}
          </div>
        </Card>
      )}

      {/* Calendar */}
      <Card className="p-6">
        <style jsx global>{`
          .rbc-calendar {
            font-family: inherit;
            min-height: 600px;
          }
          .rbc-header {
            padding: 12px 4px;
            font-weight: 600;
            color: #334155;
            border-bottom: 2px solid #e2e8f0;
          }
          .rbc-today {
            background-color: #f1f5f9;
          }
          .rbc-off-range-bg {
            background-color: #fafafa;
          }
          .rbc-event {
            padding: 4px 6px;
            font-size: 12px;
          }
          .rbc-event:focus {
            outline: 2px solid #6366f1;
          }
          .rbc-toolbar {
            margin-bottom: 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .rbc-toolbar button {
            padding: 8px 16px;
            border: 1px solid #e2e8f0;
            background-color: white;
            color: #334155;
            border-radius: 6px;
            font-size: 14px;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.2s;
          }
          .rbc-toolbar button:hover {
            background-color: #f8fafc;
            border-color: #cbd5e1;
          }
          .rbc-toolbar button.rbc-active {
            background-color: #6366f1;
            color: white;
            border-color: #6366f1;
          }
          .rbc-toolbar button.rbc-active:hover {
            background-color: #4f46e5;
          }
          .rbc-month-view, .rbc-time-view, .rbc-agenda-view {
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            overflow: hidden;
          }
          .rbc-date-cell {
            padding: 8px;
          }
          .rbc-date-cell.rbc-now {
            font-weight: 700;
            color: #6366f1;
          }
        `}</style>

        <BigCalendar
          localizer={localizer}
          events={filteredEvents}
          startAccessor="start"
          endAccessor="end"
          style={{ height: 600 }}
          view={selectedView}
          onView={setSelectedView}
          date={selectedDate}
          onNavigate={setSelectedDate}
          onSelectEvent={handleSelectEvent}
          eventPropGetter={eventStyleGetter}
          views={['month', 'week', 'day', 'agenda']}
          popup
          tooltipAccessor={(event) => {
            const task = event.resource;
            return `${task.title} - ${task.priority} priority - ${task.status}`;
          }}
        />
      </Card>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
        <Card className="p-4">
          <p className="text-sm text-slate-600">Total Tasks</p>
          <p className="text-2xl font-semibold text-slate-900 mt-1">{filteredEvents.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-slate-600">Urgent/High Priority</p>
          <p className="text-2xl font-semibold text-red-600 mt-1">
            {
              filteredEvents.filter(
                (e) => e.resource.priority === 'urgent' || e.resource.priority === 'high'
              ).length
            }
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-slate-600">In Progress</p>
          <p className="text-2xl font-semibold text-blue-600 mt-1">
            {filteredEvents.filter((e) => e.resource.status === 'in-progress').length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-slate-600">Completed</p>
          <p className="text-2xl font-semibold text-green-600 mt-1">
            {filteredEvents.filter((e) => e.resource.status === 'completed').length}
          </p>
        </Card>
      </div>
    </DashboardLayout>
  );
}
