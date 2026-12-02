import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { plusSource } from './plus.server';

/** Plus from either the website (Paddle) or the App Store / Google Play (RevenueCat). */
export const getPlusStatus = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ fresh: z.boolean().default(false) }).parse(d ?? {}))
  .handler(async ({ context, data }) => {
    const source = await plusSource(context as never, data.fresh);
    return { plus: source !== null, source };
  });
