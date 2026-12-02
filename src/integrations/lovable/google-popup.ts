import type {GoogleConnector} from '@/lib/google-connections';
export async function authorizeGooglePopup(connectorId:GoogleConnector,start:()=>Promise<{authorizationUrl:string}>,finish:(code:string)=>Promise<unknown>){
 const popup=window.open('','orbit-google','width=600,height=720');if(!popup)throw new Error('Allow popups to connect your Google account.');
 try{const {authorizationUrl}=await start();const code=await new Promise<string>((resolve,reject)=>{
 const cleanup=()=>{window.removeEventListener('message',listener);clearInterval(poll);clearTimeout(timeout);};
 const listener=(e:MessageEvent)=>{if(e.origin!==window.location.origin||e.source!==popup||e.data?.connectorId!==connectorId||!['appUserConnectorOAuthComplete','appUserConnectorOAuthFailed'].includes(e.data?.type))return;cleanup();if(e.data.type==='appUserConnectorOAuthComplete'&&typeof e.data.code==='string')resolve(e.data.code);else reject(new Error('Google connection did not complete.'));};
 window.addEventListener('message',listener);const poll=setInterval(()=>{if(popup.closed){cleanup();reject(new Error('Google connection was cancelled.'));}},500);const timeout=setTimeout(()=>{cleanup();reject(new Error('Google connection timed out.'));},300000);popup.location.href=authorizationUrl;
 });await finish(code);}finally{popup.close();}
}