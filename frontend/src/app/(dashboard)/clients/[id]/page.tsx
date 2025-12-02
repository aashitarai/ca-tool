'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  Edit,
  Building2,
  User,
  MapPin,
  FileText,
  Award,
  CreditCard,
  Key,
  Calendar,
  AlertCircle,
  Upload,
  Download,
  Trash2,
  FolderOpen
} from 'lucide-react';
import { AddDSCForm } from '@/components/clients/add-dsc-form';
import { AddLicenseForm } from '@/components/clients/add-license-form';
import { AddPortalForm } from '@/components/clients/add-portal-form';
import { UploadDocumentForm } from '@/components/clients/upload-document-form';
import { AddTaskForm } from '@/components/tasks/add-task-form';
import axios from 'axios';

interface Client {
  _id: string;
  companyName: string;
  businessType: string;
  contactPerson: {
    name: string;
    email: string;
    phone: string;
    designation?: string;
  };
  address: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  registrations?: {
    pan?: string;
    gstin?: string;
    tan?: string;
    cin?: string;
    udyam?: string;
  };
  status: string;
  rating?: number;
  dsc: Array<{
    _id: string;
    name: string;
    expiryDate: string;
    status: string;
  }>;
  licenses: Array<{
    _id: string;
    type: string;
    licenseNumber: string;
    issuedDate: string;
    expiryDate: string;
    authority: string;
    status: string;
  }>;
  portals: Array<{
    _id: string;
    name: string;
    username: string;
    url?: string;
    notes?: string;
  }>;
  documents: Array<{
    _id: string;
    name: string;
    category: string;
    url: string;
    uploadedBy: {
      _id: string;
      firstName: string;
      lastName: string;
    };
    uploadedAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

interface Task {
  _id: string;
  taskId: string;
  title: string;
  status: string;
  priority: string;
  dueDate: string;
  assignedTo: Array<{
    firstName: string;
    lastName: string;
  }>;
}

export default function ClientDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const clientId = params.id as string;

  const [client, setClient] = useState<Client | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingTasks, setLoadingTasks] = useState(false);

  useEffect(() => {
    fetchClient();
    fetchClientTasks();
  }, [clientId]);

  const fetchClient = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }

      const response = await axios.get(`http://localhost:5000/api/v1/clients/${clientId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setClient(response.data.data.client);
    } catch (error) {
      console.error('Error fetching client:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchClientTasks = async () => {
    setLoadingTasks(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await axios.get(`http://localhost:5000/api/v1/clients/${clientId}/tasks`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTasks(response.data.data.tasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoadingTasks(false);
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

  if (!client) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-slate-600">Client not found</p>
          <Button onClick={() => router.push('/clients')} className="mt-4">
            Back to Clients
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const isExpiringSoon = (expiryDate: string) => {
    const expiry = new Date(expiryDate);
    const today = new Date();
    const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
  };

  const isExpired = (expiryDate: string) => {
    return new Date(expiryDate) < new Date();
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push('/clients')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">{client.companyName}</h1>
            <p className="text-slate-600 mt-1 capitalize">{client.businessType.replace('-', ' ')}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge
            variant={client.status === 'active' ? 'default' : 'secondary'}
            className={client.status === 'active' ? 'bg-green-100 text-green-800' : ''}
          >
            {client.status}
          </Badge>
          <Button>
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="dsc">
            DSC Register
            {client.dsc.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {client.dsc.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="licenses">
            Licenses
            {client.licenses.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {client.licenses.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="portals">
            Portal Manager
            {client.portals.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {client.portals.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="documents">
            Documents
            {client.documents && client.documents.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {client.documents.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="tasks">
            Tasks
            {tasks.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {tasks.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Company Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  Company Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-600">Company Name</label>
                  <p className="text-slate-900 mt-1">{client.companyName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600">Business Type</label>
                  <p className="text-slate-900 mt-1 capitalize">{client.businessType.replace('-', ' ')}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600">Status</label>
                  <div className="mt-1">
                    <Badge
                      variant={client.status === 'active' ? 'default' : 'secondary'}
                      className={client.status === 'active' ? 'bg-green-100 text-green-800' : ''}
                    >
                      {client.status}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact Person */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Contact Person
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-600">Name</label>
                  <p className="text-slate-900 mt-1">{client.contactPerson.name}</p>
                </div>
                {client.contactPerson.designation && (
                  <div>
                    <label className="text-sm font-medium text-slate-600">Designation</label>
                    <p className="text-slate-900 mt-1">{client.contactPerson.designation}</p>
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium text-slate-600">Email</label>
                  <p className="text-slate-900 mt-1">{client.contactPerson.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600">Phone</label>
                  <p className="text-slate-900 mt-1">{client.contactPerson.phone}</p>
                </div>
              </CardContent>
            </Card>

            {/* Address */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Address
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-900">{client.address.line1}</p>
                {client.address.line2 && <p className="text-slate-900">{client.address.line2}</p>}
                <p className="text-slate-900 mt-2">
                  {client.address.city}, {client.address.state} {client.address.pincode}
                </p>
                <p className="text-slate-600 text-sm mt-1">{client.address.country}</p>
              </CardContent>
            </Card>

            {/* Registrations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Registrations
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {client.registrations?.pan && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-600">PAN</span>
                    <span className="text-slate-900 font-mono">{client.registrations.pan}</span>
                  </div>
                )}
                {client.registrations?.gstin && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-600">GSTIN</span>
                    <span className="text-slate-900 font-mono">{client.registrations.gstin}</span>
                  </div>
                )}
                {client.registrations?.tan && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-600">TAN</span>
                    <span className="text-slate-900 font-mono">{client.registrations.tan}</span>
                  </div>
                )}
                {client.registrations?.cin && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-600">CIN</span>
                    <span className="text-slate-900 font-mono">{client.registrations.cin}</span>
                  </div>
                )}
                {client.registrations?.udyam && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-600">UDYAM</span>
                    <span className="text-slate-900 font-mono">{client.registrations.udyam}</span>
                  </div>
                )}
                {!client.registrations?.pan && !client.registrations?.gstin && (
                  <p className="text-sm text-slate-500">No registrations added</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* DSC Register Tab */}
        <TabsContent value="dsc">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  Digital Signature Certificates
                </CardTitle>
                <CardDescription>Manage DSC with expiry tracking</CardDescription>
              </div>
              <AddDSCForm clientId={clientId} onSuccess={fetchClient} />
            </CardHeader>
            <CardContent>
              {client.dsc.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <Award className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                  <p>No DSC certificates added</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {client.dsc.map((dsc) => (
                    <div
                      key={dsc._id}
                      className="flex items-center justify-between p-4 border border-slate-200 rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h4 className="font-medium text-slate-900">{dsc.name}</h4>
                          {isExpired(dsc.expiryDate) && (
                            <Badge variant="destructive">Expired</Badge>
                          )}
                          {isExpiringSoon(dsc.expiryDate) && !isExpired(dsc.expiryDate) && (
                            <Badge className="bg-yellow-100 text-yellow-800">
                              <AlertCircle className="w-3 h-3 mr-1" />
                              Expiring Soon
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-2 text-sm text-slate-600">
                          <Calendar className="w-4 h-4" />
                          <span>Expires: {formatDate(dsc.expiryDate)}</span>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Licenses Tab */}
        <TabsContent value="licenses">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Business Licenses
                </CardTitle>
                <CardDescription>Track licenses and renewals</CardDescription>
              </div>
              <AddLicenseForm clientId={clientId} onSuccess={fetchClient} />
            </CardHeader>
            <CardContent>
              {client.licenses.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <CreditCard className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                  <p>No licenses added</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {client.licenses.map((license) => (
                    <div
                      key={license._id}
                      className="p-4 border border-slate-200 rounded-lg"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="flex items-center gap-3">
                            <h4 className="font-medium text-slate-900">{license.type}</h4>
                            {isExpired(license.expiryDate) && (
                              <Badge variant="destructive">Expired</Badge>
                            )}
                            {isExpiringSoon(license.expiryDate) && !isExpired(license.expiryDate) && (
                              <Badge className="bg-yellow-100 text-yellow-800">
                                <AlertCircle className="w-3 h-3 mr-1" />
                                Expiring Soon
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-slate-600 mt-1 font-mono">{license.licenseNumber}</p>
                        </div>
                        <Button variant="outline" size="sm">
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </Button>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-slate-600">Authority</span>
                          <p className="text-slate-900 mt-1">{license.authority}</p>
                        </div>
                        <div>
                          <span className="text-slate-600">Issued</span>
                          <p className="text-slate-900 mt-1">{formatDate(license.issuedDate)}</p>
                        </div>
                        <div>
                          <span className="text-slate-600">Expires</span>
                          <p className="text-slate-900 mt-1">{formatDate(license.expiryDate)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Portals Tab */}
        <TabsContent value="portals">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Key className="w-5 h-5" />
                  Portal Password Manager
                </CardTitle>
                <CardDescription>Securely store portal credentials</CardDescription>
              </div>
              <AddPortalForm clientId={clientId} onSuccess={fetchClient} />
            </CardHeader>
            <CardContent>
              {client.portals.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <Key className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                  <p>No portal credentials added</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {client.portals.map((portal) => (
                    <div
                      key={portal._id}
                      className="p-4 border border-slate-200 rounded-lg"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium text-slate-900">{portal.name}</h4>
                          <div className="mt-2 space-y-1 text-sm">
                            <div className="flex items-center gap-2">
                              <span className="text-slate-600 w-24">Username:</span>
                              <span className="text-slate-900">{portal.username}</span>
                            </div>
                            {portal.url && (
                              <div className="flex items-center gap-2">
                                <span className="text-slate-600 w-24">URL:</span>
                                <a
                                  href={portal.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-indigo-600 hover:underline"
                                >
                                  {portal.url}
                                </a>
                              </div>
                            )}
                            {portal.notes && (
                              <div className="flex gap-2 mt-2">
                                <span className="text-slate-600 w-24">Notes:</span>
                                <span className="text-slate-600">{portal.notes}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            View Password
                          </Button>
                          <Button variant="outline" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <FolderOpen className="w-5 h-5" />
                  Client Documents
                </CardTitle>
                <CardDescription>Upload and manage client documents</CardDescription>
              </div>
              <UploadDocumentForm clientId={clientId} onSuccess={fetchClient} />
            </CardHeader>
            <CardContent>
              {!client.documents || client.documents.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <FolderOpen className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                  <p>No documents uploaded</p>
                  <p className="text-sm mt-1">Upload documents to keep track of client files</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {client.documents.map((document) => (
                    <div
                      key={document._id}
                      className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className="flex-shrink-0">
                          <FileText className="w-8 h-8 text-indigo-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-slate-900 truncate">{document.name}</h4>
                          <div className="flex items-center gap-4 mt-1 text-sm text-slate-600">
                            <span className="px-2 py-0.5 bg-slate-100 rounded text-xs">
                              {document.category}
                            </span>
                            <span>
                              Uploaded by {document.uploadedBy.firstName} {document.uploadedBy.lastName}
                            </span>
                            <span>{formatDate(document.uploadedAt)}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" asChild>
                          <a href={document.url} target="_blank" rel="noopener noreferrer">
                            <Download className="w-4 h-4 mr-2" />
                            Download
                          </a>
                        </Button>
                        <Button variant="outline" size="sm">
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tasks Tab */}
        <TabsContent value="tasks">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Client Tasks
                </CardTitle>
                <CardDescription>All tasks for this client</CardDescription>
              </div>
              <AddTaskForm defaultClientId={clientId} onSuccess={fetchClientTasks} />
            </CardHeader>
            <CardContent>
              {loadingTasks ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
                </div>
              ) : tasks.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <FileText className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                  <p>No tasks found for this client</p>
                  <p className="text-sm mt-1">Create a new task to get started</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {tasks.map((task) => (
                    <div
                      key={task._id}
                      className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
                      onClick={() => router.push(`/tasks/${task._id}`)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-mono text-slate-500">{task.taskId}</span>
                          <Badge
                            className={
                              task.priority === 'urgent'
                                ? 'bg-red-100 text-red-800'
                                : task.priority === 'high'
                                ? 'bg-orange-100 text-orange-800'
                                : task.priority === 'medium'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-green-100 text-green-800'
                            }
                            variant="secondary"
                          >
                            {task.priority}
                          </Badge>
                          <Badge
                            className={
                              task.status === 'completed'
                                ? 'bg-green-100 text-green-800'
                                : task.status === 'in-progress'
                                ? 'bg-blue-100 text-blue-800'
                                : task.status === 'overdue'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }
                            variant="secondary"
                          >
                            {task.status.replace('-', ' ')}
                          </Badge>
                        </div>
                      </div>
                      <h4 className="font-medium text-slate-900 mb-2">{task.title}</h4>
                      <div className="flex items-center gap-6 text-sm text-slate-600">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>Due: {formatDate(task.dueDate)}</span>
                        </div>
                        {task.assignedTo.length > 0 && (
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4" />
                            <span>
                              {task.assignedTo
                                .map((u) => `${u.firstName} ${u.lastName}`)
                                .join(', ')}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
}
