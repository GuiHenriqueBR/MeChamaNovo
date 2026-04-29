-- ============================================================
-- Professional Time Off
-- Run AFTER 010_professional_promotions.sql
-- ============================================================

CREATE TABLE IF NOT EXISTS professional_time_off (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  professional_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (professional_id, date)
);

CREATE INDEX IF NOT EXISTS idx_professional_time_off_professional_date
  ON professional_time_off(professional_id, date);

ALTER TABLE professional_time_off ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Pros can read own time off"
  ON professional_time_off FOR SELECT USING (auth.uid() = professional_id);

CREATE POLICY "Pros can create own time off"
  ON professional_time_off FOR INSERT WITH CHECK (auth.uid() = professional_id);

CREATE POLICY "Pros can delete own time off"
  ON professional_time_off FOR DELETE USING (auth.uid() = professional_id);