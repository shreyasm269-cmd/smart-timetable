import React from 'react';
import { useCalendar } from '../context/CalendarContext';
import { Bell, Clock, AlertCircle, Info, Calendar as CalendarIcon, ArrowRight, CheckCircle2 } from 'lucide-react';
import { format, parseISO, differenceInMinutes, isFuture, isToday } from 'date-fns';
import { cn } from '../lib/utils';

export const Reminders: React.FC = () => {
  const { events, tasks } = useCalendar();

  const now = new Date();

  // Logic to find "Advance Reminders"
  // 1. Classes starting in the next 2 hours
  // 2. Assignments due in the next 24 hours
  // 3. Upcoming exams (next 3 days)

  const advanceReminders = [
    ...events.filter(e => {
      const start = parseISO(e.startTime);
      const diff = differenceInMinutes(start, now);
      return diff > 0 && diff <= 120; // 2 hours
    }).map(e => ({
      id: `rem-e-${e.id}`,
      title: `Upcoming: ${e.title}`,
      time: format(parseISO(e.startTime), 'HH:mm'),
      type: 'upcoming_event' as const,
      description: `Starts in ${differenceInMinutes(parseISO(e.startTime), now)} minutes at ${e.location || 'TBD'}.`,
      severity: 'high'
    })),
    ...tasks.filter(t => {
      const due = parseISO(t.dueDate);
      const diff = differenceInMinutes(due, now);
      return diff > 0 && diff <= 1440; // 24 hours
    }).map(t => ({
      id: `rem-t-${t.id}`,
      title: `Deadline: ${t.title}`,
      time: format(parseISO(t.dueDate), 'MMM d, HH:mm'),
      type: 'deadline' as const,
      description: `Due in ${Math.floor(differenceInMinutes(parseISO(t.dueDate), now) / 60)} hours.`,
      severity: 'critical'
    })),
    ...events.filter(e => e.type === 'exam' && isFuture(parseISO(e.startTime))).map(e => ({
      id: `rem-ex-${e.id}`,
      title: `Exam Alert: ${e.title}`,
      time: format(parseISO(e.startTime), 'MMM d'),
      type: 'exam_prep' as const,
      description: `Don't forget to prepare! Exam is on ${format(parseISO(e.startTime), 'eeee')}.`,
      severity: 'warning'
    }))
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 font-display flex items-center gap-2">
            <Bell className="w-6 h-6 text-brand-500" />
            Smart Alerts
          </h2>
          <p className="text-sm text-slate-500 mt-1">AI-generated reminders based on your schedule and deadlines.</p>
        </div>
      </div>

      <div className="space-y-4">
        {advanceReminders.length > 0 ? (
          advanceReminders.map((reminder) => (
            <div 
              key={reminder.id}
              className={cn(
                "p-4 rounded-2xl border-l-4 shadow-sm flex gap-4 transition-all hover:translate-x-1",
                reminder.severity === 'critical' ? "bg-red-50 border-red-500" :
                reminder.severity === 'high' ? "bg-brand-50 border-brand-500" :
                "bg-amber-50 border-amber-500"
              )}
            >
              <div className={cn(
                "p-2 rounded-xl h-10 w-10 flex items-center justify-center shrink-0",
                reminder.severity === 'critical' ? "bg-red-100 text-red-600" :
                reminder.severity === 'high' ? "bg-brand-100 text-brand-600" :
                "bg-amber-100 text-amber-600"
              )}>
                {reminder.type === 'deadline' ? <AlertCircle className="w-5 h-5" /> : 
                 reminder.type === 'upcoming_event' ? <Clock className="w-5 h-5" /> : 
                 <CalendarIcon className="w-5 h-5" />}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className={cn(
                    "font-bold text-sm",
                    reminder.severity === 'critical' ? "text-red-900" :
                    reminder.severity === 'high' ? "text-brand-900" :
                    "text-amber-900"
                  )}>{reminder.title}</h4>
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">{reminder.time}</span>
                </div>
                <p className={cn(
                  "text-xs mt-1",
                  reminder.severity === 'critical' ? "text-red-700" :
                  reminder.severity === 'high' ? "text-brand-700" :
                  "text-amber-700"
                )}>{reminder.description}</p>
              </div>
              
              <button className="self-center p-2 rounded-lg hover:bg-black/5">
                <ArrowRight className="w-4 h-4 opacity-40" />
              </button>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-slate-200" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">Clear Skies!</h3>
            <p className="text-sm text-slate-400 mt-2 max-w-sm mx-auto">
              No urgent alerts or upcoming deadlines detected for the next few hours. Enjoy your quiet time!
            </p>
          </div>
        )}

        <div className="mt-12 bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <Info className="w-4 h-4 text-brand-400" />
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Pro Tip</span>
            </div>
            <h3 className="text-xl font-bold mb-3 font-display">Study Habit Optimization</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-6 max-w-lg">
              Chronos has observed you're most productive between 10 AM and 12 PM. We've blocked this time for "Focus Study" session tomorrow.
            </p>
            <div className="flex gap-4">
              <button className="px-5 py-2 bg-brand-500 rounded-xl text-xs font-bold hover:bg-brand-600 transition-all">Accept Recommendation</button>
              <button className="px-5 py-2 bg-white/5 rounded-xl text-xs font-bold hover:bg-white/10 transition-all">Dismiss</button>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
        </div>
      </div>
    </div>
  );
};
