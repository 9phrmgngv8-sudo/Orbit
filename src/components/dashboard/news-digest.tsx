import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Sparkles, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { generateNewsDigest } from '@/lib/news-digest.functions';
import { digestInput } from '@/lib/news-digest';
import { useAppearance } from '@/lib/appearance';
import type { Widget } from '@/lib/tracking';
import {useDashboardAccount} from '@/lib/dashboard-account';
import {newsSources,toggleNewsSource} from '@/lib/news-feed';

export function NewsDigest({ widget,onChange }: { widget: Widget;onChange:(widget:Widget)=>void }) {
  const {signedIn,openSignIn}=useDashboardAccount();
  const generate = useServerFn(generateNewsDigest);
  const { appearance } = useAppearance();
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Awaited<ReturnType<typeof generateNewsDigest>> | null>(null);
  const [error, setError] = useState('');
  const selected=newsSources.filter(source=>(widget.sources??newsSources).includes(source));
  async function summarize() {
    setPending(true); setError(''); setResult(null);
    try {
      const data = digestInput.parse({ category: widget.category ?? 'World', sources: selected.length?selected.slice(0,6):['BBC','The Guardian'], language: appearance.language });
      setResult(await generate({ data }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not generate your digest.';
      setError(/Unauthorized|authorization header/i.test(message) ? 'Sign in to generate your personalized digest.' : message);
    } finally { setPending(false); }
  }
  return <div className="news-digest"><fieldset disabled={pending} className="mb-3 space-y-2"><legend className="text-xs font-semibold mb-2">Trusted sources</legend>{newsSources.map(source=><label key={source} className="flex items-center gap-2 text-xs"><input type="checkbox" checked={selected.includes(source)} disabled={pending||(selected.length===1&&selected.includes(source))} onChange={event=>onChange({...widget,sources:toggleNewsSource(selected,source,event.target.checked)})}/>{source}</label>)}</fieldset><Button variant="outline" size="sm" className="w-full" disabled={pending||selected.length===0} onClick={() => signedIn?void summarize():openSignIn()}>{pending ? <RefreshCw size={14}/> : <Sparkles size={14}/>} {pending ? 'Preparing digest…' : signedIn?'Generate today’s digest':'Sign in for today’s digest'}</Button><p className="text-xs text-muted-foreground mt-2">On demand · Headline-only · Uses workspace AI credits</p>{error && <p role="alert" className="text-xs text-destructive mt-2">{error}</p>}{result && <div className="mt-3"><p className="text-sm whitespace-pre-wrap leading-relaxed">{result.text}</p><p className="text-xs text-muted-foreground mt-2">Generated {new Date(result.generatedAt).toLocaleString(appearance.language)} · Verify details with publishers.</p>{result.unavailable.length>0&&<p role="status" className="text-xs text-muted-foreground mt-2">Unavailable sources: {result.unavailable.join(', ')}</p>}<details className="mt-3"><summary className="text-xs cursor-pointer">Source headlines ({result.references.length})</summary>{result.references.map(reference=><a className="news-item" key={reference.link} href={reference.link} target="_blank" rel="noopener noreferrer"><small>{reference.source} · {new Date(reference.date).toLocaleDateString(appearance.language)}</small><b>{reference.title}</b></a>)}</details></div>}</div>;
}