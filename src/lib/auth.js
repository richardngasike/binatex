import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import Cookies from 'js-cookie';
import { getMe, getBalance } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const token = Cookies.get('token');
      if (!token) { setLoading(false); return; }
      const [userRes, balRes] = await Promise.all([getMe(), getBalance()]);
      setUser(userRes.data.user);
      setBalance(balRes.data.balance);
    } catch {
      Cookies.remove('token');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshBalance = useCallback(async () => {
    try {
      const res = await getBalance();
      setBalance(res.data.balance);
    } catch {}
  }, []);

  const logout = useCallback(() => {
    Cookies.remove('token');
    setUser(null);
    setBalance(0);
    window.location.href = '/login';
  }, []);

  useEffect(() => { fetchUser(); }, [fetchUser]);

  return (
    <AuthContext.Provider value={{ user, balance, loading, fetchUser, refreshBalance, logout, setUser, setBalance }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
