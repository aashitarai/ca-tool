'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowLeft,
  Calendar,
  User,
  Clock,
  CheckSquare,
  MessageSquare,
  FileText,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
} from 'lucide-react';
import axios from 'axios';
import { getPriorityColor, getStatusColor } from '@/lib/utils';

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
  createdBy: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  priority: string;
  status: string;
  dueDate: string;
  startDate?: string;
  completedDate?: string;
  estimatedHours?: number;
  actualHours?: number;
  subtasks: Array<{
    _id: string;
    title: string;
    description?: string;
    completed: boolean;
    completedBy?: {
      _id: string;
      firstName: string;
      lastName: string;
    };
    completedAt?: string;
  }>;
  checklist: Array<{
    _id: string;
    item: string;
    completed: boolean;
    completedBy?: {
      _id: string;
      firstName: string;
      lastName: string;
    };
  }>;
  comments: Array<{
    _id: string;
    text: string;
    userId: {
      _id: string;
      firstName: string;
      lastName: string;
    };
    createdAt: string;
    attachments?: string[];
  }>;
  documents: Array<{
    _id: string;
    name: string;
    url: string;
    uploadedBy: {
      _id: string;
      firstName: string;
      lastName: string;
    };
    uploadedAt: string;
    category?: string;
  }>;
  statusHistory: Array<{
    _id: string;
    status: string;
    changedBy: {
      _id: string;
      firstName: string;
      lastName: string;
    };
    changedAt: string;
    comment?: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export default function TaskDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const taskId = params.id as string;

  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [newSubtask, setNewSubtask] = useState({ title: '', description: '' });
  const [showSubtaskForm, setShowSubtaskForm] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);
  const [editFormData, setEditFormData] = useState({
    title: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'urgent',
    dueDate: '',
    estimatedHours: 0,
  });
  const [updating, setUpdating] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadFormData, setUploadFormData] = useState({
    name: '',
    url: '',
    category: 'general',
  });
  const [uploading, setUploading] = useState(false);
  const [editingPriority, setEditingPriority] = useState(false);
  const [editingDueDate, setEditingDueDate] = useState(false);
  const [tempPriority, setTempPriority] = useState('medium');
  const [tempDueDate, setTempDueDate] = useState('');
  const [updatingInline, setUpdatingInline] = useState(false);

  useEffect(() => {
    if (taskId) {
      fetchTaskDetails();
    }
  }, [taskId]);

  const fetchTaskDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }

      const response = await axios.get(`http://localhost:5000/api/v1/tasks/${taskId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setTask(response.data.data.task);
    } catch (error) {
      console.error('Error fetching task details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubtask = async () => {
    if (!newSubtask.title.trim()) return;

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `http://localhost:5000/api/v1/tasks/${taskId}/subtasks`,
        newSubtask,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setNewSubtask({ title: '', description: '' });
      setShowSubtaskForm(false);
      fetchTaskDetails();
      alert('Subtask added successfully!');
    } catch (error: any) {
      console.error('Error adding subtask:', error);
      alert(error.response?.data?.message || 'Failed to add subtask');
    }
  };

  const handleToggleSubtask = async (subtaskId: string, completed: boolean) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/v1/tasks/${taskId}/subtasks/${subtaskId}`,
        { completed: !completed },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      fetchTaskDetails();
    } catch (error: any) {
      console.error('Error toggling subtask:', error);
      alert(error.response?.data?.message || 'Failed to update subtask');
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `http://localhost:5000/api/v1/tasks/${taskId}/comments`,
        { text: newComment },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setNewComment('');
      fetchTaskDetails();
    } catch (error: any) {
      console.error('Error adding comment:', error);
      alert(error.response?.data?.message || 'Failed to add comment');
    }
  };

  const handleEditClick = () => {
    if (!task) return;
    setEditFormData({
      title: task.title,
      description: task.description,
      priority: task.priority as 'low' | 'medium' | 'high' | 'urgent',
      dueDate: task.dueDate.split('T')[0],
      estimatedHours: task.estimatedHours || 0,
    });
    setShowEditModal(true);
  };

  const handleUpdateTask = async () => {
    try {
      setUpdating(true);
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/v1/tasks/${taskId}`,
        editFormData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setShowEditModal(false);
      fetchTaskDetails();
      alert('Task updated successfully!');
    } catch (error: any) {
      console.error('Error updating task:', error);
      alert(error.response?.data?.message || 'Failed to update task');
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!confirm('Are you sure you want to delete this task? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `http://localhost:5000/api/v1/tasks/${taskId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert('Task deleted successfully!');
      router.push('/tasks');
    } catch (error: any) {
      console.error('Error deleting task:', error);
      alert(error.response?.data?.message || 'Failed to delete task');
    }
  };

  const handleMarkComplete = async () => {
    if (!task) return;

    // Check if all subtasks are complete
    const incompleteSubtasks = task.subtasks.filter(s => !s.completed);
    if (incompleteSubtasks.length > 0) {
      if (!confirm(`There are ${incompleteSubtasks.length} incomplete subtasks. Mark task as complete anyway?`)) {
        return;
      }
    }

    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/v1/tasks/${taskId}/status`,
        { status: 'completed' },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      fetchTaskDetails();
      alert('Task marked as complete!');
    } catch (error: any) {
      console.error('Error completing task:', error);
      alert(error.response?.data?.message || 'Failed to complete task');
    }
  };

  const handleReassignTask = async () => {
    // This will be handled by a modal - for now just alert
    alert('Reassign functionality will open a modal to select new assignees');
  };

  const handleUploadDocument = async () => {
    if (!uploadFormData.name.trim() || !uploadFormData.url.trim()) {
      alert('Please provide document name and URL');
      return;
    }

    try {
      setUploading(true);
      const token = localStorage.getItem('token');
      await axios.post(
        `http://localhost:5000/api/v1/tasks/${taskId}/documents`,
        uploadFormData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setShowUploadModal(false);
      setUploadFormData({ name: '', url: '', category: 'general' });
      fetchTaskDetails();
      alert('Document uploaded successfully!');
    } catch (error: any) {
      console.error('Error uploading document:', error);
      alert(error.response?.data?.message || 'Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  const handlePriorityEdit = () => {
    if (!task) return;
    setTempPriority(task.priority);
    setEditingPriority(true);
  };

  const handleDueDateEdit = () => {
    if (!task) return;
    setTempDueDate(task.dueDate.split('T')[0]);
    setEditingDueDate(true);
  };

  const handleInlinePriorityUpdate = async () => {
    try {
      setUpdatingInline(true);
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/v1/tasks/${taskId}`,
        { priority: tempPriority },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setEditingPriority(false);
      fetchTaskDetails();
    } catch (error: any) {
      console.error('Error updating priority:', error);
      alert(error.response?.data?.message || 'Failed to update priority');
    } finally {
      setUpdatingInline(false);
    }
  };

  const handleInlineDueDateUpdate = async () => {
    try {
      setUpdatingInline(true);
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/v1/tasks/${taskId}`,
        { dueDate: tempDueDate },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setEditingDueDate(false);
      fetchTaskDetails();
    } catch (error: any) {
      console.error('Error updating due date:', error);
      alert(error.response?.data?.message || 'Failed to update due date');
    } finally {
      setUpdatingInline(false);
    }
  };

  const cancelPriorityEdit = () => {
    setEditingPriority(false);
    setTempPriority('medium');
  };

  const cancelDueDateEdit = () => {
    setEditingDueDate(false);
    setTempDueDate('');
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

  if (!task) {
    return (
      <DashboardLayout>
        <Card className="p-12 text-center">
          <p className="text-slate-500">Task not found</p>
          <Button className="mt-4" onClick={() => router.push('/tasks')}>
            Back to Tasks
          </Button>
        </Card>
      </DashboardLayout>
    );
  }

  const subtasksCompleted = task.subtasks.filter((st) => st.completed).length;
  const subtasksTotal = task.subtasks.length;
  const subtasksProgress =
    subtasksTotal > 0 ? Math.round((subtasksCompleted / subtasksTotal) * 100) : 0;

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6">
        <Button variant="ghost" onClick={() => router.push('/tasks')} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Tasks
        </Button>

        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-mono text-slate-500">{task.taskId}</span>

              {/* Inline Priority Editor */}
              {editingPriority ? (
                <div className="flex items-center gap-2">
                  <select
                    value={tempPriority}
                    onChange={(e) => setTempPriority(e.target.value)}
                    disabled={updatingInline}
                    className="px-2 py-1 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                  <button
                    onClick={handleInlinePriorityUpdate}
                    disabled={updatingInline}
                    className="p-1 hover:bg-green-100 rounded"
                    title="Save"
                  >
                    <Check className="w-4 h-4 text-green-600" />
                  </button>
                  <button
                    onClick={cancelPriorityEdit}
                    disabled={updatingInline}
                    className="p-1 hover:bg-red-100 rounded"
                    title="Cancel"
                  >
                    <X className="w-4 h-4 text-red-600" />
                  </button>
                </div>
              ) : (
                <button onClick={handlePriorityEdit} className="group">
                  <Badge className={`${getPriorityColor(task.priority)} group-hover:ring-2 group-hover:ring-indigo-400 transition-all cursor-pointer`} variant="secondary">
                    {task.priority}
                  </Badge>
                </button>
              )}

              <Badge className={getStatusColor(task.status)} variant="secondary">
                {task.status}
              </Badge>
            </div>
            <h1 className="text-2xl font-semibold text-slate-900 mb-2">{task.title}</h1>
            {task.clientId && (
              <p className="text-slate-600">Client: {task.clientId.companyName}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleEditClick}>
              <Edit2 className="w-4 h-4 mr-2" />
              Edit
            </Button>
            <Button variant="outline" className="text-red-600 hover:text-red-700" onClick={handleDeleteTask}>
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-3">Description</h3>
            <p className="text-slate-700 whitespace-pre-wrap">
              {task.description || 'No description provided'}
            </p>
          </Card>

          {/* Tabs */}
          <Tabs defaultValue="subtasks">
            <TabsList>
              <TabsTrigger value="subtasks">
                Subtasks
                {subtasksTotal > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {subtasksCompleted}/{subtasksTotal}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="comments">
                Comments
                {task.comments.length > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {task.comments.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="documents">
                Documents
                {task.documents.length > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {task.documents.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>

            {/* Subtasks Tab */}
            <TabsContent value="subtasks">
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-slate-900">Subtasks</h3>
                  <Button
                    size="sm"
                    onClick={() => setShowSubtaskForm(!showSubtaskForm)}
                    className="bg-indigo-600 hover:bg-indigo-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Subtask
                  </Button>
                </div>

                {/* Progress Bar */}
                {subtasksTotal > 0 && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between text-sm text-slate-600 mb-2">
                      <span>Progress</span>
                      <span>{subtasksProgress}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-600 transition-all duration-300"
                        style={{ width: `${subtasksProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Add Subtask Form */}
                {showSubtaskForm && (
                  <div className="mb-6 p-4 border border-slate-200 rounded-lg bg-slate-50">
                    <h4 className="font-medium text-slate-900 mb-3">New Subtask</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-slate-700">Title *</label>
                        <Input
                          value={newSubtask.title}
                          onChange={(e) =>
                            setNewSubtask({ ...newSubtask, title: e.target.value })
                          }
                          placeholder="Enter subtask title..."
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-slate-700">
                          Description (Optional)
                        </label>
                        <Textarea
                          value={newSubtask.description}
                          onChange={(e) =>
                            setNewSubtask({ ...newSubtask, description: e.target.value })
                          }
                          placeholder="Enter subtask description..."
                          rows={3}
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Button size="sm" onClick={handleAddSubtask}>
                          <Check className="w-4 h-4 mr-2" />
                          Add Subtask
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setShowSubtaskForm(false);
                            setNewSubtask({ title: '', description: '' });
                          }}
                        >
                          <X className="w-4 h-4 mr-2" />
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Subtasks List */}
                <div className="space-y-3">
                  {task.subtasks.length === 0 ? (
                    <p className="text-center text-slate-500 py-8">No subtasks added yet</p>
                  ) : (
                    task.subtasks.map((subtask) => (
                      <div
                        key={subtask._id}
                        className={`p-4 border rounded-lg transition-colors ${
                          subtask.completed
                            ? 'bg-green-50 border-green-200'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() =>
                              handleToggleSubtask(subtask._id, subtask.completed)
                            }
                            className={`mt-1 flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                              subtask.completed
                                ? 'bg-green-600 border-green-600'
                                : 'border-slate-300 hover:border-indigo-600'
                            }`}
                          >
                            {subtask.completed && <Check className="w-3 h-3 text-white" />}
                          </button>
                          <div className="flex-1">
                            <h4
                              className={`font-medium ${
                                subtask.completed
                                  ? 'text-slate-500 line-through'
                                  : 'text-slate-900'
                              }`}
                            >
                              {subtask.title}
                            </h4>
                            {subtask.description && (
                              <p className="text-sm text-slate-600 mt-1">
                                {subtask.description}
                              </p>
                            )}
                            {subtask.completed && subtask.completedBy && (
                              <p className="text-xs text-slate-500 mt-2">
                                Completed by {subtask.completedBy.firstName}{' '}
                                {subtask.completedBy.lastName} on{' '}
                                {new Date(subtask.completedAt!).toLocaleDateString('en-IN')}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </TabsContent>

            {/* Comments Tab */}
            <TabsContent value="comments">
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Comments</h3>

                {/* Add Comment */}
                <div className="mb-6">
                  <Textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    rows={3}
                    className="mb-2"
                  />
                  <Button size="sm" onClick={handleAddComment}>
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Add Comment
                  </Button>
                </div>

                {/* Comments List */}
                <div className="space-y-4">
                  {task.comments.length === 0 ? (
                    <p className="text-center text-slate-500 py-8">No comments yet</p>
                  ) : (
                    task.comments
                      .slice()
                      .reverse()
                      .map((comment) => (
                        <div key={comment._id} className="flex gap-3">
                          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                            <span className="text-sm font-medium text-indigo-600">
                              {comment.userId.firstName[0]}
                              {comment.userId.lastName[0]}
                            </span>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-slate-900">
                                {comment.userId.firstName} {comment.userId.lastName}
                              </span>
                              <span className="text-xs text-slate-500">
                                {new Date(comment.createdAt).toLocaleString('en-IN')}
                              </span>
                            </div>
                            <p className="text-slate-700">{comment.text}</p>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </Card>
            </TabsContent>

            {/* Documents Tab */}
            <TabsContent value="documents">
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-slate-900">Documents</h3>
                  <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700" onClick={() => setShowUploadModal(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Upload Document
                  </Button>
                </div>

                <div className="space-y-3">
                  {task.documents.length === 0 ? (
                    <p className="text-center text-slate-500 py-8">No documents attached</p>
                  ) : (
                    task.documents.map((doc) => (
                      <div
                        key={doc._id}
                        className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:bg-slate-50"
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-indigo-600" />
                          <div>
                            <p className="font-medium text-slate-900">{doc.name}</p>
                            <p className="text-xs text-slate-500">
                              Uploaded by {doc.uploadedBy.firstName} on{' '}
                              {new Date(doc.uploadedAt).toLocaleDateString('en-IN')}
                            </p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(doc.url, '_blank')}
                        >
                          Download
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </TabsContent>

            {/* History Tab */}
            <TabsContent value="history">
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Status History</h3>

                <div className="space-y-4">
                  {task.statusHistory.length === 0 ? (
                    <p className="text-center text-slate-500 py-8">No history available</p>
                  ) : (
                    task.statusHistory
                      .slice()
                      .reverse()
                      .map((history) => (
                        <div key={history._id} className="flex gap-3">
                          <div className="w-2 h-2 rounded-full bg-indigo-600 mt-2 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="text-sm text-slate-900">
                              Status changed to{' '}
                              <Badge className={getStatusColor(history.status)} variant="secondary">
                                {history.status}
                              </Badge>
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                              by {history.changedBy.firstName} {history.changedBy.lastName} on{' '}
                              {new Date(history.changedAt).toLocaleString('en-IN')}
                            </p>
                            {history.comment && (
                              <p className="text-sm text-slate-600 mt-2">{history.comment}</p>
                            )}
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Task Details */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Task Details</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-slate-600 mb-1">Assigned To</p>
                <div className="flex flex-wrap gap-2">
                  {task.assignedTo.map((user) => (
                    <Badge key={user._id} variant="secondary">
                      {user.firstName} {user.lastName}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm text-slate-600 mb-1">Created By</p>
                <p className="text-sm font-medium text-slate-900">
                  {task.createdBy.firstName} {task.createdBy.lastName}
                </p>
              </div>

              {/* Inline Due Date Editor */}
              <div>
                <p className="text-sm text-slate-600 mb-1">Due Date</p>
                {editingDueDate ? (
                  <div className="space-y-2">
                    <input
                      type="date"
                      value={tempDueDate}
                      onChange={(e) => setTempDueDate(e.target.value)}
                      disabled={updatingInline}
                      className="w-full px-2 py-1 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleInlineDueDateUpdate}
                        disabled={updatingInline}
                        className="flex items-center gap-1 px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                      >
                        <Check className="w-3 h-3" />
                        Save
                      </button>
                      <button
                        onClick={cancelDueDateEdit}
                        disabled={updatingInline}
                        className="flex items-center gap-1 px-2 py-1 text-xs bg-slate-200 text-slate-700 rounded hover:bg-slate-300 disabled:opacity-50"
                      >
                        <X className="w-3 h-3" />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={handleDueDateEdit}
                    className="w-full text-left group hover:bg-slate-50 rounded-md p-1 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <p className="text-sm font-medium text-slate-900 group-hover:text-indigo-600">
                        {new Date(task.dueDate).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                      <Edit2 className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </button>
                )}
              </div>

              {task.startDate && (
                <div>
                  <p className="text-sm text-slate-600 mb-1">Start Date</p>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <p className="text-sm font-medium text-slate-900">
                      {new Date(task.startDate).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              )}

              {task.estimatedHours && (
                <div>
                  <p className="text-sm text-slate-600 mb-1">Estimated Hours</p>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <p className="text-sm font-medium text-slate-900">
                      {task.estimatedHours}h
                    </p>
                  </div>
                </div>
              )}

              {task.actualHours && (
                <div>
                  <p className="text-sm text-slate-600 mb-1">Actual Hours</p>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <p className="text-sm font-medium text-slate-900">{task.actualHours}h</p>
                  </div>
                </div>
              )}

              <div>
                <p className="text-sm text-slate-600 mb-1">Created</p>
                <p className="text-sm text-slate-900">
                  {new Date(task.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-600 mb-1">Last Updated</p>
                <p className="text-sm text-slate-900">
                  {new Date(task.updatedAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </Card>

          {/* Actions */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Actions</h3>
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start" onClick={handleMarkComplete}>
                <CheckSquare className="w-4 h-4 mr-2" />
                Mark as Complete
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => alert('Timer functionality coming soon!')}>
                <Clock className="w-4 h-4 mr-2" />
                Start Timer
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={handleReassignTask}>
                <User className="w-4 h-4 mr-2" />
                Reassign Task
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Edit Task Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-semibold text-slate-900 mb-6">Edit Task</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Title *</label>
                  <Input
                    value={editFormData.title}
                    onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                    placeholder="Task title"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
                  <Textarea
                    value={editFormData.description}
                    onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                    placeholder="Task description"
                    className="min-h-[100px]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Priority</label>
                    <select
                      value={editFormData.priority}
                      onChange={(e) => setEditFormData({ ...editFormData, priority: e.target.value as any })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Due Date *</label>
                    <Input
                      type="date"
                      value={editFormData.dueDate}
                      onChange={(e) => setEditFormData({ ...editFormData, dueDate: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Estimated Hours</label>
                  <Input
                    type="number"
                    step="0.5"
                    value={editFormData.estimatedHours}
                    onChange={(e) => setEditFormData({ ...editFormData, estimatedHours: parseFloat(e.target.value) || 0 })}
                    placeholder="e.g. 5.5"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setShowEditModal(false)}
                    disabled={updating}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleUpdateTask}
                    disabled={updating}
                    className="bg-indigo-600 hover:bg-indigo-700"
                  >
                    {updating ? 'Updating...' : 'Update Task'}
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Upload Document Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <div className="p-6">
              <h2 className="text-2xl font-semibold text-slate-900 mb-6">Upload Document</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Document Name *</label>
                  <Input
                    value={uploadFormData.name}
                    onChange={(e) => setUploadFormData({ ...uploadFormData, name: e.target.value })}
                    placeholder="e.g., Invoice_2024.pdf"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Document URL *</label>
                  <Input
                    value={uploadFormData.url}
                    onChange={(e) => setUploadFormData({ ...uploadFormData, url: e.target.value })}
                    placeholder="https://..."
                  />
                  <p className="text-xs text-slate-500 mt-1">Provide the URL of the uploaded document</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Category</label>
                  <select
                    value={uploadFormData.category}
                    onChange={(e) => setUploadFormData({ ...uploadFormData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="general">General</option>
                    <option value="invoice">Invoice</option>
                    <option value="contract">Contract</option>
                    <option value="report">Report</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setShowUploadModal(false)}
                    disabled={uploading}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleUploadDocument}
                    disabled={uploading}
                    className="bg-indigo-600 hover:bg-indigo-700"
                  >
                    {uploading ? 'Uploading...' : 'Upload Document'}
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </DashboardLayout>
  );
}
