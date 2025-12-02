'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  FileText,
  Download,
  Upload,
  Search,
  Filter,
  MoreVertical,
  Eye,
  Trash2,
  Calendar,
  User,
} from 'lucide-react';
import axios from 'axios';

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  role: string;
}

interface Document {
  _id: string;
  name: string;
  category: string;
  direction?: 'doc-in' | 'doc-out';
  url: string;
  uploadedBy: {
    firstName: string;
    lastName: string;
  };
  uploadedAt: string;
  status: 'checked-in' | 'checked-out';
  checkedOutBy?: {
    firstName: string;
    lastName: string;
  };
  checkedOutAt?: string;
  clientId?: {
    _id: string;
    companyName: string;
  };
}

interface ClientWithDocs {
  _id: string;
  companyName: string;
  documents: Document[];
}

export default function DocumentsPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [clients, setClients] = useState<ClientWithDocs[]>([]);
  const [allDocuments, setAllDocuments] = useState<Document[]>([]);
  const [filteredDocuments, setFilteredDocuments] = useState<Document[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'checked-in' | 'checked-out'>('all');
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadFormData, setUploadFormData] = useState({
    clientId: '',
    category: 'tax-documents',
    direction: 'doc-in' as 'doc-in' | 'doc-out',
    file: null as File | null,
  });
  const [selectedClient, setSelectedClient] = useState<string>('all');
  const [selectedDirection, setSelectedDirection] = useState<'all' | 'doc-in' | 'doc-out'>('all');

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) {
      const parsedUser = JSON.parse(user);
      setCurrentUser(parsedUser);
      fetchDocuments();
    }
  }, []);

  useEffect(() => {
    filterDocuments();
  }, [search, statusFilter, selectedClient, selectedDirection, allDocuments]);

  const fetchDocuments = async () => {
    try {
      const token = sessionStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/v1/clients', {
        headers: { Authorization: `Bearer ${token}` },
        params: { limit: 1000 },
      });

      const clientsData: ClientWithDocs[] = response.data.data.clients;
      setClients(clientsData);

      // Flatten all documents from all clients
      const docs: Document[] = [];
      clientsData.forEach((client) => {
        if (client.documents && client.documents.length > 0) {
          client.documents.forEach((doc: any) => {
            docs.push({
              ...doc,
              clientId: { _id: client._id, companyName: client.companyName },
              status: doc.status || 'checked-in',
            });
          });
        }
      });

      setAllDocuments(docs);
      setFilteredDocuments(docs);
    } catch (error: any) {
      console.error('Error fetching documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterDocuments = () => {
    let filtered = [...allDocuments];

    // Apply search filter
    if (search) {
      filtered = filtered.filter(
        (doc) =>
          doc.name.toLowerCase().includes(search.toLowerCase()) ||
          doc.category.toLowerCase().includes(search.toLowerCase()) ||
          doc.clientId?.companyName.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Apply client filter
    if (selectedClient !== 'all') {
      filtered = filtered.filter((doc) => doc.clientId?._id === selectedClient);
    }

    // Apply direction filter
    if (selectedDirection !== 'all') {
      filtered = filtered.filter((doc) => doc.direction === selectedDirection);
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((doc) => doc.status === statusFilter);
    }

    setFilteredDocuments(filtered);
  };

  const handleCheckOut = async (doc: Document) => {
    try {
      const token = sessionStorage.getItem('token');
      await axios.post(
        `http://localhost:5000/api/v1/clients/${doc.clientId?._id}/documents/${doc._id}/checkout`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      alert(`Document "${doc.name}" checked out successfully!`);
      fetchDocuments();
    } catch (error: any) {
      console.error('Error checking out document:', error);
      alert(error.response?.data?.message || 'Failed to check out document');
    }
  };

  const handleCheckIn = async (doc: Document) => {
    try {
      const token = sessionStorage.getItem('token');
      await axios.post(
        `http://localhost:5000/api/v1/clients/${doc.clientId?._id}/documents/${doc._id}/checkin`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      alert(`Document "${doc.name}" checked in successfully!`);
      fetchDocuments();
    } catch (error: any) {
      console.error('Error checking in document:', error);
      alert(error.response?.data?.message || 'Failed to check in document');
    }
  };

  const handleUploadDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFormData.file || !uploadFormData.clientId) {
      alert('Please select a client and file');
      return;
    }

    try {
      setUploading(true);
      const token = sessionStorage.getItem('token');
      const formData = new FormData();
      formData.append('document', uploadFormData.file);
      formData.append('category', uploadFormData.category);
      formData.append('direction', uploadFormData.direction);

      await axios.post(
        `http://localhost:5000/api/v1/clients/${uploadFormData.clientId}/documents`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      setShowUploadModal(false);
      setUploadFormData({
        clientId: '',
        category: 'tax-documents',
        direction: 'doc-in',
        file: null,
      });
      alert('Document uploaded successfully!');
      fetchDocuments();
    } catch (error: any) {
      console.error('Error uploading document:', error);
      alert(error.response?.data?.message || 'Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = (doc: Document) => {
    window.open(doc.url, '_blank');
  };

  const getStatusBadge = (status: string) => {
    if (status === 'checked-out') {
      return <Badge className="bg-orange-100 text-orange-800">Checked Out</Badge>;
    }
    return <Badge className="bg-green-100 text-green-800">Checked In</Badge>;
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      'tax-documents': 'bg-blue-100 text-blue-800',
      'financial-statements': 'bg-green-100 text-green-800',
      'legal-documents': 'bg-purple-100 text-purple-800',
      'compliance': 'bg-indigo-100 text-indigo-800',
      'contracts': 'bg-pink-100 text-pink-800',
      'invoices': 'bg-yellow-100 text-yellow-800',
      'others': 'bg-slate-100 text-slate-800',
    };
    return colors[category] || colors['others'];
  };

  const stats = {
    total: allDocuments.length,
    checkedIn: allDocuments.filter((d) => d.status === 'checked-in').length,
    checkedOut: allDocuments.filter((d) => d.status === 'checked-out').length,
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

  return (
    <DashboardLayout>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Document Management</h1>
            <p className="text-slate-600 mt-1">Track document check-in and check-out</p>
          </div>
          <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={() => setShowUploadModal(true)}>
            <Upload className="w-4 h-4 mr-2" />
            Upload Document
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Total Documents</p>
              <p className="text-2xl font-semibold text-slate-900 mt-1">{stats.total}</p>
            </div>
            <FileText className="w-8 h-8 text-indigo-600" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Checked In</p>
              <p className="text-2xl font-semibold text-green-600 mt-1">{stats.checkedIn}</p>
            </div>
            <Upload className="w-8 h-8 text-green-600" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Checked Out</p>
              <p className="text-2xl font-semibold text-orange-600 mt-1">{stats.checkedOut}</p>
            </div>
            <Download className="w-8 h-8 text-orange-600" />
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              placeholder="Search documents, categories, or clients..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="flex h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2"
          >
            <option value="all">All Status</option>
            <option value="checked-in">Checked In</option>
            <option value="checked-out">Checked Out</option>
          </select>
        </div>
      </Card>

      {/* Documents List */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">All Documents</h3>

        {filteredDocuments.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-500">No documents found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Document Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Client
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Uploaded By
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Uploaded Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {filteredDocuments.map((doc) => (
                  <tr key={doc._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-slate-400" />
                        <span className="text-sm font-medium text-slate-900">{doc.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-slate-600">
                        {doc.clientId?.companyName || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={getCategoryColor(doc.category)} variant="secondary">
                        {doc.category}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">{getStatusBadge(doc.status)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-600">
                          {doc.uploadedBy.firstName} {doc.uploadedBy.lastName}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-600">
                          {new Date(doc.uploadedAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDownload(doc)}
                          className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        >
                          <Download className="w-3 h-3 mr-1" />
                          Download
                        </Button>
                        {doc.status === 'checked-in' ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCheckOut(doc)}
                            className="text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                          >
                            Check Out
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCheckIn(doc)}
                            className="text-green-600 hover:text-green-700 hover:bg-green-50"
                          >
                            Check In
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between mt-4 pt-4 border-t">
          <p className="text-sm text-slate-600">
            Showing {filteredDocuments.length} of {allDocuments.length} documents
          </p>
        </div>
      </Card>

      {/* Info Card */}
      <Card className="p-4 mt-6 bg-indigo-50 border-indigo-200">
        <div className="flex items-start gap-3">
          <FileText className="w-5 h-5 text-indigo-600 mt-0.5" />
          <div>
            <h4 className="text-sm font-semibold text-indigo-900 mb-1">
              About Document Check-In/Check-Out
            </h4>
            <p className="text-sm text-indigo-800">
              <strong>Check Out:</strong> When you check out a document, it's marked as being actively worked on by you.
              Others can see who has checked it out.
              <br />
              <strong>Check In:</strong> When you're done working on a document, check it back in to make it available for others.
              This helps prevent conflicts and maintains document version control.
            </p>
          </div>
        </div>
      </Card>

      {/* Upload Document Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>Upload Document</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUploadDocument} className="space-y-4">
                <div>
                  <Label htmlFor="client">Select Client *</Label>
                  <select
                    id="client"
                    value={uploadFormData.clientId}
                    onChange={(e) =>
                      setUploadFormData({ ...uploadFormData, clientId: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    required
                  >
                    <option value="">
                      {clients.length === 0 ? 'No clients available - Please add a client first' : 'Select a client...'}
                    </option>
                    {clients.map((client) => (
                      <option key={client._id} value={client._id}>
                        {client.companyName}
                      </option>
                    ))}
                  </select>
                  {clients.length === 0 && (
                    <p className="text-xs text-red-600 mt-1">
                      No clients found. Please create a client first before uploading documents.
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="direction">Folder *</Label>
                  <select
                    id="direction"
                    value={uploadFormData.direction}
                    onChange={(e) =>
                      setUploadFormData({ ...uploadFormData, direction: e.target.value as 'doc-in' | 'doc-out' })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    required
                  >
                    <option value="doc-in">Doc In (Received from Client)</option>
                    <option value="doc-out">Doc Out (Sent to Client)</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="category">Category *</Label>
                  <select
                    id="category"
                    value={uploadFormData.category}
                    onChange={(e) =>
                      setUploadFormData({ ...uploadFormData, category: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    required
                  >
                    <option value="tax-documents">Tax Documents</option>
                    <option value="financial-statements">Financial Statements</option>
                    <option value="legal-documents">Legal Documents</option>
                    <option value="compliance">Compliance</option>
                    <option value="contracts">Contracts</option>
                    <option value="invoices">Invoices</option>
                    <option value="others">Others</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="file">Select File *</Label>
                  <Input
                    id="file"
                    type="file"
                    onChange={(e) =>
                      setUploadFormData({
                        ...uploadFormData,
                        file: e.target.files?.[0] || null,
                      })
                    }
                    required
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Supported formats: PDF, DOC, DOCX, XLS, XLSX, JPG, PNG
                  </p>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowUploadModal(false);
                      setUploadFormData({
                        clientId: '',
                        category: 'tax-documents',
                        direction: 'doc-in',
                        file: null,
                      });
                    }}
                    disabled={uploading}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={uploading}>
                    {uploading ? 'Uploading...' : 'Upload Document'}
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
