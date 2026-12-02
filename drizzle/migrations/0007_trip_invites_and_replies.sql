CREATE TABLE public.trip_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  owner_id uuid NOT NULL DEFAULT auth.uid(),
  widget_id text NOT NULL,
  title text NOT NULL DEFAULT '',
  snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (owner_id, widget_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trip_invites TO authenticated;
GRANT ALL ON public.trip_invites TO service_role;
ALTER TABLE public.trip_invites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners manage their invites" ON public.trip_invites FOR ALL TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

CREATE TABLE public.trip_rsvps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invite_id uuid NOT NULL REFERENCES public.trip_invites(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 60),
  response text NOT NULL CHECK (response IN ('going','maybe','no')),
  note text NOT NULL DEFAULT '' CHECK (char_length(note) <= 200),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX trip_rsvps_invite_idx ON public.trip_rsvps(invite_id);
GRANT SELECT, DELETE ON public.trip_rsvps TO authenticated;
GRANT ALL ON public.trip_rsvps TO service_role;
ALTER TABLE public.trip_rsvps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read replies" ON public.trip_rsvps FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.trip_invites i WHERE i.id = invite_id AND i.owner_id = auth.uid()));
CREATE POLICY "Owners delete replies" ON public.trip_rsvps FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.trip_invites i WHERE i.id = invite_id AND i.owner_id = auth.uid()));