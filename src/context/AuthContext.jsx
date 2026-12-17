import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import authService from '../services/authService';

const AuthContext = createContext(null);
const INITIAL_RETRY_DELAY = 5000;
const MAX_RETRY_DELAY = 60000;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);
  const channelRef = useRef(null);
  const authCheckRef = useRef(0);
  const authCheckInFlightRef = useRef(null);
  const sessionVersionRef = useRef(0);
  const userIdRef = useRef(null);
  const authRetryRef = useRef(null);
  const retryDueRef = useRef(null);
  const retryDelayRef = useRef(INITIAL_RETRY_DELAY);
  const checkAuthRef = useRef(null);

  const clearRetry = useCallback(() => {
    if (authRetryRef.current !== null) window.clearTimeout(authRetryRef.current);
    authRetryRef.current = null;
    retryDueRef.current = null;
    retryDelayRef.current = INITIAL_RETRY_DELAY;
  }, []);

  const scheduleRetry = useCallback(() => {
    if (authRetryRef.current !== null || retryDueRef.current === null || document.visibilityState !== 'visible') return;
    authRetryRef.current = window.setTimeout(() => {
      authRetryRef.current = null;
      if (document.visibilityState !== 'visible') return;
      retryDueRef.current = null;
      checkAuthRef.current();
    }, Math.max(0, retryDueRef.current - Date.now()));
  }, []);

  useEffect(() => {
    const handleExpired = () => {
      if (user) {
        sessionVersionRef.current += 1;
        authCheckRef.current += 1;
        clearRetry();
        userIdRef.current = null;
        setUser(null);
        setSessionExpired(true);
      }
    };
    window.addEventListener('auth-session-expired', handleExpired);
    return () => window.removeEventListener('auth-session-expired', handleExpired);
  }, [user, clearRetry]);

  const checkAuth = useCallback(async () => {
    const check = ++authCheckRef.current;
    authCheckInFlightRef.current = check;
    if (authRetryRef.current !== null) window.clearTimeout(authRetryRef.current);
    authRetryRef.current = null;
    try {
      const currentUser = await authService.getCurrentUser();
      if (check === authCheckRef.current) {
        clearRetry();
        if (userIdRef.current !== (currentUser?.id ?? null)) {
          sessionVersionRef.current += 1;
          userIdRef.current = currentUser?.id ?? null;
        }
        setUser(currentUser);
        return currentUser;
      }
    } catch (error) {
      console.warn('Không thể kiểm tra phiên đăng nhập:', error);
      if (check === authCheckRef.current) {
        if (error?.code === 'NETWORK_ERROR') {
          if (retryDueRef.current === null) {
            retryDueRef.current = Date.now() + retryDelayRef.current;
            retryDelayRef.current = Math.min(retryDelayRef.current * 2, MAX_RETRY_DELAY);
          }
          scheduleRetry();
        } else {
          clearRetry();
        }
      }
    } finally {
      if (authCheckInFlightRef.current === check) authCheckInFlightRef.current = null;
      if (check === authCheckRef.current) setLoading(false);
    }
  }, [clearRetry, scheduleRetry]);
  checkAuthRef.current = checkAuth;

  useEffect(() => {
    checkAuth();
    return () => {
      authCheckRef.current += 1;
      clearRetry();
    };
  }, [checkAuth, clearRetry]);

  useEffect(() => {
    const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('auth-session');
    channelRef.current = channel;

    const handleMessage = async (event) => {
      if (event.data === 'login') {
        sessionVersionRef.current += 1;
        const currentUser = await checkAuth();
        if (currentUser) {
          window.dispatchEvent(new CustomEvent('auth-login-other-tab', { detail: currentUser }));
        }
      } else if (event.data === 'logout') {
        clearRetry();
        sessionVersionRef.current += 1;
        authCheckRef.current += 1;
        userIdRef.current = null;
        setUser(null);
        setLoading(false);
        setSessionExpired(false);
      }
    };
    const handleVisibility = async () => {
      if (document.visibilityState !== 'visible') {
        if (authRetryRef.current !== null) window.clearTimeout(authRetryRef.current);
        authRetryRef.current = null;
        return;
      }
      if (authCheckInFlightRef.current === authCheckRef.current) return;
      if (retryDueRef.current !== null) {
        scheduleRetry();
        return;
      }
      const before = userIdRef.current;
      const currentUser = await checkAuth();
      if (currentUser && currentUser.id !== before) {
        window.dispatchEvent(new CustomEvent('auth-login-other-tab', { detail: currentUser }));
      }
    };
    if (channel) channel.addEventListener('message', handleMessage);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      if (channel) {
        channel.removeEventListener('message', handleMessage);
        channel.close();
      }
      channelRef.current = null;
    };
  }, [checkAuth, clearRetry, scheduleRetry]);

  const logout = useCallback(async () => {
    await authService.logout();
    clearRetry();
    sessionVersionRef.current += 1;
    authCheckRef.current += 1;
    userIdRef.current = null;
    setUser(null);
    setLoading(false);
    channelRef.current?.postMessage('logout');
  }, [clearRetry]);

  const login = useCallback(async (credentials) => {
    const authenticatedUser = await authService.login(credentials);
    clearRetry();
    sessionVersionRef.current += 1;
    authCheckRef.current += 1;
    userIdRef.current = authenticatedUser.id;
    setUser(authenticatedUser);
    setLoading(false);
    setSessionExpired(false);
    channelRef.current?.postMessage('login');
    return authenticatedUser;
  }, [clearRetry]);

  const finishOAuthLogin = useCallback(async () => {
    const authenticatedUser = await authService.getCurrentUser();
    if (!authenticatedUser) {
      throw new Error('Không xác nhận được phiên đăng nhập. Vui lòng thử lại.');
    }
    clearRetry();
    sessionVersionRef.current += 1;
    authCheckRef.current += 1;
    userIdRef.current = authenticatedUser.id;
    setUser(authenticatedUser);
    setLoading(false);
    setSessionExpired(false);
    channelRef.current?.postMessage('login');
    return authenticatedUser;
  }, [clearRetry]);

  const clearSessionExpired = useCallback(() => setSessionExpired(false), []);

  const refreshPersonalInfo = useCallback(async () => {
    const version = sessionVersionRef.current;
    const profile = await authService.getPersonalInfo();
    if (version !== sessionVersionRef.current || profile.id !== userIdRef.current) {
      throw new Error('Phiên đăng nhập đã thay đổi. Vui lòng tải lại hồ sơ.');
    }
    authCheckRef.current += 1;
    setUser(profile);
    return profile;
  }, []);

  const updatePersonalInfo = useCallback(async (profile) => {
    const version = sessionVersionRef.current;
    const updated = await authService.updatePersonalInfo(profile);
    if (version !== sessionVersionRef.current || updated.id !== userIdRef.current) {
      throw new Error('Phiên đăng nhập đã thay đổi. Vui lòng tải lại hồ sơ.');
    }
    authCheckRef.current += 1;
    setUser(updated);
    return updated;
  }, []);

  const updateAvatar = useCallback(async (publicId) => {
    const version = sessionVersionRef.current;
    const result = await authService.updateAvatar(publicId);
    if (version !== sessionVersionRef.current || result.profile.id !== userIdRef.current) {
      throw new Error('Phiên đăng nhập đã thay đổi. Vui lòng tải lại hồ sơ.');
    }
    authCheckRef.current += 1;
    setUser(result.profile);
    return result;
  }, []);

  const value = {
    user,
    loading,
    sessionExpired,
    clearSessionExpired,
    isAuthenticated: !!user,
    checkAuth,
    login,
    finishOAuthLogin,
    logout,
    refreshPersonalInfo,
    updatePersonalInfo,
    updateAvatar,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth phải được sử dụng bên trong AuthProvider');
  }
  return context;
}
