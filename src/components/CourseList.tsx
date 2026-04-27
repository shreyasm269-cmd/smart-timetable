import React, { useState } from 'react';
import { useCalendar } from '../context/CalendarContext';
import { BookOpen, Plus, Trash2, GraduationCap, Clock, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';

export const CourseList: React.FC = () => {
  const { courses, addCourse, deleteCourse, events } = useCalendar();
  const [showAdd, setShowAdd] = useState(false);
  const [newCourse, setNewCourse] = useState({ name: '', code: '', color: '#0ea5e9' });

  const handleAdd = () => {
    if (newCourse.name) {
      addCourse(newCourse);
      setNewCourse({ name: '', code: '', color: '#0ea5e9' });
      setShowAdd(false);
    }
  };

  const colors = [
    { name: 'Sky', hex: '#0ea5e9' },
    { name: 'Emerald', hex: '#10b981' },
    { name: 'Amber', hex: '#f59e0b' },
    { name: 'Red', hex: '#ef4444' },
    { name: 'Violet', hex: '#8b5cf6' },
    { name: 'Pink', hex: '#ec4899' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">My Courses</h2>
          <p className="text-sm text-slate-500 mt-1">Manage your academic subjects and tracks.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2 bg-brand-500 text-white rounded-xl text-sm font-bold hover:bg-brand-600 transition-all shadow-sm shadow-brand-500/20"
        >
          <Plus className="w-4 h-4" />
          Add Course
        </button>
      </div>

      {showAdd && (
        <div className="bg-white p-6 rounded-2xl border-2 border-brand-100 shadow-xl animate-in fade-in slide-in-from-top-4 duration-200">
          <h3 className="font-bold text-slate-800 mb-4">New Course Registration</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase">Course Name</label>
              <input 
                value={newCourse.name}
                onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
                placeholder="e.g. Software Engineering"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase">Course Code</label>
              <input 
                value={newCourse.code}
                onChange={(e) => setNewCourse({ ...newCourse, code: e.target.value })}
                placeholder="e.g. CS301"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
              />
            </div>
          </div>
          <div className="mt-4 space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase">Theme Color</label>
            <div className="flex gap-3">
              {colors.map(c => (
                <button
                  key={c.hex}
                  onClick={() => setNewCourse({ ...newCourse, color: c.hex })}
                  className={cn(
                    "w-8 h-8 rounded-full border-2 transition-all p-1",
                    newCourse.color === c.hex ? "border-slate-800 scale-110" : "border-transparent"
                  )}
                >
                  <div className="w-full h-full rounded-full" style={{ backgroundColor: c.hex }}></div>
                </button>
              ))}
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button onClick={() => setShowAdd(false)} className="px-4 py-2 text-sm font-bold text-slate-500 hover:text-slate-700">Cancel</button>
            <button onClick={handleAdd} className="px-6 py-2 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800">Save Course</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map(course => {
          const courseEvents = events.filter(e => e.title.toLowerCase().includes(course.name.toLowerCase()) || e.title.toLowerCase().includes(course.code?.toLowerCase() || ''));
          return (
            <div key={course.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden group hover:border-brand-200 transition-all">
              <div className="h-2" style={{ backgroundColor: course.color }}></div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className={cn("p-3 rounded-xl")} style={{ backgroundColor: `${course.color}15`, color: course.color }}>
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <button 
                    onClick={() => deleteCourse(course.id)}
                    className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                
                <h3 className="text-lg font-bold text-slate-800 leading-tight">{course.name}</h3>
                <p className="text-sm font-bold text-slate-400 mt-1">{course.code || 'NO CODE'}</p>
                
                <div className="mt-6 pt-6 border-t border-slate-50 grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Lectures</p>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-sm font-bold text-slate-700">{courseEvents.filter(e => e.type === 'class').length}</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Progress</p>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-sm font-bold text-slate-700">0%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
