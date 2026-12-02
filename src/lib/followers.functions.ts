import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { cleanHandle, followerAccountSchema, publicFollowerCount, youtubeLookup, youtubeReading, type FollowerReading } from './followers';

const cache = new Map<string, { expires: number; reading: FollowerReading }>();
export const getFollowerCounts = createServerFn({ method: 'GET' })
  .inputValidator(data => z.object({ accounts: z.array(followerAccountSchema).max(6) }).parse(data))
  .handler(async ({ data }) => Promise.all(data.accounts.map(async account => {
    const handle = cleanHandle(account.handle);
    const key = `${account.platform}:${handle.toLowerCase()}`;
    const cached = cache.get(key);
    if (cached && cached.expires > Date.now()) return cached.reading;
    const base: FollowerReading = { ...account, handle, name: handle, count: null, posts: null, url: null, checkedAt: null, error: null, rounded: false };
    if (account.platform === 'youtube') {
      const apiKey = process.env['GOOGLE_API_KEY'];
      if (!apiKey) return { ...base, error: 'YouTube connection is not configured yet.' };
      const lookup = youtubeLookup(handle);
      if (!lookup) return { ...base, error: 'Enter a YouTube @handle, channel ID, or youtube.com/channel/… or /@handle URL.' };
      try {
        const params = new URLSearchParams({ part: 'snippet,statistics', ...lookup });
        const response = await fetch(`https://www.googleapis.com/youtube/v3/channels?${params}`, {
          headers: { Accept: 'application/json', 'X-Goog-Api-Key': apiKey }, signal: AbortSignal.timeout(8000),
        });
        if (!response.ok) {
          const failure = z.object({ error: z.object({ errors: z.array(z.object({ reason: z.string() })).optional(), details: z.array(z.object({ reason: z.string().optional() })).optional() }) }).safeParse(await response.json().catch(() => null));
          const reasons = failure.success ? [...(failure.data.error.errors ?? []), ...(failure.data.error.details ?? [])].map(e => e.reason) : [];
          const error = reasons.some(r => r === 'accessNotConfigured' || r === 'SERVICE_DISABLED') ? 'Enable YouTube Data API v3 in the Google Cloud project that owns this key.'
            : reasons.some(r => r === 'API_KEY_SERVICE_BLOCKED') ? 'Allow YouTube Data API v3 in this key’s API restrictions.'
            : reasons.some(r => r === 'API_KEY_HTTP_REFERRER_BLOCKED' || r === 'ipRefererBlocked' || r === 'API_KEY_IP_ADDRESS_BLOCKED') ? 'This key’s application restrictions block server requests. Check its Google Cloud settings.'
            : reasons.some(r => r === 'quotaExceeded' || r === 'dailyLimitExceeded' || r === 'RATE_LIMIT_EXCEEDED') ? 'YouTube’s free quota is exhausted. Try after it resets.'
            : reasons.some(r => r === 'keyInvalid' || r === 'API_KEY_INVALID') ? 'Google rejected this API key. Replace it securely with a valid YouTube key.'
            : 'YouTube access is unavailable. Check API enablement and key restrictions, or try later.';
          return { ...base, error };
        }
        const reading = youtubeReading(await response.json(), base);
        if (cache.size > 500) cache.clear();
        cache.set(key, { expires: Date.now() + 300000, reading });
        return reading;
      } catch { return { ...base, error: 'Could not reach YouTube. Try later.' }; }
    }
    if (['instagram', 'tiktok', 'x'].includes(account.platform)) return { ...base, error: 'No keyless public follower API connected. Account authorization or a provider plan is required.' };
    if (!/^[a-zA-Z0-9._-]+$/.test(handle)) return { ...base, error: 'Enter a handle, not a profile URL.' };
    try {
      const endpoint = account.platform === 'bluesky'
        ? `https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=${encodeURIComponent(handle)}`
        : account.platform === 'github' ? `https://api.github.com/users/${encodeURIComponent(handle)}`
        : `https://mastodon.social/api/v1/accounts/lookup?acct=${encodeURIComponent(handle)}`;
      const response = await fetch(endpoint, { headers: { Accept: 'application/json', 'User-Agent': 'Orbit-Follower-Tracker' }, signal: AbortSignal.timeout(8000) });
      if (!response.ok) return { ...base, error: response.status === 404 ? 'Account not found.' : response.status === 429 || response.status === 403 ? 'Source temporarily limited requests. Try later.' : 'Source unavailable. Try later.' };
      const body = await response.json() as Record<string, unknown>;
      const count = publicFollowerCount(account.platform === 'bluesky' ? body['followersCount'] : account.platform === 'github' ? body['followers'] : body['followers_count']);
      if (count === null) return { ...base, error: 'The source did not return a public follower count.' };
      const name = account.platform === 'bluesky' ? body['displayName'] : account.platform === 'github' ? body['name'] : body['display_name'];
      const reading: FollowerReading = { ...base, name: typeof name === 'string' && name ? name : handle, count, posts: publicFollowerCount(account.platform === 'bluesky' ? body['postsCount'] : account.platform === 'github' ? body['public_repos'] : body['statuses_count']), checkedAt: new Date().toISOString(), url: account.platform === 'bluesky' ? `https://bsky.app/profile/${encodeURIComponent(handle)}` : account.platform === 'github' ? `https://github.com/${encodeURIComponent(handle)}` : `https://mastodon.social/@${encodeURIComponent(handle)}` };
      if (cache.size > 500) cache.clear();
      cache.set(key, { expires: Date.now() + 300000, reading });
      return reading;
    } catch { return { ...base, error: 'Could not reach this source. Try later.' }; }
  })));