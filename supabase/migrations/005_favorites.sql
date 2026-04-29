-- ─── FAVORITE PROFESSIONALS ───────────────────────────

CREATE TABLE favorite_professionals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  professional_id UUID NOT NULL REFERENCES professional_profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, professional_id)
);

CREATE INDEX idx_favorite_professionals_user ON favorite_professionals(user_id);
CREATE INDEX idx_favorite_professionals_professional ON favorite_professionals(professional_id);

ALTER TABLE favorite_professionals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own favorite professionals"
  ON favorite_professionals FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own favorite professionals"
  ON favorite_professionals FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);