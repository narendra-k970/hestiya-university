'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { AlertTriangle, LogOut } from 'lucide-react';

// ============================================================================
// SINGLE-DEVICE SESSION WATCHER COMPONENT
// ----------------------------------------------------------------------------
// Periodically checks with /api/auth/verify-session.
// If the account is logged in from another device or browser, the server
// returns 401 with reason: 'CONCURRENT_LOGIN'.
// This component displays an alert modal and cleanly logs the user out.
// ============================================================================

export default function SessionWatcher() {
  const router = useRouter();
  const pathname = usePathname();
  const [loggedOutNotice, setLoggedOutNotice] = useState(false);

  useEffect(() => {
    // Never run or watch on authentication screens
    if (
      !pathname ||
      pathname.startsWith('/login') ||
      pathname.startsWith('/register') ||
      pathname.startsWith('/forgot-password')
    ) {
      setLoggedOutNotice(false);
      return;
    }

    let isChecking = false;

    const checkCurrentSession = async () => {
      if (typeof window === 'undefined') return;

      const storedUser = localStorage.getItem('hestiya_user');
      const storedToken = localStorage.getItem('hestiya_token');

      // If user isn't logged in, skip checking
      if (!storedUser && !storedToken) return;

      if (isChecking) return;
      isChecking = true;

      try {
        const res = await fetch('/api/auth/verify-session', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(storedToken ? { Authorization: `Bearer ${storedToken}` } : {}),
          },
          body: JSON.stringify({ token: storedToken || '' }),
        });

        if (res.status === 401) {
          const data = await res.json().catch(() => ({}));
          if (data.reason === 'CONCURRENT_LOGIN') {
            // Logged in from another device!
            handleConcurrentLogout();
          }
        }
      } catch (err) {
        // Network offline or transient error, do not logout on transient failure
      } finally {
        isChecking = false;
      }
    };

    const handleConcurrentLogout = () => {
      // Clear client session
      localStorage.removeItem('hestiya_user');
      localStorage.removeItem('hestiya_token');
      // Also request server to clear any lingering cookies
      fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
      setLoggedOutNotice(true);
    };

    // Initial check on mount
    checkCurrentSession();

    // Check periodically every 15 seconds
    const interval = setInterval(checkCurrentSession, 15000);

    // Also check immediately when user switches back to this browser tab
    const handleFocus = () => {
      checkCurrentSession();
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        checkCurrentSession();
      }
    });

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, [pathname]);

  const handleRedirectLogin = () => {
    setLoggedOutNotice(false);
    window.location.href = '/login?reason=concurrent_session';
  };

  if (!loggedOutNotice) return null;

  return (
    <div className="fixed inset-0 z-9999 bg-stone-950/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 text-stone-900 shadow-2xl border border-stone-200/90 space-y-6 text-center">
        
        <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto shadow-inner">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <div className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-black text-stone-950 font-serif tracking-tight">
            Session Ended on This Device
          </h2>
          <p className="text-sm text-stone-600 leading-relaxed max-w-sm mx-auto">
            Your account was signed in from another device or browser. To maintain account security, this session has been automatically signed out.
          </p>
          <div className="inline-block px-3 py-1 rounded-full bg-stone-100 text-stone-600 text-xs font-medium border border-stone-200">
            Policy: Only 1 active device session is permitted
          </div>
        </div>

        <div className="pt-1">
          <button
            onClick={handleRedirectLogin}
            className="w-full py-3.5 px-6 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-stone-950 font-extrabold text-sm shadow-md hover:shadow-lg transition-all inline-flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <LogOut className="w-4 h-4" />
            <span>Return to Sign In</span>
          </button>
        </div>

      </div>
    </div>
  );
}
