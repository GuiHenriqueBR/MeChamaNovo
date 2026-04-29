-- ============================================================
-- Professional Promotions
-- Run AFTER 009_referrals.sql
-- ============================================================

CREATE TABLE IF NOT EXISTS professional_promotions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  professional_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) >= 3),
  discount_percent INTEGER NOT NULL CHECK (discount_percent BETWEEN 1 AND 90),
  valid_until DATE NOT NULL,
  usage_count INTEGER NOT NULL DEFAULT 0 CHECK (usage_count >= 0),
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_professional_promotions_professional
  ON professional_promotions(professional_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_professional_promotions_service
  ON professional_promotions(service_id, active, valid_until);

ALTER TABLE professional_promotions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Professionals can read own promotions"
  ON professional_promotions FOR SELECT USING (auth.uid() = professional_id);

CREATE POLICY "Professionals can create own service promotions"
  ON professional_promotions FOR INSERT WITH CHECK (
    auth.uid() = professional_id
    AND EXISTS (
      SELECT 1 FROM services
      WHERE services.id = professional_promotions.service_id
        AND services.professional_id = auth.uid()
    )
  );

CREATE POLICY "Professionals can update own service promotions"
  ON professional_promotions FOR UPDATE USING (auth.uid() = professional_id) WITH CHECK (
    auth.uid() = professional_id
    AND EXISTS (
      SELECT 1 FROM services
      WHERE services.id = professional_promotions.service_id
        AND services.professional_id = auth.uid()
    )
  );

DROP TRIGGER IF EXISTS set_professional_promotions_updated_at ON professional_promotions;
CREATE TRIGGER set_professional_promotions_updated_at
  BEFORE UPDATE ON professional_promotions FOR EACH ROW EXECUTE FUNCTION app_private.update_updated_at();