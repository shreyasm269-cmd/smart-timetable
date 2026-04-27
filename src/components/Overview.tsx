import React, { useState } from 'react';
import { useCalendar } from '../context/CalendarContext';
import { Calendar, Clock, AlertTriangle, CheckCircle2, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { format, isToday, parseISO } from 'date-fns';
import { cn } from '../lib/utils';
import { CalendarEvent, Conflict } from '../types';
import { suggestConflictResolution } from '../services/geminiService';

export const Overview: React.FC = () => {
  const { events, tasks, conflicts } = useCalendar();
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<{ conflictId: string; text: string } | null>(null);

  const handleResolve = async (conflict: Conflict) => {
    setResolvingId(conflict.id);
    setSuggestion(null);
    try {
      const conflictingEvents = conflict.eventIds
        .map(id => events.find(e => e.id === id))
        .filter((e): e is CalendarEvent => !!e);
      
      const res = await suggestConflictResolution(conflictingEvents, events);
      setSuggestion({ conflictId: conflict.id, text: res });
    } catch (error) {
      console.error(error);
    } finally {
      setResolvingId(null);
    }
  };

  const todaysEvents = events.filter(e => isToday(parseISO(e.startTime)))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  
  const upcomingTasks = tasks.filter(t => !t.isCompleted)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const stats = [
    { label: 'Classes Today', value: todaysEvents.filter(e => e.type === 'class').length, icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Conflicts', value: conflicts.length, icon: AlertTriangle, color: conflicts.length > 0 ? 'text-red-600' : 'text-slate-400', bg: conflicts.length > 0 ? 'bg-red-50' : 'bg-slate-50' },
    { label: 'Pending Tasks', value: upcomingTasks.length, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5">
            <div className="flex items-center justify-between mb-4">
              <div className={cn("p-3 rounded-xl", stat.bg)}>
                <stat.icon className={cn("w-6 h-6", stat.color)} />
              </div>
              <span className="text-3xl font-bold font-display">{stat.value}</span>
            </div>
            <p className="text-sm font-medium text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Today's Schedule */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-800">Today's Schedule</h3>
            <button className="text-xs font-semibold text-brand-600 flex items-center gap-1 hover:underline">
              View Calendar <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="flex-1 p-6 space-y-4">
            {todaysEvents.length > 0 ? todaysEvents.map((event) => (
              <div key={event.id} className="flex gap-4">
                <div className="w-16 text-right pt-0.5">
                  <span className="text-xs font-bold text-slate-400 uppercase">{format(parseISO(event.startTime), 'HH:mm')}</span>
                </div>
                <div className={cn(
                  "flex-1 p-3 rounded-xl border-l-4",
                  event.type === 'class' ? "bg-blue-50 border-blue-500 text-blue-900" :
                  event.type === 'study' ? "bg-emerald-50 border-emerald-500 text-emerald-900" :
                  event.type === 'exam' ? "bg-red-50 border-red-500 text-red-900" :
                  "bg-slate-50 border-slate-500 text-slate-900"
                )}>
                  <p className="text-sm font-bold">{event.title}</p>
                  <p className="text-xs opacity-70 mt-0.5">{event.description || 'No description'}</p>
                </div>
              </div>
            )) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Calendar className="w-12 h-12 text-slate-200 mb-4" />
                <p className="text-slate-400 text-sm font-medium">Your schedule is clear for today!</p>
              </div>
            )}
          </div>
        </div>

        {/* Conflicts Alert */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-800">Conflict Health</h3>
            <span className={cn(
              "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase",
              conflicts.length > 0 ? "bg-red-100 text-red-600" : "bg-emerald-100 text-emerald-600"
            )}>
              {conflicts.length > 0 ? 'Action Required' : 'Optimal'}
            </span>
          </div>
          <div className="flex-1 p-6 space-y-4">
            {conflicts.length > 0 ? conflicts.map((conflict) => {
              const conflictingEvents = conflict.eventIds
                .map(id => events.find(e => e.id === id))
                .filter((e): e is CalendarEvent => !!e);

              return (
                <div key={conflict.id} className="bg-red-50 border border-red-100 p-4 rounded-xl flex gap-4 items-start">
                  <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-red-900">{conflict.description}</p>
                    
                    <div className="mt-2 space-y-1">
                      {conflictingEvents.map(event => (
                        <div key={event.id} className="text-[11px] font-medium text-red-700 flex items-center gap-2">
                          <div className="w-1 h-1 rounded-full bg-red-400 shrink-0" />
                          <span className="truncate">{event.title}</span>
                          <span className="text-[10px] opacity-60">({format(parseISO(event.startTime), 'HH:mm')})</span>
                        </div>
                      ))}
                    </div>

                    <button 
                      onClick={() => handleResolve(conflict)}
                      disabled={resolvingId === conflict.id}
                      className="text-xs font-bold text-red-600 mt-3 hover:underline flex items-center gap-1 disabled:opacity-50"
                    >
                      {resolvingId === conflict.id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Sparkles className="w-3 h-3" />
                      )}
                      Suggest Reschedule with AI →
                    </button>

                    {suggestion && suggestion.conflictId === conflict.id && (
                      <div className="mt-3 p-3 bg-white border border-red-100 rounded-lg text-xs text-red-800 animate-in fade-in slide-in-from-top-1">
                        <div className="font-bold flex items-center gap-1 mb-1">
                          <Sparkles className="w-3 h-3 text-brand-500" />
                          AI Suggestion:
                        </div>
                        {suggestion.text}
                      </div>
                    )}
                  </div>
                </div>
              );
            }) : (
              <div className="flex flex-col items-center justify-center py-12 text-center px-8">
                <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                </div>
                <h4 className="font-bold text-slate-800">No conflicts detected</h4>
                <p className="text-slate-400 text-xs mt-2">Your AI agent is continuously monitoring your schedule for optimal time management.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
