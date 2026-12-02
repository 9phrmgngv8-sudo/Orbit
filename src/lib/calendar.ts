import ICAL from 'ical.js';
export type CalendarEvent = {title:string;start:string;end:string;allDay:boolean};
export function parseCalendar(text:string):CalendarEvent[]{
 const root=new ICAL.Component(ICAL.parse(text));
 return root.getAllSubcomponents('vevent').slice(0,200).map(component=>{const event=new ICAL.Event(component);return {title:event.summary||'Untitled event',start:event.startDate.toString(),end:event.endDate.toString(),allDay:event.startDate.isDate};}).sort((a,b)=>a.start.localeCompare(b.start));
}
export function eventDate(event:CalendarEvent){return event.allDay?event.start.slice(0,10):new Date(event.start).toLocaleDateString('en',{month:'short',day:'numeric'});}
