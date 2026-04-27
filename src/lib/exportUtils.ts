import { CalendarEvent } from '../types';
import { format, parseISO } from 'date-fns';

export function exportToICS(events: CalendarEvent[]) {
  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Chronos//Smart Timetable//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ];

  events.forEach(event => {
    const start = parseISO(event.startTime);
    const end = parseISO(event.endTime);
    
    // Format: YYYYMMDDTHHMMSSZ
    const formatDate = (date: Date) => format(date, "yyyyMMdd'T'HHmmss'Z'");

    icsLines.push('BEGIN:VEVENT');
    icsLines.push(`UID:${event.id}@chronos.app`);
    icsLines.push(`DTSTAMP:${formatDate(new Date())}`);
    icsLines.push(`DTSTART:${formatDate(start)}`);
    icsLines.push(`DTEND:${formatDate(end)}`);
    icsLines.push(`SUMMARY:${event.title}`);
    icsLines.push(`DESCRIPTION:${event.description || ''}`);
    icsLines.push(`LOCATION:${event.location || ''}`);
    icsLines.push('END:VEVENT');
  });

  icsLines.push('END:VCALENDAR');

  const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'chronos-schedule.ics');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
