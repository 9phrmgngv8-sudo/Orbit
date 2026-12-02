import {describe,it,expect} from 'vitest';
import {countdown,defaults,updateWidget} from '@/lib/tracking';
import {removeDuplicateCommutes} from '@/lib/dashboard-widgets';
describe('personal widgets',()=>{
  it('keeps saved commute configuration unchanged during cleanup',()=>{const commute=defaults.find(w=>w.kind==='traffic');if(!commute)throw new Error('Missing commute');expect(removeDuplicateCommutes([commute,{...commute,id:'copy'}])[0]).toBe(commute);});
 it('changes only the widget configured by its user',()=>{const first=defaults[0];if(!first)throw new Error('Missing default');const changed={...first,subject:'Tokyo',detail:'Japan'};const result=updateWidget(defaults,changed);expect(result[0]?.subject).toBe('Tokyo');expect(result[1]).toEqual(defaults[1]);expect(defaults[0]?.subject).toBe('Riyadh');});
 it('counts down to the selected date',()=>{expect(countdown('2026-12-20T09:00:00Z',Date.parse('2026-12-18T06:30:00Z'))).toEqual({days:2,hours:2,minutes:30});});
 it('never shows negative countdown values',()=>{expect(countdown('2026-01-01T00:00:00Z',Date.parse('2026-12-20T09:00:00Z'))).toEqual({days:0,hours:0,minutes:0});});
});
