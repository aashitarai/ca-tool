'use client';

import React from 'react';
import { Sidebar } from './sidebar';
import { TopBar } from './top-bar';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <TopBar />

      {/* Main content area */}
      <main className="ml-16 pt-16">
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
