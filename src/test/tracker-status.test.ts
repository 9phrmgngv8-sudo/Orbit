import {describe,it,expect} from 'vitest';
import {trackerStatuses} from '@/lib/tracker-status';
import {widgetKinds} from '@/lib/tracking';
describe('tracker status rules',()=>{
 it('reports the configured one-minute feeds including consent-based Google cards',()=>{expect(trackerStatuses.filter(row=>row.refreshMs===60_000).map(row=>row.kind)).toEqual(['travel','calendar','gmail','invest','metals']);});
 it('does not misrepresent daily currency rates as minute quotes',()=>{expect(trackerStatuses.find(row=>row.kind==='exchange')?.refreshMs).toBe(3_600_000);});
 it('covers every tracker exactly once',()=>{expect(trackerStatuses.map(row=>row.kind).sort()).toEqual([...widgetKinds].sort());});
});