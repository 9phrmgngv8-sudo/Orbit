import { useEffect, useState } from 'react';
import { Download, Share, Check, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { installPlatform, type InstallPlatform } from '@/lib/install';

interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
export function InstallApp() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  const [open, setOpen] = useState(false);
  const [platform, setPlatform] = useState<InstallPlatform>('desktop');
  const [embedded, setEmbedded] = useState(false);
  useEffect(() => {
    setPlatform(installPlatform(navigator.userAgent, navigator.maxTouchPoints));
    setEmbedded(window.self !== window.top);
    const display = window.matchMedia('(display-mode: standalone)');
    const update = () => setInstalled(display.matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);
    update();
    const available = (event: Event) => { event.preventDefault(); setPrompt(event as InstallPrompt); };
    const complete = () => { setInstalled(true); setPrompt(null); setOpen(false); };
    window.addEventListener('beforeinstallprompt', available);
    window.addEventListener('appinstalled', complete);
    display.addEventListener('change', update);
    return () => { window.removeEventListener('beforeinstallprompt', available); window.removeEventListener('appinstalled', complete); display.removeEventListener('change', update); };
  }, []);
  async function install() {
    if (!prompt) return;
    await prompt.prompt();
    const choice = await prompt.userChoice;
    setPrompt(null);
    if (choice.outcome === 'accepted') setOpen(false);
  }
  return <><Button variant="outline" size="sm" className="install-trigger" onClick={() => setOpen(true)}><Download size={15}/><span>{installed ? 'App installed' : 'Install Orbit'}</span></Button><Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogTitle>{installed ? 'Orbit is installed' : 'Install Orbit'}</DialogTitle><DialogDescription>{installed ? 'Open Orbit from your home screen or app launcher.' : 'Keep your dashboard one tap away.'}</DialogDescription>{installed ? <Check className="text-primary" size={36}/> : <div className="space-y-4 text-sm"><div className="flex gap-2" role="tablist" aria-label="Installation device">{(['ios','android','desktop'] as const).map(device => <Button key={device} role="tab" aria-selected={platform === device} variant={platform === device ? 'secondary' : 'ghost'} onClick={() => setPlatform(device)}>{device === 'ios' ? 'iPhone / iPad' : device === 'android' ? 'Android' : 'Desktop'}</Button>)}</div>{embedded && <p className="text-muted-foreground">Open the published website in your browser first. Installation is not available inside this preview.</p>}{platform === 'ios' ? <ol className="list-decimal space-y-3 ps-5"><li>Open Orbit in Safari.</li><li>Tap <Share className="inline" size={15}/> Share, then Add to Home Screen.</li><li>Keep Open as Web App enabled if shown, then tap Add.</li></ol> : platform === 'android' ? <ol className="list-decimal space-y-3 ps-5"><li>Open Orbit in Chrome.</li><li>Tap the ⋮ menu, then Install app or Add to Home screen.</li><li>Confirm Install or Add.</li></ol> : <ol className="list-decimal space-y-3 ps-5"><li>Open Orbit in Chrome or Edge.</li><li>Select the install icon in the address bar, or Install Orbit from the browser menu.</li><li>On Mac Safari, choose File → Add to Dock.</li></ol>}{prompt && !embedded && platform !== 'ios' && <Button className="w-full" onClick={() => void install()}><Download/>Install now</Button>}<p className="text-xs text-muted-foreground">Internet is required for refreshed data. This web app does not add native wallpaper widgets or App Store / Play Store listings.</p></div>}</DialogContent></Dialog></>;
}