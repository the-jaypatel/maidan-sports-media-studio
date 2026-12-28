"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { StorageQuotaInfo, StorageSettings, UserProfile } from "@/types";

interface SessionContextValue {
  user: UserProfile | null;
  quota: StorageQuotaInfo | null;
  storageSettings: StorageSettings | null;
  loading: boolean;
  refreshSession: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue>({
  user: null,
  quota: null,
  storageSettings: null,
  loading: true,
  refreshSession: async () => {},
});

export function SessionProvider({
  initialUser,
  initialQuota,
  initialSettings,
  children,
}: {
  initialUser: UserProfile | null;
  initialQuota: StorageQuotaInfo | null;
  initialSettings: StorageSettings | null;
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<UserProfile | null>(initialUser);
  const [quota, setQuota] = useState<StorageQuotaInfo | null>(initialQuota);
  const [storageSettings, setStorageSettings] = useState<StorageSettings | null>(
    initialSettings
  );
  const [loading, setLoading] = useState(false);

  const refreshSession = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setQuota(data.quota);
        setStorageSettings(data.storageSettings);
      } else {
        setUser(null);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setUser(initialUser);
    setQuota(initialQuota);
    setStorageSettings(initialSettings);
  }, [initialUser, initialQuota, initialSettings]);

  return (
    <SessionContext.Provider
      value={{ user, quota, storageSettings, loading, refreshSession }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  return useContext(SessionContext);
}
