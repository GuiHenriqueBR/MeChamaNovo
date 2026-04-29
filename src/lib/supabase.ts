/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const isDemoMode = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true';
const isPaymentGatewayEnabled = import.meta.env.VITE_PAYMENT_GATEWAY_ENABLED === 'true';

const PLACEHOLDER_URL = 'https://placeholder.supabase.co';
const PLACEHOLDER_KEY = 'placeholder-key';

function checkSupabaseConfigured(): boolean {
  if (!supabaseUrl || !supabaseAnonKey) return false;
  const urlLower = supabaseUrl.toLowerCase();
  return (
    !urlLower.includes('placeholder') &&
    !urlLower.includes('your_project_ref') &&
    !supabaseAnonKey.includes('placeholder') &&
    !supabaseAnonKey.includes('your-anon-key')
  );
}

const _isConfigured = checkSupabaseConfigured();

if (!_isConfigured && isDemoMode) {
  console.warn(
    'Supabase credentials not configured. VITE_ENABLE_DEMO_MODE=true is enabled, so the app will use demo data.'
  );
} else if (!_isConfigured) {
  console.warn(
    'Supabase credentials not configured. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to run production data.'
  );
}

function createSupabaseClient() {
  if ((globalThis as Record<string, unknown>).__supabaseClient) {
    return (globalThis as Record<string, unknown>).__supabaseClient as ReturnType<typeof createClient<Database>>;
  }

  const client = createClient<Database>(
    _isConfigured ? supabaseUrl : PLACEHOLDER_URL,
    _isConfigured ? supabaseAnonKey : PLACEHOLDER_KEY,
    {
      auth: {
        autoRefreshToken: _isConfigured,
        persistSession: _isConfigured,
        detectSessionInUrl: _isConfigured,
      },
    }
  );

  (globalThis as Record<string, unknown>).__supabaseClient = client;
  return client;
}

export const supabase = createSupabaseClient();

export function isSupabaseConfigured(): boolean {
  return _isConfigured;
}

export function isDemoModeEnabled(): boolean {
  return isDemoMode;
}

export function isPaymentGatewayConfigured(): boolean {
  return isPaymentGatewayEnabled;
}
