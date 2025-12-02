'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, Calendar, CheckSquare, MessageSquare, Moon, Send, Shield, LogOut, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';

const utilities = [
  { name: 'Action-Center', icon: Send, href: '/action-center' },
  { name: 'Chat', icon: MessageSquare, href: '/chat' },
  { name: 'Calendar', icon: Calendar, href: '/calendar' },
  { name: 'To-Do', icon: CheckSquare, href: '/tasks' },
  { name: 'Compliance', icon: Shield, href: '/compliance' },
  { name: 'Notices', icon: Bell, href: '/notices' },
];

export function TopBar() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) {
      setCurrentUser(JSON.parse(user));
    }
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const getInitials = () => {
    if (!currentUser) return 'U';
    return `${currentUser.firstName?.[0] || ''}${currentUser.lastName?.[0] || ''}`.toUpperCase();
  };

  return (
    <header className="fixed top-0 left-16 right-0 z-30 h-16 bg-white border-b border-slate-200">
      <div className="flex items-center justify-between h-full px-6">
        {/* Utilities */}
        <div className="flex items-center space-x-1">
          {utilities.map((utility) => {
            const Icon = utility.icon;
            return (
              <button
                key={utility.name}
                onClick={() => router.push(utility.href)}
                className="flex items-center space-x-2 px-3 py-2 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <Icon className="w-4 h-4" />
                <span>{utility.name}</span>
              </button>
            );
          })}
        </div>

        {/* Right side */}
        <div className="flex items-center space-x-4">
          {/* Dark mode toggle */}
          <button className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors">
            <Moon className="w-5 h-5" />
          </button>

          {/* User profile dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center space-x-2 hover:bg-slate-50 rounded-lg p-2 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-medium">
                {getInitials()}
              </div>
              {currentUser && (
                <div className="text-left hidden sm:block">
                  <p className="text-sm font-medium text-slate-900">
                    {currentUser.firstName} {currentUser.lastName}
                  </p>
                  <p className="text-xs text-slate-500">{currentUser.email}</p>
                </div>
              )}
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>

            {/* Dropdown menu */}
            {showDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-200 py-1">
                <button
                  onClick={() => {
                    setShowDropdown(false);
                    router.push('/profile');
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  View Profile
                </button>
                <button
                  onClick={() => {
                    setShowDropdown(false);
                    router.push('/settings');
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Settings
                </button>
                <div className="border-t border-slate-200 my-1"></div>
                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center space-x-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
