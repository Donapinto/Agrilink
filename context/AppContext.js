'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';

// Shared state for the whole app: the signed-in pilot user, the service filter used by
// the demand and rates pages, and a refresh counter that tells data views to reload.
const AppContext = createContext(null);
const STORAGE_KEY = 'agrilink.userId';

export function AppProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [userId, setUserId] = useState(null);
  const [serviceFilter, setServiceFilter] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    fetch('/api/users')
      .then((r) => r.json())
      .then((d) => setUsers(d.users ?? []))
      .catch(() => setUsers([]));
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) setUserId(saved);
  }, []);

  useEffect(() => {
    if (userId) window.localStorage.setItem(STORAGE_KEY, userId);
  }, [userId]);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);
  const currentUser = users.find((u) => u.id === userId) ?? null;

  const value = {
    users,
    currentUser,
    userId,
    setUserId,
    serviceFilter,
    setServiceFilter,
    refreshKey,
    refresh,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}

// Calls the API with the signed-in user in a header. Never throws; returns { ok, data, error, fields }.
export async function apiFetch(path, { userId, method = 'GET', body } = {}) {
  try {
    const res = await fetch(path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(userId ? { 'x-user-id': userId } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, status: res.status, error: data.error || 'Something went wrong.', fields: data.fields };
    }
    return { ok: true, status: res.status, data };
  } catch {
    return { ok: false, status: 0, error: 'Network error. Check your connection and try again.' };
  }
}

// Loads data for the current user. Reloads when the user changes or refresh() is called.
// Pass `needsUser: false` for public pages such as the demand board.
export function useApiData(path, { needsUser = true } = {}) {
  const { userId, refreshKey } = useApp();
  const [state, setState] = useState({ loading: true, data: null, error: null });

  useEffect(() => {
    if (needsUser && !userId) {
      setState({ loading: false, data: null, error: null });
      return;
    }
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    apiFetch(path, { userId }).then((res) => {
      if (cancelled) return;
      setState(
        res.ok
          ? { loading: false, data: res.data, error: null }
          : { loading: false, data: null, error: res.error }
      );
    });
    return () => {
      cancelled = true;
    };
  }, [path, userId, needsUser, refreshKey]);

  return state;
}
