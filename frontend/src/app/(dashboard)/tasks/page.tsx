'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, LayoutGrid, List, Calendar } from 'lucide-react';
import { AddTaskForm } from '@/components/tasks/add-task-form';
import { api } from '@/lib/api';
import { getPriorityColor, getStatusColor } from '@/lib/utils';
import Link from 'next/link';

interface Task {
  _id: string;
  taskId: string;
  title: string;
  description: string;
  clientId?: {
    _id: string;
    companyName: string;
  };
  assignedTo: Array<{
    _id: string;
    firstName: string;
    lastName: string;
  }>;
  priority: string;
  status: string;
  dueDate: string;
  createdAt: string;
}

interface Client {
  _id: string;
  companyName: string;
}

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  designation: string;
}

export default function TasksPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');

  useEffect(() => {
    fetchTasks();
    fetchClients();
    fetchUsers();
  }, [status, priority]);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks', {
        params: {
          status: status === 'all' ? undefined : status,
          priority: priority === 'all' ? undefined : priority,
          limit: 100,
        },
      });

      setTasks(response.data.data.tasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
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

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users', {
        params: { limit: 100, status: 'active' },
      });
      setUsers(response.data.data.users);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const filteredTasks = tasks.filter((task) =>
    task.title.toLowerCase().includes(search.toLowerCase()) ||
    task.taskId.toLowerCase().includes(search.toLowerCase()) ||
    (task.clientId?.companyName || '').toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Tasks</h1>
          <p className="text-slate-600 mt-1">Manage and track all tasks</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/tasks/kanban">
            <Button variant="outline">
              <LayoutGrid className="w-4 h-4 mr-2" />
              Kanban View
            </Button>
          </Link>
          <AddTaskForm clients={clients} users={users} onSuccess={fetchTasks} />
        </div>
      </div>

      {/* Filters & Search */}
      <Card className="p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Status Filter */}
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="sent-for-review">Sent for Review</option>
            <option value="request-changes">Request Changes</option>
            <option value="on-hold">On Hold</option>
            <option value="completed">Completed</option>
            <option value="overdue">Overdue</option>
          </select>

          {/* Priority Filter */}
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Priority</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </Card>

      {/* Task List */}
      <div className="space-y-3">
        {loading ? (
          <Card className="p-12">
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          </Card>
        ) : filteredTasks.length === 0 ? (
          <Card className="p-12 text-center text-slate-500">
            <p>No tasks found</p>
          </Card>
        ) : (
          filteredTasks.map((task) => (
            <Card
              key={task._id}
              className="p-4 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => router.push(`/tasks/${task._id}`)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-sm font-mono text-slate-500">{task.taskId}</span>
                    <Badge className={getPriorityColor(task.priority)}>
                      {task.priority}
                    </Badge>
                    <Badge className={getStatusColor(task.status)}>
                      {task.status.replace('-', ' ')}
                    </Badge>
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-1">{task.title}</h3>
                  <p className="text-sm text-slate-600 mb-3 line-clamp-2">{task.description}</p>
                  <div className="flex items-center gap-6 text-sm text-slate-600">
                    {task.clientId && (
                      <div className="flex items-center gap-2">
                        <span className="font-medium">Client:</span>
                        <span>{task.clientId.companyName}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>Due: {formatDate(task.dueDate)}</span>
                    </div>
                    {task.assignedTo && task.assignedTo.length > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="font-medium">Assigned:</span>
                        <span>
                          {task.assignedTo
                            .map((user) => `${user.firstName} ${user.lastName}`)
                            .join(', ')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Stats Summary */}
      {!loading && filteredTasks.length > 0 && (
        <div className="mt-6 p-4 bg-slate-50 rounded-lg">
          <p className="text-sm text-slate-600">
            Showing {filteredTasks.length} of {tasks.length} tasks
          </p>
        </div>
      )}
    </DashboardLayout>
  );
}
