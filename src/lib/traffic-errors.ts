export function trafficFailure(status: number, body: string): string {
 if(status===403){
  let reason='';try{const error=JSON.parse(body) as {error?:{details?:{reason?:string}[]}};reason=error.error?.details?.find(d=>d.reason)?.reason??'';}catch{/* unknown provider response */}
  if(reason==='SERVICE_DISABLED')return 'Traffic is unavailable because Routes API is disabled in the connected Google account. The account owner needs to enable Routes API in Google Cloud.';
  if(reason==='API_KEY_SERVICE_BLOCKED')return 'The connected Google account does not allow Routes API. The account owner needs to add Routes API to its allowed services in Google Cloud.';
  if(reason==='API_KEY_HTTP_REFERRER_BLOCKED')return 'The connected Google server key allows website requests only. The account owner needs to configure it for server requests in Google Cloud; keep browser-key restrictions unchanged.';
  return 'Google Maps denied this request. The account owner needs to check the connected account’s permissions and billing.';
 }
 return status===400?'Could not find that route. Check both places.':'Live traffic is unavailable. Try again later.';
}