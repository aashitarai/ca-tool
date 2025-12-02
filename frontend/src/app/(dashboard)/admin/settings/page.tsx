'use client';

import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Building2,
  Clock,
  Calendar,
  Bell,
  Save,
  Shield,
  Users,
} from 'lucide-react';

export default function AdminSettingsPage() {
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('organization');

  // Organization Settings
  const [orgSettings, setOrgSettings] = useState({
    companyName: 'V.S Sane & Co',
    companyEmail: 'admin@vssane.in',
    companyPhone: '1234567890',
    companyAddress: '',
    gstNumber: '',
    panNumber: '',
  });

  // Attendance Settings
  const [attendanceSettings, setAttendanceSettings] = useState({
    workingHoursPerDay: '8',
    halfDayHours: '4',
    lateMarkMinutes: '15',
    gracePeriodMinutes: '10',
    enableGeolocation: true,
    enableMultipleSessions: true,
  });

  // Leave Settings
  const [leaveSettings, setLeaveSettings] = useState({
    casualLeavePerYear: '12',
    sickLeavePerYear: '7',
    paidLeavePerYear: '15',
    autoApprovalThreshold: '0',
    requireDocumentAfterDays: '3',
  });

  // Notification Settings
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    leaveApprovalNotification: true,
    taskAssignmentNotification: true,
    attendanceReminderNotification: true,
    dailyReportNotification: false,
  });

  const handleOrgChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setOrgSettings({
      ...orgSettings,
      [e.target.name]: e.target.value,
    });
  };

  const handleAttendanceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setAttendanceSettings({
      ...attendanceSettings,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleLeaveChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLeaveSettings({
      ...leaveSettings,
      [e.target.name]: e.target.value,
    });
  };

  const handleNotificationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNotificationSettings({
      ...notificationSettings,
      [e.target.name]: e.target.checked,
    });
  };

  const handleSaveSettings = async () => {
    try {
      setSaving(true);

      // Combine all settings
      const allSettings = {
        organization: orgSettings,
        attendance: attendanceSettings,
        leave: leaveSettings,
        notifications: notificationSettings,
      };

      // Save to localStorage for now (can be moved to backend later)
      localStorage.setItem('adminSettings', JSON.stringify(allSettings));

      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  // Load settings on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('adminSettings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        if (parsed.organization) setOrgSettings(parsed.organization);
        if (parsed.attendance) setAttendanceSettings(parsed.attendance);
        if (parsed.leave) setLeaveSettings(parsed.leave);
        if (parsed.notifications) setNotificationSettings(parsed.notifications);
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    }
  }, []);

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900">Settings</h1>
            <p className="text-slate-600 mt-1">Manage your organization settings and preferences</p>
          </div>
          <Button
            onClick={handleSaveSettings}
            className="bg-indigo-600 hover:bg-indigo-700"
            disabled={saving}
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save All Settings
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Settings Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="organization">
            <Building2 className="w-4 h-4 mr-2" />
            Organization
          </TabsTrigger>
          <TabsTrigger value="attendance">
            <Clock className="w-4 h-4 mr-2" />
            Attendance
          </TabsTrigger>
          <TabsTrigger value="leave">
            <Calendar className="w-4 h-4 mr-2" />
            Leave Policy
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="w-4 h-4 mr-2" />
            Notifications
          </TabsTrigger>
        </TabsList>

        {/* Organization Settings */}
        <TabsContent value="organization">
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5" />
                Organization Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    id="companyName"
                    name="companyName"
                    value={orgSettings.companyName}
                    onChange={handleOrgChange}
                    placeholder="Enter company name"
                  />
                </div>

                <div>
                  <Label htmlFor="companyEmail">Company Email</Label>
                  <Input
                    id="companyEmail"
                    name="companyEmail"
                    type="email"
                    value={orgSettings.companyEmail}
                    onChange={handleOrgChange}
                    placeholder="admin@company.com"
                  />
                </div>

                <div>
                  <Label htmlFor="companyPhone">Company Phone</Label>
                  <Input
                    id="companyPhone"
                    name="companyPhone"
                    value={orgSettings.companyPhone}
                    onChange={handleOrgChange}
                    placeholder="1234567890"
                  />
                </div>

                <div>
                  <Label htmlFor="gstNumber">GST Number</Label>
                  <Input
                    id="gstNumber"
                    name="gstNumber"
                    value={orgSettings.gstNumber}
                    onChange={handleOrgChange}
                    placeholder="Enter GST number"
                  />
                </div>

                <div>
                  <Label htmlFor="panNumber">PAN Number</Label>
                  <Input
                    id="panNumber"
                    name="panNumber"
                    value={orgSettings.panNumber}
                    onChange={handleOrgChange}
                    placeholder="Enter PAN number"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="companyAddress">Company Address</Label>
                <textarea
                  id="companyAddress"
                  name="companyAddress"
                  value={orgSettings.companyAddress}
                  onChange={handleOrgChange}
                  placeholder="Enter full address"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[80px]"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Attendance Settings */}
        <TabsContent value="attendance">
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Attendance Policy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="workingHoursPerDay">Working Hours Per Day</Label>
                  <Input
                    id="workingHoursPerDay"
                    name="workingHoursPerDay"
                    type="number"
                    value={attendanceSettings.workingHoursPerDay}
                    onChange={handleAttendanceChange}
                    placeholder="8"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Minimum hours required for full day attendance
                  </p>
                </div>

                <div>
                  <Label htmlFor="halfDayHours">Half Day Hours</Label>
                  <Input
                    id="halfDayHours"
                    name="halfDayHours"
                    type="number"
                    value={attendanceSettings.halfDayHours}
                    onChange={handleAttendanceChange}
                    placeholder="4"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Minimum hours required for half day
                  </p>
                </div>

                <div>
                  <Label htmlFor="lateMarkMinutes">Late Mark Minutes</Label>
                  <Input
                    id="lateMarkMinutes"
                    name="lateMarkMinutes"
                    type="number"
                    value={attendanceSettings.lateMarkMinutes}
                    onChange={handleAttendanceChange}
                    placeholder="15"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Minutes after which employee is marked late
                  </p>
                </div>

                <div>
                  <Label htmlFor="gracePeriodMinutes">Grace Period Minutes</Label>
                  <Input
                    id="gracePeriodMinutes"
                    name="gracePeriodMinutes"
                    type="number"
                    value={attendanceSettings.gracePeriodMinutes}
                    onChange={handleAttendanceChange}
                    placeholder="10"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Grace period for punch in/out
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="enableGeolocation" className="cursor-pointer">
                      Enable Geolocation Tracking
                    </Label>
                    <p className="text-xs text-slate-500">
                      Track employee location during punch in/out
                    </p>
                  </div>
                  <input
                    id="enableGeolocation"
                    name="enableGeolocation"
                    type="checkbox"
                    checked={attendanceSettings.enableGeolocation}
                    onChange={handleAttendanceChange}
                    className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="enableMultipleSessions" className="cursor-pointer">
                      Enable Multiple Sessions
                    </Label>
                    <p className="text-xs text-slate-500">
                      Allow employees to punch in/out multiple times per day
                    </p>
                  </div>
                  <input
                    id="enableMultipleSessions"
                    name="enableMultipleSessions"
                    type="checkbox"
                    checked={attendanceSettings.enableMultipleSessions}
                    onChange={handleAttendanceChange}
                    className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Leave Settings */}
        <TabsContent value="leave">
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Leave Policy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="casualLeavePerYear">Casual Leave (Per Year)</Label>
                  <Input
                    id="casualLeavePerYear"
                    name="casualLeavePerYear"
                    type="number"
                    value={leaveSettings.casualLeavePerYear}
                    onChange={handleLeaveChange}
                    placeholder="12"
                  />
                </div>

                <div>
                  <Label htmlFor="sickLeavePerYear">Sick Leave (Per Year)</Label>
                  <Input
                    id="sickLeavePerYear"
                    name="sickLeavePerYear"
                    type="number"
                    value={leaveSettings.sickLeavePerYear}
                    onChange={handleLeaveChange}
                    placeholder="7"
                  />
                </div>

                <div>
                  <Label htmlFor="paidLeavePerYear">Paid Leave (Per Year)</Label>
                  <Input
                    id="paidLeavePerYear"
                    name="paidLeavePerYear"
                    type="number"
                    value={leaveSettings.paidLeavePerYear}
                    onChange={handleLeaveChange}
                    placeholder="15"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                <div>
                  <Label htmlFor="autoApprovalThreshold">Auto-Approval Threshold</Label>
                  <Input
                    id="autoApprovalThreshold"
                    name="autoApprovalThreshold"
                    type="number"
                    value={leaveSettings.autoApprovalThreshold}
                    onChange={handleLeaveChange}
                    placeholder="0"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Automatically approve leaves up to this many days (0 = disabled)
                  </p>
                </div>

                <div>
                  <Label htmlFor="requireDocumentAfterDays">Require Document After Days</Label>
                  <Input
                    id="requireDocumentAfterDays"
                    name="requireDocumentAfterDays"
                    type="number"
                    value={leaveSettings.requireDocumentAfterDays}
                    onChange={handleLeaveChange}
                    placeholder="3"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Require medical certificate for sick leave longer than this
                  </p>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg mt-4">
                <h4 className="font-medium text-sm text-slate-900 mb-2">Leave Policy Summary</h4>
                <ul className="text-xs text-slate-600 space-y-1">
                  <li>• Total annual leave: {
                    parseInt(leaveSettings.casualLeavePerYear) +
                    parseInt(leaveSettings.sickLeavePerYear) +
                    parseInt(leaveSettings.paidLeavePerYear)
                  } days</li>
                  <li>• Unused leaves carry forward to next year</li>
                  <li>• Leave requests require admin approval</li>
                  <li>• Emergency leaves can be applied retroactively</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notifications">
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Notification Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                  <div>
                    <Label htmlFor="emailNotifications" className="cursor-pointer font-medium">
                      Email Notifications
                    </Label>
                    <p className="text-xs text-slate-500 mt-1">
                      Enable email notifications for all events
                    </p>
                  </div>
                  <input
                    id="emailNotifications"
                    name="emailNotifications"
                    type="checkbox"
                    checked={notificationSettings.emailNotifications}
                    onChange={handleNotificationChange}
                    className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                  <div>
                    <Label htmlFor="leaveApprovalNotification" className="cursor-pointer font-medium">
                      Leave Approval Notifications
                    </Label>
                    <p className="text-xs text-slate-500 mt-1">
                      Get notified when leave requests are submitted
                    </p>
                  </div>
                  <input
                    id="leaveApprovalNotification"
                    name="leaveApprovalNotification"
                    type="checkbox"
                    checked={notificationSettings.leaveApprovalNotification}
                    onChange={handleNotificationChange}
                    className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                  <div>
                    <Label htmlFor="taskAssignmentNotification" className="cursor-pointer font-medium">
                      Task Assignment Notifications
                    </Label>
                    <p className="text-xs text-slate-500 mt-1">
                      Notify employees when tasks are assigned to them
                    </p>
                  </div>
                  <input
                    id="taskAssignmentNotification"
                    name="taskAssignmentNotification"
                    type="checkbox"
                    checked={notificationSettings.taskAssignmentNotification}
                    onChange={handleNotificationChange}
                    className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                  <div>
                    <Label htmlFor="attendanceReminderNotification" className="cursor-pointer font-medium">
                      Attendance Reminder
                    </Label>
                    <p className="text-xs text-slate-500 mt-1">
                      Remind employees to mark attendance
                    </p>
                  </div>
                  <input
                    id="attendanceReminderNotification"
                    name="attendanceReminderNotification"
                    type="checkbox"
                    checked={notificationSettings.attendanceReminderNotification}
                    onChange={handleNotificationChange}
                    className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                  <div>
                    <Label htmlFor="dailyReportNotification" className="cursor-pointer font-medium">
                      Daily Report
                    </Label>
                    <p className="text-xs text-slate-500 mt-1">
                      Receive daily attendance and task summary
                    </p>
                  </div>
                  <input
                    id="dailyReportNotification"
                    name="dailyReportNotification"
                    type="checkbox"
                    checked={notificationSettings.dailyReportNotification}
                    onChange={handleNotificationChange}
                    className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save Button at Bottom */}
      <div className="mt-6 flex justify-end">
        <Button
          onClick={handleSaveSettings}
          className="bg-indigo-600 hover:bg-indigo-700"
          disabled={saving}
        >
          {saving ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save All Settings
            </>
          )}
        </Button>
      </div>
    </DashboardLayout>
  );
}
