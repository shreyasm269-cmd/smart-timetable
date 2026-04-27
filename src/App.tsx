/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CalendarProvider, useCalendar } from './context/CalendarContext';
import { Dashboard } from './components/Dashboard';
import { Sidebar } from './components/Sidebar';
import { AIChat } from './components/AIChat';
import { useState } from 'react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  return (
    <CalendarProvider>
      <AppContent activeTab={activeTab} setActiveTab={setActiveTab} />
    </CalendarProvider>
  );
}

function AppContent({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) {
  const { settings } = useCalendar();
  const initials = settings.userName
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase();

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-6 shrink-0">
          <h2 className="text-xl font-bold bg-gradient-to-r from-brand-600 to-brand-500 bg-clip-text text-transparent">
            Chronos AI
          </h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500 font-medium">Academic Year 2024-25</span>
            <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 font-bold text-xs border border-brand-200">
              {initials}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-6">
          <Dashboard activeTab={activeTab} />
        </div>
      </main>

      <aside className="w-80 border-l border-slate-200 bg-white shrink-0 hidden lg:flex flex-col overflow-hidden">
        <AIChat />
      </aside>
    </div>
  );
}
