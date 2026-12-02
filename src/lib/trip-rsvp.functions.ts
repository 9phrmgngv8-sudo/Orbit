import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { tripPlanSchema } from '@/lib/trip-planner';
import { inviteSnapshot, newInviteCode, rsvpSchema, type InviteSnapshot, type Rsvp } from '@/lib/trip-rsvp';

export const publishTripInvite = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(d => z.object({ widgetId: z.string().min(1).max(100), title: z.string().max(100), plan: tripPlanSchema }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = context.supabase;
    const { data: existing } = await sb.from('trip_invites').select('code').eq('owner_id', context.userId).eq('widget_id', data.widgetId).maybeSingle();
    const code = existing?.code ?? newInviteCode();
    const { error } = await sb.from('trip_invites').upsert({ code, owner_id: context.userId, widget_id: data.widgetId, title: data.title, snapshot: inviteSnapshot(data.plan), updated_at: new Date().toISOString() }, { onConflict: 'owner_id,widget_id' });
    if (error) { console.error(error); throw new Error('Could not create the reply link.'); }
    return { code };
  });

export const getTripReplies = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(d => z.object({ widgetId: z.string().min(1).max(100) }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: inv } = await context.supabase.from('trip_invites').select('id,code').eq('owner_id', context.userId).eq('widget_id', data.widgetId).maybeSingle();
    if (!inv) return null;
    const { data: rows, error } = await context.supabase.from('trip_rsvps').select('id,name,response,note,created_at').eq('invite_id', inv.id).order('created_at', { ascending: false }).limit(200);
    if (error) throw new Error('Could not load replies.');
    return { code: inv.code, replies: (rows ?? []) as Rsvp[] };
  });

/** Public: anyone with the unguessable link can view the snapshot and reply names. */
export const getPublicInvite = createServerFn({ method: 'GET' })
  .inputValidator(d => z.object({ code: z.string().regex(/^[A-Za-z0-9]{10,24}$/) }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: inv } = await supabaseAdmin.from('trip_invites').select('id,title,snapshot').eq('code', data.code).maybeSingle();
    if (!inv) return null;
    const { data: rows } = await supabaseAdmin.from('trip_rsvps').select('name,response,note,created_at').eq('invite_id', inv.id).order('created_at', { ascending: false }).limit(200);
    return { title: inv.title, snapshot: inv.snapshot as unknown as InviteSnapshot, replies: (rows ?? []) as Omit<Rsvp, 'id'>[] };
  });

export const submitTripReply = createServerFn({ method: 'POST' })
  .inputValidator(d => rsvpSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: inv } = await supabaseAdmin.from('trip_invites').select('id').eq('code', data.code).maybeSingle();
    if (!inv) throw new Error('This invitation no longer exists.');
    const { count } = await supabaseAdmin.from('trip_rsvps').select('id', { count: 'exact', head: true }).eq('invite_id', inv.id);
    if ((count ?? 0) >= 200) throw new Error('This invitation has reached its reply limit.');
    const { error } = await supabaseAdmin.from('trip_rsvps').insert({ invite_id: inv.id, name: data.name, response: data.response, note: data.note });
    if (error) { console.error(error); throw new Error('Your reply could not be saved.'); }
    return { ok: true };
  });

const codeSchema = z.string().regex(/^[A-Za-z0-9]{10,24}$/);

/** Public trip chat: anyone with the unguessable link can read and post. */
export const getTripChat = createServerFn({ method: 'GET' })
  .inputValidator(d => z.object({ code: codeSchema }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: inv } = await supabaseAdmin.from('trip_invites').select('id').eq('code', data.code).maybeSingle();
    if (!inv) return [];
    const { data: rows } = await supabaseAdmin.from('trip_messages').select('name,body,created_at').eq('invite_id', inv.id).order('created_at', { ascending: false }).limit(100);
    return (rows ?? []).reverse();
  });

export const postTripMessage = createServerFn({ method: 'POST' })
  .inputValidator(d => z.object({ code: codeSchema, name: z.string().trim().min(1).max(60), body: z.string().trim().min(1).max(500) }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: inv } = await supabaseAdmin.from('trip_invites').select('id').eq('code', data.code).maybeSingle();
    if (!inv) throw new Error('This invitation no longer exists.');
    const { count } = await supabaseAdmin.from('trip_messages').select('id', { count: 'exact', head: true }).eq('invite_id', inv.id);
    if ((count ?? 0) >= 1000) throw new Error('This trip chat is full.');
    const { error } = await supabaseAdmin.from('trip_messages').insert({ invite_id: inv.id, name: data.name, body: data.body });
    if (error) { console.error(error); throw new Error('Message could not be sent.'); }
    return { ok: true };
  });
