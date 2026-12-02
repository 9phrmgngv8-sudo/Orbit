export type Task={id:string;title:string;due:string;priority:'low'|'normal'|'high';done:boolean;remind:boolean;notified:boolean};
export function taskInView(task:Task,view:string,now:number){if(view==='Completed')return task.done;if(task.done)return false;if(view==='Today')return !task.due||new Date(task.due).toDateString()===new Date(now).toDateString();return !task.due||new Date(task.due).getTime()>=now;}
export function dueTasks(tasks:Task[],now:number){return tasks.filter(t=>!t.done&&t.remind&&!t.notified&&t.due&&Date.parse(t.due)<=now);}
export const budgetCategories=['Rent','Utilities','Groceries','Transport','Healthcare','Other'] as const;
import type {CityEvidence} from './city-costs';
export type CityBudget={city:string;amounts:number[];source:string;date:string;evidence?:CityEvidence[]|undefined;covered?:boolean[]|undefined;basis?:string|undefined;estimateCurrency?:string|undefined};
export function budgetTotal(budget:CityBudget){return budget.amounts.reduce((sum,amount)=>sum+(Number.isFinite(amount)&&amount>0?amount:0),0);}
