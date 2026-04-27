import React from 'react';
import { useCalendar } from '../context/CalendarContext';
import { CheckSquare, Square, Trash2, Calendar as CalendarIcon, Tag, AlertCircle } from 'lucide-react';
import { format, parseISO, isPast } from 'date-fns';
import { cn } from '../lib/utils';

export const TaskList: React.FC = () => {
  const { tasks, toggleTask, deleteTask, addTask } = useCalendar();

  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
    return a.dueDate.localeCompare(b.dueDate);
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Your Assignments</h2>
        <div className="flex gap-2">
           <button 
             onClick={() => addTask({
               title: 'New Research Task',
               dueDate: new Date().toISOString(),
               priority: 'high'
             })}
             className="px-4 py-2 bg-brand-500 text-white rounded-xl text-sm font-bold hover:bg-brand-600 transition-all shadow-sm"
           >
             New Assignment
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'All', count: tasks.length, color: 'bg-slate-100 text-slate-600' },
          { label: 'Active', count: tasks.filter(t => !t.isCompleted).length, color: 'bg-brand-100 text-brand-600' },
          { label: 'High Priority', count: tasks.filter(t => t.priority === 'high' && !t.isCompleted).length, color: 'bg-red-100 text-red-600' },
          { label: 'Overdue', count: tasks.filter(t => isPast(parseISO(t.dueDate)) && !t.isCompleted).length, color: 'bg-amber-100 text-amber-600' },
        ].map(cat => (
          <div key={cat.label} className="bg-white p-4 rounded-xl border border-slate-200 text-center">
            <span className={cn("text-xs font-bold px-2 py-1 rounded-full mb-2 inline-block", cat.color)}>{cat.count}</span>
            <p className="text-xs font-semibold text-slate-500">{cat.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {sortedTasks.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {sortedTasks.map((task) => (
              <div 
                key={task.id} 
                className={cn(
                  "p-4 flex items-center gap-4 hover:bg-slate-50 transition-colors group",
                  task.isCompleted && "opacity-60"
                )}
              >
                <button 
                  onClick={() => toggleTask(task.id)}
                  className="shrink-0 text-slate-400 hover:text-brand-500 transition-colors"
                >
                  {task.isCompleted ? <CheckSquare className="w-6 h-6 text-brand-500" /> : <Square className="w-6 h-6" />}
                </button>
                
                <div className="flex-1 min-w-0">
                  <h4 className={cn("font-bold text-slate-800 truncate", task.isCompleted && "line-through text-slate-400")}>
                    {task.title}
                  </h4>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="flex items-center gap-1 text-[10px] font-bold text-slate-500 italic">
                      <CalendarIcon className="w-3 h-3" />
                      {format(parseISO(task.dueDate), 'MMM d, yyyy')}
                    </span>
                    <span className={cn(
                      "flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider",
                      task.priority === 'high' ? "text-red-500" :
                      task.priority === 'medium' ? "text-amber-500" :
                      "text-blue-500"
                    )}>
                      <Tag className="w-3 h-3" />
                      {task.priority}
                    </span>
                    {isPast(parseISO(task.dueDate)) && !task.isCompleted && (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 px-1.5 rounded">
                        <AlertCircle className="w-3 h-3" />
                        Overdue
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => deleteTask(task.id)}
                    className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <CheckSquare className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-500 font-medium text-sm">No assignments found. Add one manually or chat with Chronos!</p>
          </div>
        )}
      </div>
    </div>
  );
};
