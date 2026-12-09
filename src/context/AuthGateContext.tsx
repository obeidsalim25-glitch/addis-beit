import { type Href, useRouter } from 'expo-router';
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

import { AuthGateModal, type AuthGateReason } from '@/components/AuthGateModal';

interface AuthGateContextValue {
  showAuthGate: (reason: AuthGateReason) => void;
}

const AuthGateContext = createContext<AuthGateContextValue | null>(null);

export function AuthGateProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [reason, setReason] = useState<AuthGateReason | null>(null);

  const showAuthGate = useCallback((nextReason: AuthGateReason) => {
    setReason(nextReason);
  }, []);

  const closeAuthGate = useCallback(() => {
    setReason(null);
  }, []);

  const goToSignUp = useCallback(() => {
    setReason(null);
    router.push('/auth/signup' as Href);
  }, [router]);

  const goToLogIn = useCallback(() => {
    setReason(null);
    router.push('/auth/login' as Href);
  }, [router]);

  const value = useMemo(() => ({ showAuthGate }), [showAuthGate]);

  return (
    <AuthGateContext.Provider value={value}>
      {children}
      <AuthGateModal
        visible={reason !== null}
        reason={reason ?? 'booking'}
        onClose={closeAuthGate}
        onSignUp={goToSignUp}
        onLogIn={goToLogIn}
      />
    </AuthGateContext.Provider>
  );
}

export function useAuthGate(): AuthGateContextValue {
  const context = useContext(AuthGateContext);
  if (!context) {
    throw new Error('useAuthGate must be used within an AuthGateProvider');
  }
  return context;
}
