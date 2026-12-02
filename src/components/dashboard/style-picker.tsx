import { useState } from 'react';
import { Palette, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { widgetStyleSchema, type WidgetStyle } from '@/lib/widget-style';
import type { Widget } from '@/lib/tracking';

export function StylePicker({ widgets, onApply }: { widgets: Widget[]; onApply: (style: WidgetStyle, target: string) => void }) {
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState('all');
  const [style, setStyle] = useState<WidgetStyle>('modern');
  return <><Button variant="outline" size="sm" className="style-trigger" onClick={() => setOpen(true)}><Palette size={16}/>Widget styles</Button><Dialog open={open} onOpenChange={setOpen}><DialogContent className="style-dialog"><DialogTitle>Widget styles</DialogTitle><DialogDescription>Modern · Retro · Classic · Minimal · Editorial · Terminal</DialogDescription><label className="field">Apply to<select aria-label="Apply style to" className="native-select" value={target} onChange={e => setTarget(e.target.value)}><option value="all">All widgets</option>{widgets.map(widget => <option key={widget.id} value={widget.id}>{widget.subject}</option>)}</select></label><div className="style-options">{widgetStyleSchema.options.map(option => <Button key={option} variant="outline" className={`style-option style-preview-${option} ${style === option ? 'style-selected' : ''}`} aria-pressed={style === option} onClick={() => setStyle(option)}><span className="style-preview-title">{option[0]?.toUpperCase()+option.slice(1)}</span><span className="style-preview-time" dir="ltr">10:24:36</span>{style === option && <Check size={16}/>}</Button>)}</div><Button onClick={() => { onApply(style, target); setOpen(false); }}><Check/>Apply style</Button></DialogContent></Dialog></>;
}