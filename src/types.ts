export type EventType = 'class' | 'assignment' | 'exam' | 'study' | 'other';

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startTime: string; // ISO string
  endTime: string; // ISO string
  type: EventType;
  location?: string;
  isCompleted?: boolean;
}

export interface Task {
  id: string;
  title: string;
  dueDate: string; // ISO string
  priority: 'low' | 'medium' | 'high';
  isCompleted: boolean;
  relatedEventId?: string;
}

export interface Conflict {
  id: string;
  eventIds: string[];
  description: string;
  severity: 'warning' | 'critical';
}

export interface Course {
  id: string;
  name: string;
  code?: string;
  instructor?: string;
  color: string;
}
