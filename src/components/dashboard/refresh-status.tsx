import { useEffect, useRef, useState } from 'react';
import { refreshResult, type RefreshResult } from '@/lib/refresh-result';
import { useAppearance } from '@/lib/appearance';

// Observe the existing query; this component never starts an extra request.
export function RefreshStatus({ fetching, failed, updatedAt, readings }: {
  fetching: boolean;
  failed: boolean;
  updatedAt: number;
  readings: unknown;
}) {
  const { appearance } = useAppearance();
  const previous = useRef<string | undefined>(undefined);
  const lastCompletion = useRef(0);
  const [result, setResult] = useState<RefreshResult>('loaded');
  const fingerprint = JSON.stringify(readings) ?? '';
  useEffect(() => {
    if (fetching || failed || !updatedAt || lastCompletion.current === updatedAt) return;
    setResult(refreshResult(previous.current, fingerprint, false));
    previous.current = fingerprint;
    lastCompletion.current = updatedAt;
  }, [fetching, failed, updatedAt, fingerprint]);
  if (!fetching && !failed && !updatedAt) return null;
  const time = updatedAt ? new Date(updatedAt).toLocaleTimeString(appearance.language, { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '';
  return <p role="status" className="tracker-note text-muted-foreground">
    {fetching ? 'Checking latest available data…' : failed ? 'Refresh failed. Any previous readings are kept; try again.' : `Checked ${time}${result === 'unchanged' ? ' · No change in readings' : result === 'changed' ? ' · Readings updated' : ''}`}
  </p>;
}