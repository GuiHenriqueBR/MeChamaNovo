-- ============================================================
-- Custom Requests, SOS Requests, and Dispute Metadata
-- Run AFTER 005_favorites.sql
-- ============================================================

CREATE TABLE IF NOT EXISTS custom_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id),
  title TEXT NOT NULL CHECK (char_length(title) >= 5),
  description TEXT NOT NULL CHECK (char_length(description) >= 10),
  budget NUMERIC(10,2),
  photos TEXT[] NOT NULL DEFAULT '{}',
  address_id UUID REFERENCES addresses(id),
  preferred_date DATE NOT NULL,
  preferred_time TIME NOT NULL,
  urgency TEXT NOT NULL DEFAULT 'normal' CHECK (urgency IN ('normal', 'urgent', 'emergency')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'quoted', 'accepted', 'cancelled', 'expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_custom_requests_client ON custom_requests(client_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_custom_requests_category ON custom_requests(category_id, status);

ALTER TABLE custom_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Clients can read own custom requests"
  ON custom_requests FOR SELECT USING (auth.uid() = client_id);

CREATE POLICY "Pros can read open custom requests in their category"
  ON custom_requests FOR SELECT USING (
    status = 'open'
    AND EXISTS (
      SELECT 1 FROM professional_profiles
      WHERE professional_profiles.id = auth.uid()
      AND professional_profiles.category_id = custom_requests.category_id
    )
  );

CREATE POLICY "Clients can create own custom requests"
  ON custom_requests FOR INSERT WITH CHECK (
    auth.uid() = client_id
    AND (
      address_id IS NULL
      OR EXISTS (
        SELECT 1 FROM addresses
        WHERE addresses.id = custom_requests.address_id
        AND addresses.user_id = auth.uid()
      )
    )
  );

CREATE POLICY "Clients can update own open custom requests"
  ON custom_requests FOR UPDATE USING (auth.uid() = client_id AND status = 'open')
  WITH CHECK (
    auth.uid() = client_id
    AND (
      address_id IS NULL
      OR EXISTS (
        SELECT 1 FROM addresses
        WHERE addresses.id = custom_requests.address_id
        AND addresses.user_id = auth.uid()
      )
    )
  );

CREATE TABLE IF NOT EXISTS sos_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  emergency_type TEXT NOT NULL CHECK (emergency_type IN ('electrical', 'plumbing', 'fire_damage', 'pest', 'structural', 'other')),
  description TEXT NOT NULL DEFAULT '',
  address_id UUID REFERENCES addresses(id),
  assigned_professional_id UUID REFERENCES professional_profiles(id),
  status TEXT NOT NULL DEFAULT 'dispatched' CHECK (status IN ('pending', 'dispatched', 'arrived', 'resolved', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_sos_requests_client ON sos_requests(client_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sos_requests_assigned_pro ON sos_requests(assigned_professional_id, status);

ALTER TABLE sos_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Clients can read own sos requests"
  ON sos_requests FOR SELECT USING (auth.uid() = client_id);

CREATE POLICY "Assigned pros can read sos requests"
  ON sos_requests FOR SELECT USING (auth.uid() = assigned_professional_id);

CREATE POLICY "Clients can create own sos requests"
  ON sos_requests FOR INSERT WITH CHECK (
    auth.uid() = client_id
    AND (
      address_id IS NULL
      OR EXISTS (
        SELECT 1 FROM addresses
        WHERE addresses.id = sos_requests.address_id
        AND addresses.user_id = auth.uid()
      )
    )
  );

CREATE POLICY "Participants can update sos requests"
  ON sos_requests FOR UPDATE USING (auth.uid() = client_id OR auth.uid() = assigned_professional_id)
  WITH CHECK (auth.uid() = client_id OR auth.uid() = assigned_professional_id);

ALTER TABLE disputes
  ADD COLUMN IF NOT EXISTS expected_outcome TEXT CHECK (expected_outcome IN ('full_refund', 'partial_refund', 'redo_service', 'mediation')),
  ADD COLUMN IF NOT EXISTS evidence TEXT[] NOT NULL DEFAULT '{}';

DROP POLICY IF EXISTS "Participants can create disputes" ON disputes;
CREATE POLICY "Participants can create disputes"
  ON disputes FOR INSERT WITH CHECK (
    auth.uid() = opened_by
    AND EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = disputes.order_id
      AND (orders.client_id = auth.uid() OR orders.professional_id = auth.uid())
    )
  );

CREATE OR REPLACE FUNCTION app_private.mark_order_disputed()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE orders
  SET status = 'disputed', can_dispute = FALSE, updated_at = now()
  WHERE id = NEW.order_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_dispute_created ON disputes;
CREATE TRIGGER on_dispute_created
  AFTER INSERT ON disputes FOR EACH ROW EXECUTE FUNCTION app_private.mark_order_disputed();

DROP TRIGGER IF EXISTS set_custom_requests_updated_at ON custom_requests;
CREATE TRIGGER set_custom_requests_updated_at
  BEFORE UPDATE ON custom_requests FOR EACH ROW EXECUTE FUNCTION app_private.update_updated_at();

DROP TRIGGER IF EXISTS set_sos_requests_updated_at ON sos_requests;
CREATE TRIGGER set_sos_requests_updated_at
  BEFORE UPDATE ON sos_requests FOR EACH ROW EXECUTE FUNCTION app_private.update_updated_at();