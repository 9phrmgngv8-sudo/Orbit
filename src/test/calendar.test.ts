import {describe,it,expect} from 'vitest';
import {parseCalendar,eventDate} from '@/lib/calendar';
describe('calendar imports',()=>{it('reads events from an interoperable ICS calendar without changing all-day dates',()=>{const rows=parseCalendar('BEGIN:VCALENDAR\r\nVERSION:2.0\r\nBEGIN:VEVENT\r\nUID:1\r\nDTSTART;VALUE=DATE:20261023\r\nDTEND;VALUE=DATE:20261024\r\nSUMMARY:My event\r\nEND:VEVENT\r\nEND:VCALENDAR');const event=rows[0];if(!event)throw new Error('Missing event');expect(event.title).toBe('My event');expect(event.allDay).toBe(true);expect(eventDate(event)).toBe('2026-10-23');});});
