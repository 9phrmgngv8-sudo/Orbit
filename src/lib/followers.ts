import { z } from 'zod';

export const followerPlatforms = ['youtube', 'bluesky', 'mastodon', 'github', 'instagram', 'tiktok', 'x'] as const;
export const followerAccountSchema = z.object({ platform: z.enum(followerPlatforms), handle: z.string().trim().min(1).max(200) });
export type FollowerAccount = z.infer<typeof followerAccountSchema>;
export type FollowerReading = { platform: FollowerAccount['platform']; handle: string; name: string; count: number | null; posts: number | null; url: string | null; checkedAt: string | null; error: string | null; rounded: boolean };
export const followerNames: Record<FollowerAccount['platform'], string> = { youtube: 'YouTube', bluesky: 'Bluesky', mastodon: 'Mastodon.social', github: 'GitHub', instagram: 'Instagram', tiktok: 'TikTok', x: 'X' };
export function cleanHandle(handle: string) { return handle.trim().replace(/^@/, ''); }
export function publicFollowerCount(value: unknown): number | null {
  const n = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value;
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 ? n : null;
}

const youtubeChannelSchema = z.object({
  items: z.array(z.object({
    id: z.string().regex(/^UC[\w-]{22}$/),
    snippet: z.object({ title: z.string() }),
    statistics: z.object({ subscriberCount: z.string().optional(), hiddenSubscriberCount: z.boolean(), videoCount: z.string().optional() }),
  })),
});

export function youtubeLookup(handle: string): { id: string } | { forHandle: string } | null {
  let cleaned = cleanHandle(handle);
  if (/^https?:\/\//i.test(cleaned)) {
    try {
      const url = new URL(cleaned);
      if (url.protocol !== 'https:' || !['youtube.com','www.youtube.com','m.youtube.com'].includes(url.hostname) || url.username || url.password || url.port) return null;
      const parts = url.pathname.split('/').filter(Boolean).map(decodeURIComponent);
      if (parts[0] === 'channel' && parts[1]) cleaned = parts[1];
      else if (parts[0]?.startsWith('@')) cleaned = cleanHandle(parts[0]);
      else return null;
    } catch { return null; }
  }
  if (/^UC[\w-]{22}$/.test(cleaned)) return { id: cleaned };
  if (/^[\p{L}\p{N}._·-]{3,30}$/u.test(cleaned)) return { forHandle: cleaned };
  return null;
}

export function youtubeReading(body: unknown, base: FollowerReading): FollowerReading {
  const parsed = youtubeChannelSchema.safeParse(body);
  if (!parsed.success) return { ...base, error: 'YouTube returned an invalid channel response.' };
  const channel = parsed.data.items[0];
  if (!channel) return { ...base, error: 'Channel not found. Enter its @handle or channel ID.' };
  const hidden = channel.statistics.hiddenSubscriberCount;
  const count = hidden ? null : publicFollowerCount(channel.statistics.subscriberCount);
  return { ...base, name: channel.snippet.title, count, posts: publicFollowerCount(channel.statistics.videoCount),
    url: `https://www.youtube.com/channel/${channel.id}`, checkedAt: new Date().toISOString(), rounded: count !== null,
    error: hidden ? 'This channel hides its subscriber count.' : count === null ? 'No public subscriber count returned.' : null };
}