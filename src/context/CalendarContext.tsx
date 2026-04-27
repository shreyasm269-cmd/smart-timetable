import React, { createContext, useContext, useState, useEffect } from 'react';
import { CalendarEvent, Task, Conflict, Course } from '../types';
import { isWithinInterval, parseISO } from 'date-fns';

interface CalendarContextType {
  events: CalendarEvent[];
  tasks: Task[];
  conflicts: Conflict[];
  courses: Course[];
  settings: {
    userName: string;
    academicGoal: string;
    notificationsEnabled: boolean;
  };
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  updateEvent: (id: string, updates: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;
  addTask: (task: Omit<Task, 'id' | 'isCompleted'>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  addCourse: (course: Omit<Course, 'id'>) => void;
  deleteCourse: (id: string) => void;
  updateSettings: (updates: any) => void;
  clearData: () => void;
  checkConflicts: () => void;
}

const CalendarContext = createContext<CalendarContextType | undefined>(undefined);

export const CalendarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [settings, setSettings] = useState({
    userName: 'John Doe',
    academicGoal: 'GPA 4.0',
    notificationsEnabled: true
  });

  // Load from LocalStorage
  useEffect(() => {
    const savedEvents = localStorage.getItem('chronos_events');
    const savedTasks = localStorage.getItem('chronos_tasks');
    const savedCourses = localStorage.getItem('chronos_courses');
    const savedSettings = localStorage.getItem('chronos_settings');
    
    if (savedEvents) setEvents(JSON.parse(savedEvents));
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedSettings) setSettings(JSON.parse(savedSettings));
    
    if (savedCourses) {
      setCourses(JSON.parse(savedCourses));
    } else {
      // Seed initial courses if none exist
      const initialCourses: Course[] = [
        { id: 'c1', name: 'Software Engineering', code: 'SE', color: '#0ea5e9' },
        { id: 'c2', name: 'Indian Constitution', code: 'IC', color: '#f59e0b' },
        { id: 'c3', name: 'Python Programming', code: 'PY', color: '#10b981' },
        { id: 'c4', name: 'Java Programming', code: 'JV', color: '#ef4444' },
        { id: 'c5', name: 'Operating Systems', code: 'OS', color: '#8b5cf6' },
      ];
      setCourses(initialCourses);
      localStorage.setItem('chronos_courses', JSON.stringify(initialCourses));
    }
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    localStorage.setItem('chronos_events', JSON.stringify(events));
    detectConflicts();
  }, [events]);

  useEffect(() => {
    localStorage.setItem('chronos_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('chronos_courses', JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem('chronos_settings', JSON.stringify(settings));
  }, [settings]);

  const updateSettings = (updates: any) => {
    setSettings(prev => ({ ...prev, ...updates }));
  };

  const clearData = () => {
    localStorage.clear();
    setEvents([]);
    setTasks([]);
    setConflicts([]);
    setCourses([]);
    setSettings({
      userName: 'John Doe',
      academicGoal: 'GPA 4.0',
      notificationsEnabled: true
    });
  };

  const addEvent = (eventData: Omit<CalendarEvent, 'id'>) => {
    const newEvent: CalendarEvent = { 
      ...eventData, 
      id: Math.random().toString(36).substr(2, 9),
      description: eventData.description || '',
      location: eventData.location || ''
    };
    setEvents(prev => [...prev, newEvent]);
  };

  const updateEvent = (id: string, updates: Partial<CalendarEvent>) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const deleteEvent = (id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  const addTask = (taskData: Omit<Task, 'id' | 'isCompleted'>) => {
    const newTask: Task = { ...taskData, id: Math.random().toString(36).substr(2, 9), isCompleted: false };
    setTasks(prev => [...prev, newTask]);
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const addCourse = (courseData: Omit<Course, 'id'>) => {
    const newCourse: Course = { ...courseData, id: Math.random().toString(36).substr(2, 9) };
    setCourses(prev => [...prev, newCourse]);
  };

  const deleteCourse = (id: string) => {
    setCourses(prev => prev.filter(c => c.id !== id));
  };

  const detectConflicts = () => {
    const newConflicts: Conflict[] = [];
    for (let i = 0; i < events.length; i++) {
      for (let j = i + 1; j < events.length; j++) {
        const e1 = events[i];
        const e2 = events[j];
        
        const start1 = parseISO(e1.startTime);
        const end1 = parseISO(e1.endTime);
        const start2 = parseISO(e2.startTime);
        const end2 = parseISO(e2.endTime);

        if (
          isWithinInterval(start2, { start: start1, end: end1 }) ||
          isWithinInterval(end2, { start: start1, end: end1 }) ||
          isWithinInterval(start1, { start: start2, end: end2 })
        ) {
          newConflicts.push({
            id: `conflict-${e1.id}-${e2.id}`,
            eventIds: [e1.id, e2.id],
            description: `Overlap between "${e1.title}" and "${e2.title}"`,
            severity: 'critical'
          });
        }
      }
    }
    setConflicts(newConflicts);
  };

  return (
    <CalendarContext.Provider value={{ 
      events, tasks, conflicts, courses, settings,
      addEvent, updateEvent, deleteEvent, 
      addTask, toggleTask, deleteTask,
      addCourse, deleteCourse,
      updateSettings, clearData,
      checkConflicts: detectConflicts 
    }}>
      {children}
    </CalendarContext.Provider>
  );
};

export const useCalendar = () => {
  const context = useContext(CalendarContext);
  if (!context) throw new Error('useCalendar must be used within a CalendarProvider');
  return context;
};
