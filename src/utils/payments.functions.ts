import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
export const resolvePaddlePrice = createServerFn({ method: 'GET' })
  .inputValidator((d) => z.object({ priceId: z.enum(['orbit_plus_monthly', 'orbit_plus_yearly']), environment: z.enum(['sandbox', 'live']) }).parse(d))
  .handler(async ({ data }) => {
    const { gatewayFetch } = await import('@/lib/paddle.server');
    const res = await gatewayFetch(data.environment, `/prices?external_id=${encodeURIComponent(data.priceId)}`);
    if (!res.ok) throw new Error(`Price lookup failed [${res.status}]`);
    const result = await res.json() as { data?: { id: string }[] };
    if (!result.data?.length) throw new Error('Price not found');
    return result.data[0]!.id;
  });
