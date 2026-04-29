-- ============================================================
-- User Settings and Account Deletion Requests
-- Run AFTER 007_support_tickets.sql
-- ============================================================

CREATE TABLE IF NOT EXISTS user_settings (
  user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  notifications JSONB NOT NULL DEFAULT '{"push":true,"email":true,"sms":false,"promotions":true,"orders":true,"messages":true}'::jsonb,
  privacy JSONB NOT NULL DEFAULT '{"publicProfile":true,"showLocation":false,"allowDirectMessages":true}'::jsonb,
  preferences JSONB NOT NULL DEFAULT '{"darkTheme":false,"language":"pt-BR","currency":"BRL"}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS account_deletion_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_account_deletion_requests_one_pending
  ON account_deletion_requests(user_id)
  WHERE status = 'pending';

ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE account_deletion_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own settings"
  ON user_settings FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own settings"
  ON user_settings FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own settings"
  ON user_settings FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read own deletion requests"
  ON account_deletion_requests FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can request own account deletion"
  ON account_deletion_requests FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP TRIGGER IF EXISTS set_user_settings_updated_at ON user_settings;
CREATE TRIGGER set_user_settings_updated_at
  BEFORE UPDATE ON user_settings FOR EACH ROW EXECUTE FUNCTION app_private.update_updated_at();