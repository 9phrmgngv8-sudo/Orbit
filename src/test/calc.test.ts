import { it, expect } from 'vitest';
import { evalAmount } from '@/lib/calc';
it('plain amount',()=>expect(evalAmount('230')).toBe(230));
it('math',()=>expect(evalAmount('230 x 2 + 40')).toBe(500));
it('commas and parens',()=>expect(evalAmount('(1,000-200)/4')).toBe(200));
it('rejects code',()=>expect(evalAmount('alert(1)')).toBeNull());
