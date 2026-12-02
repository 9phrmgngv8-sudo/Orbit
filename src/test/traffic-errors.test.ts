import { describe, expect, it } from 'vitest';
import { trafficFailure } from '@/lib/traffic-errors';
describe('traffic connection failures',()=>{
 it('identifies a disabled Routes service without hiding it as a route error',()=>{
  expect(trafficFailure(403,JSON.stringify({error:{details:[{reason:'SERVICE_DISABLED'}]}}))).toContain('Routes API is disabled');
 });
 it('does not mistake unknown failures for disabled services',()=>{
  expect(trafficFailure(503,'unavailable')).toBe('Live traffic is unavailable. Try again later.');
  expect(trafficFailure(403,'unavailable')).not.toContain('is disabled');
 });
});