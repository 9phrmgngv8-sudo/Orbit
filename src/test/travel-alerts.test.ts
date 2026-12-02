import {describe,it,expect} from 'vitest';
import {matchesCountry,nwsAlertsSchema,weatherRefreshMs} from '@/lib/travel-alerts';
describe('official weather alerts',()=>{
 it('matches U.S. country aliases to U.S. locations without matching another country',()=>{
  for(const country of ['US','USA','U.S.','United States','United States of America']) expect(matchesCountry({country:'United States',country_code:'US'},country)).toBe(true);
  expect(matchesCountry({country:'Canada',country_code:'CA'},'USA')).toBe(false);
 });
 it('checks the official feed once per minute',()=>{expect(weatherRefreshMs).toBe(60_000);});
 it('preserves an official advisory and its source dates',()=>{
  const result=nwsAlertsSchema.parse({updated:'2026-10-31T22:00:00Z',features:[{id:'https://api.weather.gov/alerts/test',properties:{event:'Flood Advisory',severity:'Minor',headline:null,sent:'2026-10-31T21:00:00Z',expires:'2026-11-01T00:00:00Z',areaDesc:'Montgomery',description:'Flooding possible.',instruction:'Avoid flooded roads.'}}]});
  expect(result.features[0]?.properties.event).toBe('Flood Advisory');
  expect(result.features[0]?.properties.sent).toBe('2026-10-31T21:00:00Z');
 });
});