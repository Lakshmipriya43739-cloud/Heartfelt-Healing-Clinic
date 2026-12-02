import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  getMyDoctorId,
  getMyRole,
  isSupabaseConfigured,
  supabase,
} from '../lib/supabase';

const AuthContext = createContext(null);

function normalizeRole(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : null;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [role, setRole] = useState(null);
  const [doctorId, setDoctorId] = useState(null);
  const [loading, setLoading] = useState(true);
  const signingInRef = useRef(false);
  const lastSignedInTokenRef = useRef(null);

  const loadUserContext = useCallback(async (activeSession) => {
    if (!activeSession?.user) {
      setRole(null);
      setDoctorId(null);
      return {
        email: null,
        userId: null,
        role: null,
        rpcRole: null,
        profileError: '',
        doctorId: null,
      };
    }

    const userId = activeSession.user.id;
    let rpcRoleRaw = null;
    let rpcError = '';

    try {
      rpcRoleRaw = await getMyRole();
    } catch (err) {
      rpcError = err?.message || 'Failed to execute my_role().';
    }

    const verifiedRole = normalizeRole(rpcRoleRaw);
    setRole(verifiedRole);

    let resolvedDoctorId = null;
    if (verifiedRole === 'doctor') {
      try {
        resolvedDoctorId = await getMyDoctorId();
      } catch (err) {
        console.error('Failed to resolve my_doctor_id():', err);
      }
    }
    setDoctorId(resolvedDoctorId);

    return {
      email: activeSession.user.email || null,
      userId,
      role: verifiedRole,
      rpcRole: rpcRoleRaw ?? null,
      profileError: rpcError,
      doctorId: resolvedDoctorId,
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return undefined;
    }

    async function initAuth() {
      try {
        const {
          data: { session: initialSession },
        } = await supabase.auth.getSession();

        if (!mounted) return;
        setSession(initialSession);

        if (initialSession) {
          await loadUserContext(initialSession);
        }
      } catch (err) {
        console.error('Failed to restore session:', err);
        if (mounted) {
          setRole(null);
          setDoctorId(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      if (!mounted || event === 'INITIAL_SESSION') return;

      if (
        event === 'SIGNED_IN' &&
        (signingInRef.current ||
          (nextSession?.access_token &&
            nextSession.access_token === lastSignedInTokenRef.current))
      ) {
        return;
      }

      setSession(nextSession);

      if (!nextSession) {
        lastSignedInTokenRef.current = null;
        setRole(null);
        setDoctorId(null);
        setLoading(false);
        return;
      }

      try {
        await loadUserContext(nextSession);
      } catch (err) {
        console.error('Failed to refresh user role:', err);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadUserContext]);

  const signIn = async (email, password) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        'Unable to connect to Supabase. Missing VITE_SUPABASE_ANON_KEY in .env.'
      );
    }

    signingInRef.current = true;
    setRole(null);
    setDoctorId(null);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;

      lastSignedInTokenRef.current = data.session?.access_token || null;
      setSession(data.session);
      const context = await loadUserContext(data.session);
      return context;
    } finally {
      signingInRef.current = false;
    }
  };

  const signOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    lastSignedInTokenRef.current = null;
    setSession(null);
    setRole(null);
    setDoctorId(null);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        role,
        doctorId,
        loading,
        isConfigured: isSupabaseConfigured,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
