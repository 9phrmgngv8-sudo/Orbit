import {describe,it,expect} from 'vitest';
import {convertCityAmounts,aggregateCityEvidence,clearCityBudget,comparableBudgets,type CityEvidence} from '@/lib/city-costs';
describe('city currency conversion',()=>{
 it('converts 3672.5 AED to 1000 USD using units per target currency',()=>{expect(convertCityAmounts([3672.5], 'AED','USD',{AED:3.6725})).toEqual([1000]);});
 it('does not invent an exchange rate',()=>{expect(convertCityAmounts([3750],'SAR','USD',{})).toBe(null);});
 const rent:CityEvidence={category:'rent',url:'https://example.com/rent',amount:60000,currency:'SAR',period:'year',published:'2026-10-01',basis:'one-adult',quote:'Annual one bedroom rent outside centre is SAR 60000'};
 it('normalizes annual rent before conversion',()=>{const result=aggregateCityEvidence([rent],'USD',{SAR:3.75},Date.parse('2026-11-09'));expect(result.amounts[0]).toBe(1333.33);});
 it('keeps absent categories unknown',()=>{expect(aggregateCityEvidence([rent],'SAR',{},Date.parse('2026-11-09')).covered).toEqual([true,false,false,false,false,false]);});
 it('rejects stale evidence',()=>{expect(aggregateCityEvidence([{...rent,published:'2020-01-01'}],'SAR',{},Date.parse('2026-11-09')).covered[0]).toBe(false);});
 it('uses independent sources rather than first search rank',()=>{const result=aggregateCityEvidence([rent,{...rent,url:'https://second.example/rent',amount:84000},{...rent,url:'https://third.example/rent',amount:72000}],'SAR',{},Date.parse('2026-11-09'));expect(result.amounts[0]).toBe(6000);});
 it('clears old city amounts when Riyadh changes to Dubai',()=>{expect(clearCityBudget({city:'Riyadh',amounts:[5000,300,1000,200,100,300],source:'Old',date:'2026-10-01'},'Dubai').amounts).toEqual([0,0,0,0,0,0]);});
 it('does not declare a city cheaper using missing costs',()=>{expect(comparableBudgets([{city:'Riyadh',amounts:[5000,300,1000,200,100,300]},{city:'Dubai',amounts:[7000,0,0,0,0,0]}])).toBe(false);});
 it('does not compare legacy web estimates with unverified currency',()=>{expect(comparableBudgets([{city:'Riyadh',amounts:[1,1,1,1,1,1],source:'Estimate from old'},{city:'Dubai',amounts:[2,2,2,2,2,2]}],'USD')).toBe(false);});
});
