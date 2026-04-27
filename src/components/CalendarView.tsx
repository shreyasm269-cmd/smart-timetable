import React, { useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { useCalendar } from '../context/CalendarContext';
import { format, startOfWeek, addDays, isSameDay, parseISO, addWeeks, addMonths, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import { cn } from '../lib/utils';
import { Plus, ChevronLeft, ChevronRight, Download, Printer } from 'lucide-react';
import { exportToICS } from '../lib/exportUtils';

export const CalendarView: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentView, setCurrentView] = useState<'Day' | 'Week' | 'Month'>('Week');
  const [activeQuickAdd, setActiveQuickAdd] = useState<string | null>(null);
  const [quickAddTitle, setQuickAddTitle] = useState('');
  const { events, addEvent, addTask } = useCalendar();

  const weekStart = startOfWeek(selectedDate);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const monthStart = startOfMonth(selectedDate);
  const monthEnd = endOfMonth(selectedDate);
  const calendarStart = startOfWeek(monthStart);
  const monthDays = eachDayOfInterval({
    start: calendarStart,
    end: addDays(calendarStart, 41) // 6 weeks
  });

  const hours = Array.from({ length: 14 }, (_, i) => i + 8); // 8 AM to 9 PM

  const navigateDate = (amount: number) => {
    if (currentView === 'Day') setSelectedDate(prev => addDays(prev, amount));
    else if (currentView === 'Week') setSelectedDate(prev => addDays(prev, amount * 7));
    else if (currentView === 'Month') setSelectedDate(prev => addMonths(prev, amount));
  };

  const getEventsForDayAndHour = (day: Date, hour: number) => {
    return events.filter(e => {
      const eStart = parseISO(e.startTime);
      return isSameDay(eStart, day) && eStart.getHours() === hour;
    });
  };

  const handleQuickAdd = () => {
    if (!quickAddTitle.trim() || !activeQuickAdd) return;

    const baseDate = selectedDate || new Date();
    const startTime = new Date(baseDate);
    startTime.setHours(9, 0, 0, 0); 
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

    if (activeQuickAdd === 'Assignment') {
      addTask({
        title: quickAddTitle,
        dueDate: startTime.toISOString(),
        priority: 'medium'
      });
    } else {
      addEvent({
        title: quickAddTitle,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        type: activeQuickAdd.toLowerCase() as any,
        location: 'TBD',
        description: 'Quick added from calendar'
      });
    }

    setQuickAddTitle('');
    setActiveQuickAdd(null);
  };

  return (
    <div className="flex gap-6 h-full">
      <div className="w-80 space-y-6">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm custom-calendar">
          <Calendar 
            onChange={(value) => setSelectedDate(value as Date)} 
            value={selectedDate}
            className="w-full border-none font-sans"
          />
        </div>

        <div className="bg-slate-900 p-6 rounded-2xl text-white shadow-xl">
          <h3 className="font-bold flex items-center gap-2 mb-4">
            <Plus className="w-4 h-4 text-brand-400" />
            Quick Add
          </h3>
          <p className="text-xs text-slate-400 mb-6 leading-relaxed">
            Click on a category to quickly schedule a session or deadline.
          </p>
          
          {activeQuickAdd ? (
            <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="text-[10px] font-bold text-brand-400 uppercase tracking-wider">Adding {activeQuickAdd}</div>
              <input 
                autoFocus
                placeholder="Enter title..."
                value={quickAddTitle}
                onChange={(e) => setQuickAddTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleQuickAdd()}
                className="w-full bg-slate-800 border-none rounded-lg px-3 py-2 text-sm text-white focus:ring-1 focus:ring-brand-500 outline-none"
              />
              <div className="flex gap-2">
                <button 
                  onClick={handleQuickAdd}
                  className="flex-1 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold py-2 rounded-lg transition-colors"
                >
                  Add
                </button>
                <button 
                  onClick={() => {
                    setActiveQuickAdd(null);
                    setQuickAddTitle('');
                  }}
                  className="px-3 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold py-2 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {['Class', 'Assignment', 'Exam', 'Study'].map(type => (
                <button 
                  key={type} 
                  onClick={() => setActiveQuickAdd(type)}
                  className="w-full text-left px-3 py-2 rounded-lg bg-slate-800 text-xs font-semibold hover:bg-slate-700 transition-colors"
                >
                   Add {type}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
             <h3 className="font-bold text-slate-800">
               {currentView === 'Day' && format(selectedDate, 'MMMM d, yyyy')}
               {currentView === 'Week' && `Week of ${format(weekStart, 'MMMM d, yyyy')}`}
               {currentView === 'Month' && format(selectedDate, 'MMMM yyyy')}
             </h3>
             <div className="flex gap-1">
                <button 
                  onClick={() => navigateDate(-1)}
                  className="p-1 hover:bg-slate-100 rounded"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => navigateDate(1)}
                  className="p-1 hover:bg-slate-100 rounded"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
             </div>
          </div>
          <div className="flex gap-2">
             <button 
               onClick={() => exportToICS(events)}
               className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-brand-600 transition-colors"
               title="Export to Calendar (.ics)"
             >
               <Download className="w-4 h-4" />
             </button>
             <button 
               onClick={() => window.print()}
               className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors"
               title="Print Schedule"
             >
               <Printer className="w-4 h-4" />
             </button>
             <div className="w-px h-6 bg-slate-100 mx-1 self-center" />
             {(['Day', 'Week', 'Month'] as const).map(view => (
               <button 
                 key={view} 
                 onClick={() => setCurrentView(view)}
                 className={cn(
                   "px-3 py-1 text-xs font-bold rounded-lg transition-colors",
                   currentView === view ? "bg-brand-500 text-white" : "text-slate-400 hover:text-slate-600"
                 )}
               >
                 {view}
               </button>
             ))}
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          {currentView === 'Month' ? (
            <div className="grid grid-cols-7 h-full min-w-[800px]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                <div key={d} className="h-10 border-b border-r border-slate-100 flex items-center justify-center bg-slate-50">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">{d}</span>
                </div>
              ))}
              {monthDays.map(day => {
                const dayEvents = events.filter(e => isSameDay(parseISO(e.startTime), day));
                return (
                  <div key={day.toString()} className={cn(
                    "min-h-[120px] border-b border-r border-slate-100 p-2 hover:bg-slate-50 transition-colors",
                    !isSameDay(format(day, 'MM'), format(selectedDate, 'MM')) ? "bg-slate-50/30 opacity-50" : ""
                  )}>
                    <span className={cn(
                      "text-xs font-bold",
                      isSameDay(day, new Date()) ? "w-6 h-6 flex items-center justify-center bg-brand-500 text-white rounded-full" : "text-slate-700"
                    )}>{format(day, 'd')}</span>
                    <div className="mt-2 space-y-1">
                      {dayEvents.slice(0, 3).map(event => (
                        <div key={event.id} className={cn(
                          "px-2 py-0.5 rounded text-[9px] font-bold truncate",
                          event.type === 'class' ? "bg-blue-100 text-blue-700" :
                          event.type === 'study' ? "bg-emerald-100 text-emerald-700" :
                          event.type === 'exam' ? "bg-red-100 text-red-700" :
                          "bg-slate-100 text-slate-700"
                        )}>
                          {event.title}
                        </div>
                      ))}
                      {dayEvents.length > 3 && (
                        <div className="text-[8px] font-bold text-slate-400 pl-1">
                          +{dayEvents.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className={cn(
              "grid min-w-[800px]",
              currentView === 'Day' ? "grid-cols-[80px_1fr]" : "grid-cols-[80px_repeat(7,1fr)]"
            )}>
             {/* Header */}
             <div className="h-10 border-b border-r border-slate-100"></div>
             {(currentView === 'Day' ? [selectedDate] : weekDays).map(day => (
               <div key={day.toString()} className={cn(
                 "h-10 border-b border-r border-slate-100 flex flex-col items-center justify-center",
                 isSameDay(day, new Date()) ? "bg-brand-50" : ""
               )}>
                 <span className="text-[10px] font-bold text-slate-400 uppercase">{format(day, 'EEE')}</span>
                 <span className={cn(
                   "text-sm font-bold",
                   isSameDay(day, new Date()) ? "text-brand-600" : "text-slate-700"
                 )}>{format(day, 'd')}</span>
               </div>
             ))}

             {/* Grid */}
             {hours.map(hour => (
               <React.Fragment key={hour}>
                 <div className="h-20 border-b border-r border-slate-100 flex items-start justify-center pt-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">{format(new Date().setHours(hour, 0), 'HH:mm')}</span>
                 </div>
                  {(currentView === 'Day' ? [selectedDate] : weekDays).map(day => {
                   const dayEvents = getEventsForDayAndHour(day, hour);
                   return (
                     <div key={day.toString() + hour} className="h-20 border-b border-r border-slate-100 p-1 relative hover:bg-slate-50/50 cursor-pointer group transition-colors">
                        {dayEvents.map(event => (
                          <div 
                            key={event.id} 
                            className={cn(
                              "absolute inset-x-1 top-1 bottom-1 rounded-lg p-2 text-[10px] overflow-hidden shadow-sm",
                              event.type === 'class' ? "bg-blue-500 text-white" :
                              event.type === 'study' ? "bg-emerald-500 text-white" :
                              event.type === 'exam' ? "bg-red-500 text-white" :
                              "bg-slate-700 text-white"
                            )}
                          >
                            <p className="font-bold leading-tight truncate">{event.title}</p>
                            <p className="opacity-80 leading-tight truncate">{event.location}</p>
                          </div>
                        ))}
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 flex items-center justify-center pointer-events-none">
                           <Plus className="w-4 h-4 text-brand-300" />
                        </div>
                     </div>
                   );
                 })}
               </React.Fragment>
             ))}
            </div>
          )}
        </div>
      </div>

      <style>{`
        .custom-calendar .react-calendar {
          border: none;
          width: 100%;
        }
        .react-calendar__navigation button:enabled:hover,
        .react-calendar__navigation button:enabled:focus {
          background-color: #f1f5f9;
        }
        .react-calendar__tile--now {
          background: #e0f2fe;
          color: #0369a1;
          font-weight: bold;
        }
        .react-calendar__tile--active {
          background: #0ea5e9 !important;
          color: white !important;
          border-radius: 8px;
        }
        .react-calendar__tile {
          padding: 0.75em 0.5em;
          border-radius: 8px;
        }
        @media print {
          .w-80, .border-b, button, .custom-calendar, .bg-slate-900 {
            display: none !important;
          }
          .flex-1 {
            width: 100% !important;
            border: none !important;
            box-shadow: none !important;
          }
          .grid {
            min-width: 100% !important;
          }
          body {
            background: white !important;
          }
          .overflow-auto {
            overflow: visible !important;
          }
        }
      `}</style>
    </div>
  );
};
