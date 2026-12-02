import {describe,it,expect} from 'vitest';
import {hasBusinessRole,majorAmount} from '@/lib/business';
describe('business permissions and amounts',()=>{
 it('only permits the designated business role',()=>{expect(hasBusinessRole([{role:'business_owner'}])).toBe(true);expect(hasBusinessRole([{role:'user'}])).toBe(false);expect(hasBusinessRole([])).toBe(false);});
 it('keeps dollar and zero-decimal sales amounts correct',()=>{expect(majorAmount('299','USD')).toBe(2.99);expect(majorAmount('299','JPY')).toBe(299);});
});