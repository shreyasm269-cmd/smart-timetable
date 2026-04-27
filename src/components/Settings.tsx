import React from 'react';
import { useCalendar } from '../context/CalendarContext';
import { User, Bell, Shield, Database, Trash2, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';

export const Settings: React.FC = () => {
  const { settings, updateSettings, clearData } = useCalendar();

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 font-display">System Settings</h2>
        <p className="text-sm text-slate-500 mt-1">Manage your academic profile and application preferences.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Section */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center gap-3">
              <div className="p-2 bg-brand-50 rounded-lg">
                <User className="w-5 h-5 text-brand-600" />
              </div>
              <h3 className="font-bold text-slate-800">Academic Profile</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
                <input 
                  value={settings.userName}
                  onChange={(e) => updateSettings({ userName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase">Current Academic Goal</label>
                <input 
                  value={settings.academicGoal}
                  onChange={(e) => updateSettings({ academicGoal: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all"
                />
              </div>
            </div>
          </section>

          {/* Preferences Section */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center gap-3">
              <div className="p-2 bg-brand-50 rounded-lg">
                <Bell className="w-5 h-5 text-brand-600" />
              </div>
              <h3 className="font-bold text-slate-800">Preferences</h3>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-800">Push Notifications</p>
                  <p className="text-xs text-slate-500">Get alerted for upcoming classes and assignment deadlines.</p>
                </div>
                <button 
                  onClick={() => updateSettings({ notificationsEnabled: !settings.notificationsEnabled })}
                  className={cn(
                    "w-12 h-6 rounded-full transition-all relative flex items-center px-1",
                    settings.notificationsEnabled ? "bg-brand-500" : "bg-slate-200"
                  )}
                >
                  <div className={cn(
                    "w-4 h-4 bg-white rounded-full transition-all shadow-sm",
                    settings.notificationsEnabled ? "translate-x-6" : "translate-x-0"
                  )} />
                </button>
              </div>
            </div>
          </section>

          {/* Data Management Section */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center gap-3">
              <div className="p-2 bg-red-50 rounded-lg">
                <Database className="w-5 h-5 text-red-600" />
              </div>
              <h3 className="font-bold text-slate-800">Advanced</h3>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between p-4 bg-red-50 rounded-xl border border-red-100">
                <div>
                  <p className="text-sm font-bold text-red-900">Reset Application Data</p>
                  <p className="text-xs text-red-700 mt-1">This will permanently delete all your courses, events, and settings.</p>
                </div>
                <button 
                  onClick={() => {
                    if (window.confirm('Are you sure you want to delete all data? This cannot be undone.')) {
                      clearData();
                    }
                  }}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700 transition-all flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Reset
                </button>
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-white/10 rounded-lg">
                <Shield className="w-5 h-5 text-brand-400" />
              </div>
              <h3 className="font-bold">Sync Health</h3>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 uppercase font-bold tracking-wider">Local Storage</span>
                <span className="text-emerald-400 font-bold">Connected</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 uppercase font-bold tracking-wider">AI Agent</span>
                <span className="text-emerald-400 font-bold">Ready</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 uppercase font-bold tracking-wider">Last Backup</span>
                <span className="text-slate-500 italic">Simulated</span>
              </div>
              <button className="w-full mt-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-bold hover:bg-white/10 transition-all">
                Export Data (JSON)
              </button>
            </div>
          </div>

          <div className="bg-brand-50 rounded-2xl p-6 border border-brand-100">
            <h4 className="font-bold text-brand-900 mb-2">Chronos Pro</h4>
            <p className="text-xs text-brand-700 leading-relaxed mb-4">
              Unlock multi-device sync, institution direct-connect, and advanced conflict AI predictive analytics.
            </p>
            <button className="w-full py-2.5 bg-brand-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-brand-500/30 hover:bg-brand-600 transition-all">
              Learn More
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
