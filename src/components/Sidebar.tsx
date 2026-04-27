import React from 'react';
import { LayoutDashboard, Calendar, CheckSquare, Settings, Bell, BookOpen } from 'lucide-react';
import { cn } from '../lib/utils';
import { useCalendar } from '../context/CalendarContext';
import { differenceInMinutes, parseISO } from 'date-fns';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { settings, events, tasks } = useCalendar();
  
  const now = new Date();
  const alertCount = [
    ...events.filter(e => differenceInMinutes(parseISO(e.startTime), now) > 0 && differenceInMinutes(parseISO(e.startTime), now) <= 120),
    ...tasks.filter(t => !t.isCompleted && differenceInMinutes(parseISO(t.dueDate), now) > 0 && differenceInMinutes(parseISO(t.dueDate), now) <= 1440)
  ].length;

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'tasks', label: 'Assignments', icon: CheckSquare },
    { id: 'courses', label: 'My Courses', icon: BookOpen },
    { id: 'reminders', label: 'Reminders', icon: Bell, badge: alertCount > 0 ? alertCount : null },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col">
      <div className="p-6">
        <h1 className="text-2xl font-bold font-display text-slate-800">Chronos</h1>
      </div>
      
      <nav className="flex-1 px-4 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
              activeTab === item.id 
                ? "bg-brand-50 text-brand-600 shadow-sm" 
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <item.icon className={cn("w-5 h-5", activeTab === item.id ? "text-brand-600" : "text-slate-400")} />
            <span className="flex-1 text-left">{item.label}</span>
            {item.badge && (
              <span className="bg-brand-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] flex items-center justify-center">
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="p-4 mt-auto border-t border-slate-100">
        <div className="bg-slate-900 rounded-xl p-4 text-white">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Academic Goal</p>
          <div className="flex justify-between items-end mb-1">
            <span className="text-sm font-bold">{settings.academicGoal}</span>
            <span className="text-xs text-slate-400">85%</span>
          </div>
          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-brand-500 w-[85%] rounded-full shadow-[0_0_8px_rgba(14,165,233,0.5)]"></div>
          </div>
        </div>
      </div>
    </div>
  );
};
