import { describe, expect, it } from 'vitest';
import { cleanHandle, followerAccountSchema, publicFollowerCount, youtubeLookup, youtubeReading, type FollowerReading } from '@/lib/followers';
describe('real follower data', () => {
  it('preserves a true zero count', () => expect(publicFollowerCount(0)).toBe(0));
  it('never turns missing counts into zero', () => expect(publicFollowerCount(undefined)).toBeNull());
  it('rejects invalid negative counts', () => expect(publicFollowerCount(-1)).toBeNull());
  it('reads numeric subscriber strings', () => expect(publicFollowerCount('123000')).toBe(123000));
  it('normalizes an account handle', () => expect(cleanHandle(' @bsky.app ')).toBe('bsky.app'));
  it('rejects unknown platforms', () => expect(followerAccountSchema.safeParse({ platform: 'fake', handle: 'test' }).success).toBe(false));
});

describe('YouTube public subscriber data', () => {
  const base: FollowerReading = { platform: 'youtube', handle: 'YouTube', name: 'YouTube', count: null, posts: null, url: null, checkedAt: null, error: null, rounded: false };
  const channel = { id: 'UCBR8-60-B28hp2BmDPdntcQ', snippet: { title: 'YouTube' }, statistics: { subscriberCount: '44000000', hiddenSubscriberCount: false, videoCount: '900' } };
  it('looks up a handle without a costly search request', () => expect(youtubeLookup('@YouTube')).toEqual({ forHandle: 'YouTube' }));
  it('accepts a channel ID', () => expect(youtubeLookup(channel.id)).toEqual({ id: channel.id }));
  it('accepts the supplied real channel URL', () => expect(youtubeLookup('https://www.youtube.com/channel/UC2VCS_KF5ko8T0a4V_b2vkg')).toEqual({ id: 'UC2VCS_KF5ko8T0a4V_b2vkg' }));
  it('accepts a YouTube handle URL with a tab', () => expect(youtubeLookup('https://youtube.com/@YouTube/videos')).toEqual({ forHandle: 'YouTube' }));
  it('rejects lookalike YouTube hosts', () => expect(youtubeLookup('https://youtube.com.example.org/@YouTube')).toBeNull());
  it('rejects arbitrary URLs', () => expect(youtubeLookup('https://example.com')).toBeNull());
  it('shows provider counts as rounded numbers with a channel link', () => {
    expect(youtubeReading({ items: [channel] }, base)).toMatchObject({ count: 44000000, posts: 900, rounded: true, url: `https://www.youtube.com/channel/${channel.id}`, error: null });
  });
  it('does not invent a count for a hidden channel', () => {
    expect(youtubeReading({ items: [{ ...channel, statistics: { ...channel.statistics, hiddenSubscriberCount: true } }] }, base).count).toBeNull();
  });
  it('distinguishes missing channels from zero subscribers', () => {
    expect(youtubeReading({ items: [] }, base).error).toContain('Channel not found');
    expect(youtubeReading({ items: [{ ...channel, statistics: { ...channel.statistics, subscriberCount: '0' } }] }, base).count).toBe(0);
  });
  it('rejects malformed provider data', () => expect(youtubeReading({ items: [{ id: 'bad' }] }, base).count).toBeNull());
});