import type { Session, User } from '@supabase/supabase-js';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { supabase } from '@/lib/supabase';
import type { ProfileRow } from '@/lib/database.types';

export type AuthProfile = ProfileRow;

export interface AuthProfileUpdate {
  full_name?: string | null;
  date_of_birth?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  role?: string;
}

interface OtpRequestOptions {
  shouldCreateUser?: boolean;
  fullName?: string;
  phone?: string;
  whatsapp?: string;
}

interface PasswordSignUpOptions {
  fullName: string;
  dateOfBirth: string;
  phone: string;
}

type BeforeSignOutCleanup = () => Promise<void>;

interface AuthContextValue {
  session: Session | null;
  profile: AuthProfile | null;
  loading: boolean;
  profileError: Error | null;
  signInWithEmailOtp: (email: string, options?: OtpRequestOptions) => Promise<void>;
  signUpWithPassword: (
    email: string,
    password: string,
    options: PasswordSignUpOptions,
  ) => Promise<boolean>;
  resendSignUpOtp: (email: string) => Promise<void>;
  verifyEmailOtp: (email: string, token: string, type?: 'email' | 'signup') => Promise<void>;
  updateProfile: (patch: AuthProfileUpdate) => Promise<void>;
  deleteAccount: () => Promise<void>;
  signOut: (scope?: 'global' | 'local' | 'others') => Promise<void>;
  registerBeforeSignOut: (cleanup: BeforeSignOutCleanup) => () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

function optionalString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

async function saveProfileForUser(user: User, fallbackEmail: string): Promise<AuthProfile> {
  const { data: existingProfile, error: existingProfileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (existingProfileError) throw existingProfileError;

  const metadata = user.user_metadata ?? {};
  const fields = {
    full_name:
      optionalString(metadata.full_name) ?? existingProfile?.full_name ?? null,
    date_of_birth:
      optionalString(metadata.date_of_birth) ?? existingProfile?.date_of_birth ?? null,
    phone: optionalString(metadata.phone) ?? existingProfile?.phone ?? null,
    whatsapp: optionalString(metadata.whatsapp) ?? existingProfile?.whatsapp ?? null,
    role: existingProfile?.role ?? 'guest',
    updated_at: new Date().toISOString(),
  };

  if (existingProfile) {
    const { data, error } = await supabase
      .from('profiles')
      .update(fields)
      .eq('id', user.id)
      .select('*')
      .single();

    if (error) throw error;
    return data;
  }

  const { data, error } = await supabase
    .from('profiles')
    .insert({
      id: user.id,
      email: user.email ?? fallbackEmail,
      full_name: fields.full_name,
      date_of_birth: fields.date_of_birth,
      phone: fields.phone,
      whatsapp: fields.whatsapp,
      role: fields.role,
    })
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<AuthProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState<Error | null>(null);
  const requestId = useRef(0);
  const beforeSignOutCleanup = useRef<BeforeSignOutCleanup | null>(null);

  const registerBeforeSignOut = useCallback((cleanup: BeforeSignOutCleanup) => {
    beforeSignOutCleanup.current = cleanup;
    return () => {
      if (beforeSignOutCleanup.current === cleanup) {
        beforeSignOutCleanup.current = null;
      }
    };
  }, []);

  const runBeforeSignOutCleanup = useCallback(async () => {
    await beforeSignOutCleanup.current?.();
  }, []);

  const loadProfile = useCallback(async (userId: string, request: number) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw error;
    if (request === requestId.current) setProfile(data);
  }, []);

  useEffect(() => {
    let active = true;

    const applySession = (nextSession: Session | null) => {
      const request = ++requestId.current;
      setSession(nextSession);
      setProfileError(null);
      setLoading(true);

      if (!nextSession) {
        setProfile(null);
        setLoading(false);
        return;
      }

      void Promise.resolve()
        .then(() => loadProfile(nextSession.user.id, request))
        .catch((error: unknown) => {
          if (request === requestId.current) setProfileError(toError(error));
        })
        .finally(() => {
          if (request === requestId.current) setLoading(false);
        });
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) applySession(nextSession);
    });

    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active || requestId.current > 0) return;
        if (error) throw error;
        applySession(data.session);
      })
      .catch((error: unknown) => {
        if (!active || requestId.current > 0) return;
        setProfileError(toError(error));
        setLoading(false);
      });

    return () => {
      active = false;
      requestId.current += 1;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signInWithEmailOtp = useCallback(
    async (email: string, options: OtpRequestOptions = {}) => {
      const normalizedEmail = email.trim().toLowerCase();
      const metadata = {
        ...(options.fullName ? { full_name: options.fullName.trim() } : {}),
        ...(options.phone ? { phone: options.phone.trim() } : {}),
        ...(options.whatsapp ? { whatsapp: options.whatsapp.trim() } : {}),
      };
      const { error } = await supabase.auth.signInWithOtp({
        email: normalizedEmail,
        options: {
          shouldCreateUser: options.shouldCreateUser ?? true,
          ...(Object.keys(metadata).length > 0 ? { data: metadata } : {}),
        },
      });

      if (error) throw error;
    },
    [],
  );

  const signUpWithPassword = useCallback(
    async (
      email: string,
      password: string,
      options: PasswordSignUpOptions,
    ): Promise<boolean> => {
      const normalizedEmail = email.trim().toLowerCase();
      const fullName = options.fullName.trim();
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: {
            full_name: fullName,
            date_of_birth: options.dateOfBirth,
            phone: options.phone,
          },
        },
      });

      if (error) throw error;
      if (!data.user) throw new Error('Supabase did not return the new user.');

      if (data.session) {
        setSession(data.session);
        const savedProfile = await saveProfileForUser(data.user, normalizedEmail);
        setProfile(savedProfile);
        setProfileError(null);
      }

      return Boolean(data.session);
    },
    [],
  );

  const resendSignUpOtp = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
    });

    if (error) throw error;
  }, []);

  const verifyEmailOtp = useCallback(
    async (email: string, token: string, type: 'email' | 'signup' = 'email') => {
      const normalizedEmail = email.trim().toLowerCase();
      const { data, error } = await supabase.auth.verifyOtp({
        email: normalizedEmail,
        token: token.trim(),
        type,
      });

      if (error) throw error;
      if (!data.user || !data.session) {
        throw new Error('Email verification did not return an authenticated session.');
      }

      setSession(data.session);
      let savedProfile: AuthProfile;
      try {
        savedProfile = await saveProfileForUser(data.user, normalizedEmail);
      } catch (error) {
        throw new Error(
          'Email verified, but the profile could not be saved. Apply supabase/schema.sql, then sign in again.',
          { cause: error },
        );
      }

      setProfile(savedProfile);
      setProfileError(null);
    },
    [],
  );

  const updateProfile = useCallback(
    async (patch: AuthProfileUpdate) => {
      if (!session?.user) throw new Error('Sign in before updating your profile.');

      const metadata = session.user.user_metadata ?? {};
      const row = {
        full_name: Object.prototype.hasOwnProperty.call(patch, 'full_name')
          ? patch.full_name ?? null
          : profile?.full_name ?? optionalString(metadata.full_name),
        date_of_birth: Object.prototype.hasOwnProperty.call(patch, 'date_of_birth')
          ? patch.date_of_birth ?? null
          : profile?.date_of_birth ?? optionalString(metadata.date_of_birth),
        phone: Object.prototype.hasOwnProperty.call(patch, 'phone')
          ? patch.phone ?? null
          : profile?.phone ?? optionalString(metadata.phone),
        whatsapp: Object.prototype.hasOwnProperty.call(patch, 'whatsapp')
          ? patch.whatsapp ?? null
          : profile?.whatsapp ?? optionalString(metadata.whatsapp),
        role: patch.role ?? profile?.role ?? 'guest',
        updated_at: new Date().toISOString(),
      };
      const { data, error } = await supabase
        .from('profiles')
        .update(row)
        .eq('id', session.user.id)
        .select('*')
        .maybeSingle();

      if (error) throw error;
      if (data) {
        setProfile(data);
      } else {
        const { data: insertedProfile, error: insertError } = await supabase
          .from('profiles')
          .insert({
            id: session.user.id,
            email: session.user.email ?? null,
            full_name: row.full_name,
            date_of_birth: row.date_of_birth,
            phone: row.phone,
            whatsapp: row.whatsapp,
            role: row.role,
          })
          .select('*')
          .single();
        if (insertError) throw insertError;
        setProfile(insertedProfile);
      }
      setProfileError(null);
    },
    [profile, session],
  );

  const signOut = useCallback(
    async (scope: 'global' | 'local' | 'others' = 'global') => {
      if (scope !== 'others') await runBeforeSignOutCleanup();
      const { error } = await supabase.auth.signOut({ scope });
      if (error) throw error;
    },
    [runBeforeSignOutCleanup],
  );

  const deleteAccount = useCallback(async () => {
    await runBeforeSignOutCleanup();
    const { error } = await supabase.rpc('delete_user_account');
    if (error) throw error;
    await signOut('local');
  }, [runBeforeSignOutCleanup, signOut]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      profile,
      loading,
      profileError,
      signInWithEmailOtp,
      signUpWithPassword,
      resendSignUpOtp,
      verifyEmailOtp,
      updateProfile,
      deleteAccount,
      signOut,
      registerBeforeSignOut,
    }),
    [
      session,
      profile,
      loading,
      profileError,
      signInWithEmailOtp,
      signUpWithPassword,
      resendSignUpOtp,
      verifyEmailOtp,
      updateProfile,
      deleteAccount,
      signOut,
      registerBeforeSignOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
