-- ============================================================
-- Storage Buckets Configuration
-- Run AFTER schema and RLS
-- ============================================================

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public) VALUES
  ('avatars', 'avatars', true),
  ('portfolio', 'portfolio', true),
  ('order-photos', 'order-photos', false),
  ('chat-media', 'chat-media', false)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public;

-- ─── AVATAR BUCKET POLICIES ─────────────────────────────

CREATE POLICY "Avatars are publicly readable"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can update own avatar"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can delete own avatar"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- ─── PORTFOLIO BUCKET POLICIES ──────────────────────────

CREATE POLICY "Portfolio images are publicly readable"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'portfolio');

CREATE POLICY "Pros can manage own portfolio images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'portfolio'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Pros can update own portfolio images"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'portfolio'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Pros can delete own portfolio images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'portfolio'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- ─── ORDER PHOTOS BUCKET POLICIES ──────────────────────

CREATE POLICY "Order participants can read order photos"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'order-photos'
    AND EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id::text = (storage.foldername(name))[1]
      AND (orders.client_id = auth.uid() OR orders.professional_id = auth.uid())
    )
  );

CREATE POLICY "Clients can upload order photos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'order-photos'
    AND EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id::text = (storage.foldername(name))[1]
      AND orders.client_id = auth.uid()
    )
  );

-- ─── CHAT MEDIA BUCKET POLICIES ────────────────────────

CREATE POLICY "Chat participants can read chat media"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'chat-media'
    AND EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id::text = (storage.foldername(name))[1]
      AND (orders.client_id = auth.uid() OR orders.professional_id = auth.uid())
    )
  );

CREATE POLICY "Chat participants can upload media"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'chat-media'
    AND EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id::text = (storage.foldername(name))[1]
      AND (orders.client_id = auth.uid() OR orders.professional_id = auth.uid())
    )
  );
