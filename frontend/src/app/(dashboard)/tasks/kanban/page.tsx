'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { List, Plus, Calendar, User } from 'lucide-react';
import { AddTaskForm } from '@/components/tasks/add-task-form';
import { api } from '@/lib/api';
import { getPriorityColor } from '@/lib/utils';
import Link from 'next/link';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface Task {
  _id: string;
  taskId: string;
  title: string;
  description: string;
  clientId?: {
    _id: string;
    companyName: string;
  };
  assignedTo?: Array<{
    _id: string;
    firstName: string;
    lastName: string;
  }>;
  priority: string;
  status: string;
  dueDate: string;
}

interface KanbanColumn {
  id: string;
  title: string;
  tasks: Task[];
  color: string;
}

function TaskCard({ task, isDragging }: { task: Task; isDragging?: boolean }) {
  const router = useRouter();

  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: task._id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
    });
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="mb-3"
    >
      <Card
        className="p-3 cursor-move hover:shadow-md transition-shadow"
        onClick={() => router.push(`/tasks/${task._id}`)}
      >
        <div className="flex items-start justify-between mb-2">
          <span className="text-xs font-mono text-slate-500">{task.taskId}</span>
          <Badge className={getPriorityColor(task.priority)} variant="secondary">
            {task.priority}
          </Badge>
        </div>
        <h4 className="font-medium text-slate-900 mb-2 text-sm">{task.title}</h4>
        <p className="text-xs text-slate-600 mb-3 line-clamp-2">{task.description}</p>
        <div className="flex items-center justify-between text-xs text-slate-600">
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            <span>{formatDate(task.dueDate)}</span>
          </div>
          {task.assignedTo && task.assignedTo.length > 0 && (
            <div className="flex items-center gap-1">
              <User className="w-3 h-3" />
              <span>{task.assignedTo[0].firstName}</span>
            </div>
          )}
        </div>
        {task.clientId && (
          <div className="mt-2 text-xs text-slate-500 truncate">
            {task.clientId.companyName}
          </div>
        )}
      </Card>
    </div>
  );
}

function KanbanColumnComponent({ column }: { column: KanbanColumn }) {
  const taskIds = column.tasks.map((task) => task._id);
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  return (
    <div className="flex-1 min-w-[300px]">
      <div
        className={`rounded-lg border-2 ${column.color} bg-white transition-colors ${
          isOver ? 'border-indigo-400 bg-indigo-50' : ''
        }`}
      >
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">{column.title}</h3>
            <Badge variant="secondary">{column.tasks.length}</Badge>
          </div>
        </div>
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          <div
            ref={setNodeRef}
            className="p-3 min-h-[500px] max-h-[calc(100vh-300px)] overflow-y-auto"
          >
            {column.tasks.map((task) => (
              <TaskCard key={task._id} task={task} />
            ))}
            {column.tasks.length === 0 && (
              <div className="text-center py-12 text-slate-400 text-sm">
                No tasks
              </div>
            )}
          </div>
        </SortableContext>
      </div>
    </div>
  );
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

export default function KanbanPage() {
  const router = useRouter();
  const [columns, setColumns] = useState<KanbanColumn[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  useEffect(() => {
    fetchKanbanData();
    fetchClients();
    fetchUsers();
  }, []);

  const fetchKanbanData = async () => {
    try {
      const response = await api.get('/tasks/kanban');

      const data = response.data.data;

      const columnsData: KanbanColumn[] = [
        {
          id: 'pending',
          title: 'Pending',
          tasks: data.pending || [],
          color: 'border-yellow-200',
        },
        {
          id: 'in-progress',
          title: 'In Progress',
          tasks: data['in-progress'] || [],
          color: 'border-blue-200',
        },
        {
          id: 'sent-for-review',
          title: 'Sent for Review',
          tasks: data['sent-for-review'] || [],
          color: 'border-purple-200',
        },
        {
          id: 'request-changes',
          title: 'Request Changes',
          tasks: data['request-changes'] || [],
          color: 'border-orange-200',
        },
        {
          id: 'on-hold',
          title: 'On Hold',
          tasks: data['on-hold'] || [],
          color: 'border-slate-200',
        },
        {
          id: 'overdue',
          title: 'Overdue',
          tasks: data.overdue || [],
          color: 'border-red-200',
        },
      ];

      setColumns(columnsData);
    } catch (error) {
      console.error('Error fetching Kanban data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = columns
      .flatMap((col) => col.tasks)
      .find((t) => t._id === active.id);
    setActiveTask(task || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const taskId = active.id as string;
    const newStatus = over.id as string;

    // Find the task
    const sourceColumn = columns.find((col) => col.tasks.some((t) => t._id === taskId));
    const task = sourceColumn?.tasks.find((t) => t._id === taskId);

    if (!task || sourceColumn?.id === newStatus) {
      setActiveTask(null);
      return;
    }

    // Optimistically update UI
    setColumns((prev) => {
      const newColumns = prev.map((col) => ({
        ...col,
        tasks: col.tasks.filter((t) => t._id !== taskId),
      }));

      const targetColumn = newColumns.find((col) => col.id === newStatus);
      if (targetColumn) {
        targetColumn.tasks.push({ ...task, status: newStatus });
      }

      return newColumns;
    });

    // Update on backend
    try {
      await api.put(`/tasks/${taskId}/status`, { status: newStatus });
    } catch (error) {
      console.error('Error updating task status:', error);
      // Revert on error
      fetchKanbanData();
    }

    setActiveTask(null);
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

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Kanban Board</h1>
          <p className="text-slate-600 mt-1">Drag and drop tasks to update status</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/tasks">
            <Button variant="outline">
              <List className="w-4 h-4 mr-2" />
              List View
            </Button>
          </Link>
          <AddTaskForm clients={clients} users={users} onSuccess={fetchKanbanData} />
        </div>
      </div>

      {/* Kanban Board */}
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {columns.map((column) => (
            <KanbanColumnComponent key={column.id} column={column} />
          ))}
        </div>

        <DragOverlay>
          {activeTask ? <TaskCard task={activeTask} isDragging /> : null}
        </DragOverlay>
      </DndContext>
    </DashboardLayout>
  );
}
