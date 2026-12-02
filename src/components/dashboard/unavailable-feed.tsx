import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/lib/appearance';
import type { Widget } from '@/lib/tracking';

export function UnavailableFeed({ widget }: { widget: Widget }) {
  const [checked, setChecked] = useState(false);
  const { t } = useAppearance();
  const name = widget.kind === 'metals' ? 'precious metals' : widget.subject;
  return <>
    <div className="tracker-title"><h2>{widget.subject}</h2><Button variant="ghost" size="icon" title={`Refresh ${name}`} aria-label={`Refresh ${name}`} onClick={() => setChecked(true)}><RefreshCw size={14}/></Button></div>
    <p className="muted-small">{widget.detail}</p>
    <p className="feed-empty">{t('Connection required')}</p>
    {checked && <p role="status" className="tracker-note">No data service is connected for this card. Prices or positions cannot be refreshed yet.</p>}
    <div className="widget-foot"><span>{t('Unavailable')}</span></div>
  </>;
}