CREATE TABLE public.trip_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invite_id uuid NOT NULL REFERENCES public.trip_invites(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 60),
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 500),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX trip_messages_invite_idx ON public.trip_messages(invite_id, created_at);
GRANT SELECT, DELETE ON public.trip_messages TO authenticated;
GRANT ALL ON public.trip_messages TO service_role;
ALTER TABLE public.trip_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read trip chat" ON public.trip_messages FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.trip_invites i WHERE i.id = invite_id AND i.owner_id = auth.uid()));
CREATE POLICY "Owners delete trip chat" ON public.trip_messages FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.trip_invites i WHERE i.id = invite_id AND i.owner_id = auth.uid()));