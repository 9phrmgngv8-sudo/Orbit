// Server-only: import inside createServerFn handlers, never from a component.
const requireEnv=(name:string)=>{const value=process.env[name];if(!value)throw new Error(`${name} is not configured`);return value;};
export async function authorizeAppUserOAuth(params:{gatewayBaseUrl:string;connectorId:string;appUserId:string;clientAPIKey:string;returnUrl:string;credentialsConfiguration?:Record<string,unknown>}){
 const res=await fetch(`${params.gatewayBaseUrl}/api/v1/app-users/oauth2/authorize`,{method:'POST',headers:{Authorization:`Bearer ${requireEnv('LOVABLE_API_KEY')}`,'Content-Type':'application/json','X-Client-Api-Key':params.clientAPIKey},body:JSON.stringify({connector_id:params.connectorId,app_user_id:params.appUserId,return_url:params.returnUrl,credentials_configuration:params.credentialsConfiguration})});
 const text=await res.text();if(!res.ok)throw new Error(`App User OAuth start failed (${res.status}): ${text}`);
 const body=JSON.parse(text) as {authorization_url?:string;session_id?:string};if(!body.authorization_url)throw new Error('Missing authorization URL');return {authorizationUrl:body.authorization_url,sessionId:body.session_id??''};
}
export async function exchangeAppUserOAuthCode(gatewayBaseUrl:string,code:string){
 const res=await fetch(`${gatewayBaseUrl}/api/v1/app-users/oauth2/exchange`,{method:'POST',headers:{Authorization:`Bearer ${requireEnv('LOVABLE_API_KEY')}`,'Content-Type':'application/json'},body:JSON.stringify({code})});
 const text=await res.text();if(!res.ok)throw new Error(`App User OAuth exchange failed (${res.status}): ${text}`);
 const body=JSON.parse(text) as {api_key?:string;connector_id?:string};if(!body.api_key||!body.connector_id)throw new Error('Missing Google connection');return {connectionAPIKey:body.api_key,connectorId:body.connector_id};
}
export async function callAsAppUser(params:{gatewayBaseUrl:string;connectorId:string;connectionAPIKey:string;path:string;requiredScopes?:string[];init?:RequestInit}){
 const headers=new Headers(params.init?.headers);headers.set('Authorization',`Bearer ${requireEnv('LOVABLE_API_KEY')}`);headers.set('X-Connection-Api-Key',params.connectionAPIKey);if(params.requiredScopes?.length)headers.set('X-Lovable-Required-Scopes',params.requiredScopes.join(' '));
 return fetch(`${params.gatewayBaseUrl}/${params.connectorId}${params.path.startsWith('/')?'':'/'}${params.path}`,{...params.init,headers});
}
export async function appUserReconnectRequired(res:Response){if(res.status!==401)return false;const body=await res.clone().json().catch(()=>null) as {type?:unknown}|null;return typeof body?.type==='string'&&body.type.startsWith('credential_');}
export async function disconnectAppUser(params:{gatewayBaseUrl:string;connectorId:string;connectionAPIKey:string}){
 const res=await fetch(`${params.gatewayBaseUrl}/api/v1/app-users/connection`,{method:'DELETE',headers:{Authorization:`Bearer ${requireEnv('LOVABLE_API_KEY')}`,'X-Connection-Api-Key':params.connectionAPIKey,'Content-Type':'application/json'},body:JSON.stringify({connector_id:params.connectorId})});if(!res.ok)throw new Error(`Google disconnect failed (${res.status}): ${await res.text()}`);
}