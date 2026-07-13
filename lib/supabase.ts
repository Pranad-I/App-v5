import { createClient } from '@supabase/supabase-js';

type QueryResult<T = unknown> = Promise<{ data: T | null; error: null }>;

function createFallbackQuery() {
  const query = {
    select: () => query,
    order: () => query,
    limit: () => query,
    then: (resolve: (value: { data: null; error: null }) => unknown) =>
      Promise.resolve({ data: null, error: null }).then(resolve),
  };

  return query;
}

function createFallbackSupabase() {
  return {
    from: () => createFallbackQuery(),
    auth: {
      signInWithPassword: async () => ({ data: null, error: null }),
    },
  };
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : createFallbackSupabase();

export type Device = {
  id: string;
  name: string;
  device_type: string;
  ip_address: string;
  mac_address: string;
  status: 'Approved' | 'Blocked' | 'Quarantined' | 'Unknown';
  risk_level: 'Low' | 'Medium' | 'High';
  first_seen: string;
  last_seen: string;
  data_usage_gb: number;
};

export type AccessLog = {
  id: string;
  device_name: string;
  device_ip: string;
  action: string;
  performed_by: string;
  details: string;
  created_at: string;
};

export type NetworkActivity = {
  id: string;
  hour_label: string;
  connections: number;
  approvals: number;
  blocks: number;
  quarantines: number;
  unknowns: number;
};
