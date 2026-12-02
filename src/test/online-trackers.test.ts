import { describe,it,expect } from 'vitest';
import { targetReached, dueRenewals, trackerOptionsSchema,renewalSchema,renewalOccurrences,completeRenewal } from '@/lib/online-trackers';
describe('online tracker rules',()=>{
 it('places monthly charges on real calendar dates and advances a completed bill',()=>{const item=renewalSchema.parse({id:'bill',title:'Internet bill',due:'2026-01-31T10:00:00Z',amount:149,currency:'SAR',repeat:'monthly',done:false,remind:true,notified:false});expect(renewalOccurrences(item,Date.parse('2026-02-01T00:00:00Z'),Date.parse('2026-03-01T00:00:00Z')).map(d=>d.toISOString())).toEqual(['2026-02-28T10:00:00.000Z']);expect(completeRenewal(item).due).toBe('2026-02-28T10:00:00.000Z');expect(completeRenewal({...item,repeat:'once'}).done).toBe(true);});
 it('matches the selected exchange-rate direction and exact target',()=>{expect(targetReached(0.92,0.92,'above')).toBe(true);expect(targetReached(0.91,0.92,'above')).toBe(false);expect(targetReached(0.91,0.92,'below')).toBe(true);expect(targetReached(0.93,0.92,'below')).toBe(false);});
 it('accepts the user-selected calculation method and Asr school',()=>{expect(trackerOptionsSchema.parse({method:4,school:'1'})).toEqual({method:4,school:'1'});expect(trackerOptionsSchema.safeParse({method:999}).success).toBe(false);});
 it('notifies renewal dates only when due and not completed or previously notified',()=>{const item=renewalSchema.parse({id:'bill',title:'Internet bill',due:'2026-11-01T10:00:00Z',amount:149,currency:'SAR',done:false,remind:true,notified:false});expect(dueRenewals([item],Date.parse('2026-11-01T09:59:59Z'))).toHaveLength(0);expect(dueRenewals([item],Date.parse(item.due))).toHaveLength(1);expect(dueRenewals([{...item,done:true},{...item,notified:true}],Date.parse(item.due))).toHaveLength(0);});
});
import { flipPair } from '@/lib/online-trackers';
describe('flipPair',()=>{
 it('swaps currencies and inverts the target',()=>{expect(flipPair({base:'USD',quote:'SAR',target:4,targetDirection:'above'})).toMatchObject({base:'SAR',quote:'USD',target:0.25,targetDirection:'below'});});
 it('flipping twice restores the pair',()=>{expect(flipPair(flipPair({base:'EUR',quote:'JPY'}))).toMatchObject({base:'EUR',quote:'JPY'});});
});
