export type RefreshResult = 'loaded' | 'changed' | 'unchanged' | 'failed';

export function refreshResult(previous: string | undefined, current: string, failed: boolean): RefreshResult {
  if (failed) return 'failed';
  if (previous === undefined) return 'loaded';
  return previous === current ? 'unchanged' : 'changed';
}