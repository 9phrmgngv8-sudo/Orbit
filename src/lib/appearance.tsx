import {createContext,useContext} from 'react';
import {translate} from './locales';
export type Appearance={language:string;mode:'light'|'dark'|'system';background:'default'|'forest'|'ocean'|'warm'};
export const defaultAppearance:Appearance={language:'en',mode:'system',background:'default'};
export const AppearanceContext=createContext<{appearance:Appearance;t:(key:string)=>string}>({appearance:defaultAppearance,t:key=>translate('en',key)});
export function useAppearance(){return useContext(AppearanceContext);}
