import type { Widget } from './tracking';

export type Collection = 'All widgets' | 'Markets' | 'Travel' | 'Everyday';
const collectionKinds: Record<Exclude<Collection, 'All widgets'>, readonly Widget['kind'][]> = {
  Markets: ['markets', 'metals', 'exchange', 'price', 'invest', 'local', 'costs'],
  Travel: ['trip', 'weather', 'clocks', 'exchange', 'countdown', 'calendar', 'tasks', 'air', 'prayer', 'travel', 'traffic', 'flights', 'ships', 'holidays', 'costs', 'local', 'sun'],
  Everyday: ['timer', 'weather', 'clocks', 'atomic', 'holidays', 'news', 'calendar', 'gmail', 'tasks', 'costs', 'local', 'air', 'prayer', 'renewals', 'moon', 'sun', 'iss', 'launches', 'aurora', 'sky', 'uptime', 'followers'],
};
export function inCollection(kind: Widget['kind'], collection: string): boolean {
  if (collection === 'All widgets') return true;
  return collection in collectionKinds && collectionKinds[collection as Exclude<Collection, 'All widgets'>].includes(kind);
}

/** Remove identical commute copies, but never merge separately configured routes. */
export function removeDuplicateCommutes<T extends Pick<Widget, 'id'|'kind'|'subject'|'detail'> & {style?: Widget['style']|undefined;theme?: Widget['theme']|undefined;size?: Widget['size']|undefined}>(widgets: T[]): T[] {
  const seen = new Set<string>();
  const placeholder = (w: T) => w.kind === 'traffic' && w.subject.trim().toLowerCase() === 'my commute' && w.detail.trim().toLowerCase().replace(/\s+/g, ' ') === 'home → office';
  const hasConfiguredCommute = widgets.some(w => w.kind === 'traffic' && !placeholder(w));
  return widgets.filter(widget => {
    if (widget.kind !== 'traffic') return true;
    if (hasConfiguredCommute && placeholder(widget)) return false;
    const { id: _id, style: _style, theme: _theme, size: _size, ...configuration } = widget;
    const detail=configuration.detail.trim().toLowerCase().replace(/\s*(?:→|->|>|\bto\b)\s*/g,'→').replace(/\s+/g,' ');
    const key = JSON.stringify(Object.entries({...configuration,subject:configuration.subject.trim().toLowerCase(),detail}).sort(([a], [b]) => a.localeCompare(b)));
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}