import React from 'react';
import { useCalendar } from '../context/CalendarContext';
import { CalendarView } from './CalendarView';
import { TaskList } from './TaskList';
import { Overview } from './Overview';
import { CourseList } from './CourseList';
import { Settings } from './Settings';
import { Reminders } from './Reminders';
import { motion, AnimatePresence } from 'motion/react';

interface DashboardProps {
  activeTab: string;
}

export const Dashboard: React.FC<DashboardProps> = ({ activeTab }) => {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -10 }}
        transition={{ duration: 0.2 }}
        className="h-full"
      >
        {activeTab === 'dashboard' && <Overview />}
        {activeTab === 'calendar' && <CalendarView />}
        {activeTab === 'tasks' && <TaskList />}
        {activeTab === 'courses' && <CourseList />}
        {activeTab === 'reminders' && <Reminders />}
        {activeTab === 'settings' && <Settings />}
      </motion.div>
    </AnimatePresence>
  );
};
