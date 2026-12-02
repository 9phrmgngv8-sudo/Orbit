import {describe,it,expect} from 'vitest';
import {translateText} from '@/components/dashboard/page-translator';
describe('card sentence translations',()=>{
  it('translates fixed card copy into Arabic, Spanish and Hindi',()=>{
    for(const l of ['ar','es','hi'])expect(translateText(l,'No flights yet')).toBeTruthy();
  });
  it('leaves unknown user text untouched',()=>{expect(translateText('ar','My Dammam route')).toBeUndefined();});
});
