import { createClient } from '@supabase/supabase-js';

export const RECEPTIONIST_EMAIL = 'desk@test.com';

export const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://tupubpufrfekkpgpmobl.supabase.co';
export const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function getTodayDateString() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export async function getMyRole() {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.rpc('my_role');
  if (error) throw error;
  return data;
}

export function formatAuthErrorMessage(err) {
  const msg = (err?.message || '').toLowerCase();
  if (
    msg.includes('invalid login credentials') ||
    msg.includes('invalid_credentials')
  ) {
    return 'Incorrect email or password.';
  }
  if (
    msg.includes('failed to fetch') ||
    msg.includes('network') ||
    msg.includes('not configured')
  ) {
    return 'Unable to connect to Supabase. Check your internet connection and .env settings.';
  }
  return err?.message || 'Authentication failed.';
}

export async function getMyDoctorId() {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.rpc('my_doctor_id');
  if (error) throw error;
  return data;
}

export async function fetchDoctors() {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('doctors')
    .select('id, name')
    .order('name', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function fetchVisits({ visitDate, doctorId } = {}) {
  if (!supabase) throw new Error('Supabase is not configured.');
  let query = supabase
    .from('visits')
    .select(
      'id, doctor_id, visit_date, queue_number, patient_name, age, mobile, status, registered_at, called_at, done_at'
    )
    .order('visit_date', { ascending: false })
    .order('queue_number', { ascending: true });

  if (visitDate) {
    query = query.eq('visit_date', visitDate);
  }
  if (doctorId) {
    query = query.eq('doctor_id', doctorId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function searchPreviousPatients(term) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const clean = term.trim();
  if (!clean) return [];

  const { data, error } = await supabase
    .from('visits')
    .select('patient_name, age, mobile, registered_at')
    .or(`mobile.ilike.%${clean}%,patient_name.ilike.%${clean}%`)
    .order('registered_at', { ascending: false })
    .limit(5);

  if (error) throw error;
  return data || [];
}

export async function registerPatient({ name, age, mobile, doctorId }) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.rpc('register_patient', {
    p_name: name.trim(),
    p_age: Number(age),
    p_mobile: mobile.trim(),
    p_doctor: doctorId,
  });
  if (error) throw error;
  return data;
}

export async function callNextPatient() {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.rpc('call_next');
  if (error) throw error;
  return data;
}

export async function markDone() {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.rpc('mark_done');
  if (error) throw error;
}

export async function fetchPublicDisplay() {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.rpc('public_display');
  if (error) throw error;
  return data || [];
}
