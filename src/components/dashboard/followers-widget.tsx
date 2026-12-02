import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { ArrowUpRight, RefreshCw, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getFollowerCounts } from '@/lib/followers.functions';
import { followerNames } from '@/lib/followers';
import { useAppearance } from '@/lib/appearance';
import type { Widget } from '@/lib/tracking';
import { RefreshStatus } from './refresh-status';

export function FollowersWidget({ widget, onEdit }: { widget: Widget; onEdit: () => void }) {
  const fetchCounts = useServerFn(getFollowerCounts);
  const { appearance } = useAppearance();
  const accounts = widget.followerAccounts ?? [];
  const q = useQuery({ queryKey: ['followers', accounts], queryFn: () => fetchCounts({ data: { accounts } }), enabled: accounts.length > 0, staleTime: 300000, refetchInterval: 900000, refetchIntervalInBackground: false, retry: false });
  return <>
    <div className="tracker-title"><h2>{widget.subject}</h2><Button variant="ghost" size="icon" aria-label="Refresh follower counts" title="Refresh follower counts" disabled={q.isFetching || !accounts.length} onClick={() => void q.refetch()}><RefreshCw size={15} className={q.isFetching ? 'animate-spin' : ''}/></Button></div>
    {accounts.length > 0 && <RefreshStatus fetching={q.isFetching} failed={q.isError} updatedAt={q.dataUpdatedAt} readings={q.data?.map((r) => r.count)} />}
    {!accounts.length ? <div className="feed-empty"><Users size={26}/><Button variant="outline" size="sm" onClick={onEdit}>Add accounts</Button></div> : accounts.map((account, i) => {
      const reading = q.data?.[i];
      const accountLabel = /^https:\/\//i.test(account.handle) ? account.handle : `@${account.handle.replace(/^@/, '')}`;
      return <div key={`${account.platform}-${i}`} className="follower-row"><div className="flex min-w-0 items-start justify-between gap-3"><div className="min-w-0"><small>{followerNames[account.platform]}</small><b className="block break-words">{reading?.name ?? followerNames[account.platform]}</b><span className="text-xs text-muted-foreground break-all">{accountLabel}</span></div>{reading?.url && <Button asChild variant="ghost" size="icon" title="Open profile"><a href={reading.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${reading.name} profile`}><ArrowUpRight size={16}/></a></Button>}</div><strong className="follower-number">{reading?.count != null ? `${reading.rounded ? '≈ ' : ''}${reading.count.toLocaleString(appearance.language)}` : q.isFetching ? '…' : '—'} <small>{account.platform === 'youtube' ? 'subscribers' : 'followers'}</small></strong>{reading?.posts != null && <p className="muted-small">{reading.posts.toLocaleString(appearance.language)} {account.platform === 'github' ? 'public repositories' : account.platform === 'youtube' ? 'videos' : 'posts'}</p>}{reading?.error && <p role="status" className="tracker-note">{reading.error}</p>}{reading?.checkedAt && <p className="muted-small">Checked {new Date(reading.checkedAt).toLocaleString(appearance.language)}</p>}</div>;
    })}
    {q.isError && <p role="status" className="tracker-note">Counts unavailable. Try refreshing later.</p>}
    <div className="widget-foot tracker-foot"><span>Official public APIs · every 15 minutes</span><span>5-minute source cache · no paid searches</span></div>
  </>;
}