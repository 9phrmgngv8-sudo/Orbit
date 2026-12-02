import {z} from 'zod';
export const googleConnectorSchema=z.enum(['google_calendar','google_mail']);
export type GoogleConnector=z.infer<typeof googleConnectorSchema>;
export const googleScopes:Record<GoogleConnector,string[]>={
 google_calendar:['https://www.googleapis.com/auth/userinfo.email','https://www.googleapis.com/auth/calendar.readonly'],
 google_mail:['https://www.googleapis.com/auth/userinfo.email','https://www.googleapis.com/auth/gmail.readonly'],
};
export const googleEventSchema=z.object({id:z.string(),title:z.string(),start:z.string(),end:z.string(),allDay:z.boolean(),calendar:z.string(),link:z.string().optional()});
export type GoogleEvent=z.infer<typeof googleEventSchema>;
export function normalizeGoogleEvent(value:unknown,calendar:string):GoogleEvent|null{
 const parsed=z.object({id:z.string(),summary:z.string().optional(),status:z.string().optional(),htmlLink:z.string().url().optional(),start:z.object({date:z.string().optional(),dateTime:z.string().optional()}),end:z.object({date:z.string().optional(),dateTime:z.string().optional()})}).safeParse(value);
 if(!parsed.success||parsed.data.status==='cancelled')return null;
 const e=parsed.data,start=e.start.date??e.start.dateTime,end=e.end.date??e.end.dateTime;
 if(!start||!end)return null;
 return {id:e.id,title:e.summary??'Untitled event',start,end,allDay:!!e.start.date,calendar,...(e.htmlLink?{link:e.htmlLink}:{})};
}
export function calendarEventActive(event:{end:string;allDay:boolean},now:number){return event.allDay?event.end.slice(0,10)>new Date(now).toISOString().slice(0,10):Date.parse(event.end)>now;}
export function allDayLastDate(exclusiveEnd:string){const d=new Date(`${exclusiveEnd.slice(0,10)}T12:00:00Z`);d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10);}