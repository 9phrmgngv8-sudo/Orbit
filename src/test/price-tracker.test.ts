import { describe, it, expect } from 'vitest';
import { belowTarget, cheapestOffer } from '@/lib/price-tracker';
const o=(store:string,price:number,currency='USD')=>({store,title:'X',url:`https://${store}.com/x`,price,currency});
describe('price tracker rules',()=>{
 it('alerts when the lowest price is at or below the target',()=>{expect(belowTarget(200,200)).toBe(true);expect(belowTarget(199.99,200)).toBe(true);expect(belowTarget(200.01,200)).toBe(false);expect(belowTarget(150,undefined)).toBe(false);});
 it('picks the cheapest offer without mixing currencies',()=>{expect(cheapestOffer([o('a',228),o('b',179.99),o('c',150,'GBP')])?.store).toBe('b');});
});

import { convertOffers, sortConverted } from '@/lib/price-tracker';
describe('currency conversion and order',()=>{
 const offers=[{store:'A',title:'x',url:'https://a.com',price:100,currency:'USD'},{store:'B',title:'x',url:'https://b.com',price:300,currency:'SAR'},{store:'C',title:'x',url:'https://c.com',price:50,currency:'XYZ'}];
 it('converts to the chosen currency',()=>{const r=convertOffers(offers,'SAR',{USD:0.2667});expect(r[0]?.converted).toBeCloseTo(374.95,1);expect(r[1]?.converted).toBe(300);expect(r[2]?.converted).toBeUndefined();});
 it('orders cheapest to highest, unconverted last',()=>{expect(sortConverted(convertOffers(offers,'SAR',{USD:0.2667})).map(o=>o.store)).toEqual(['B','A','C']);});
});
