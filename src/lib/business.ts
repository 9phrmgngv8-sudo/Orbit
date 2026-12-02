export function hasBusinessRole(roles: { role: string }[]) {
  return roles.some(row => row.role === 'business_owner');
}
export function majorAmount(amount: string, currency: string) {
  return Number(amount) / (['JPY', 'KRW', 'VND'].includes(currency) ? 1 : 100);
}