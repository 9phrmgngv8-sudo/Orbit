import {createContext,useContext} from 'react';
export const DashboardAccountContext=createContext({signedIn:false,openSignIn:()=>{}});
export const useDashboardAccount=()=>useContext(DashboardAccountContext);