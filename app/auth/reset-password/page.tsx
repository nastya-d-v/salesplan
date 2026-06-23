'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/lib/store';
import { authThemeColors } from '@/lib/authThemeColors';
import { t } from '@/lib/i18n';
import { establishRecoverySession, updatePassword } from '@/lib/authUtils';

function ResetPasswordForm() {
  const router = useRouter();
  const { theme, currentLanguage } = useStore((state) => ({
    theme: state.theme,
    currentLanguage: state.currentLanguage,
  }));
  const colors = authThemeColors[theme] || authThemeColors.blue;

  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const inputStyle = {
    background: colors.inputBg,
    border: `1px solid ${colors.inputBorder}`,
    boxShadow: colors.inputShadow,
  };

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      const result = await establishRecoverySession();
      if (cancelled) return;

      if (result.ok) {
        setReady(true);
        setChecking(false);
        return;
      }

      setError(
        result.error === 'invalid_link'
          ? t('auth.passwordResetLinkInvalid', currentLanguage)
          : result.error,
      );
      setChecking(false);
    };

    init();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event) => {
      if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          setReady(true);
          setChecking(false);
          setError('');
        }
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [currentLanguage]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError(t('auth.passwordsMismatch', currentLanguage));
      return;
    }
    if (password.length < 6) {
      setError(t('auth.passwordMinLength', currentLanguage));
      return;
    }

    setLoading(true);
    const result = await updatePassword(password);
    if (result.ok) {
      await supabase.auth.signOut();
      setSuccess(true);
    } else {
      setError(
        result.error === 'password_too_short'
          ? t('auth.passwordMinLength', currentLanguage)
          : result.error === 'session_expired'
            ? t('auth.passwordResetSessionExpired', currentLanguage)
            : t('auth.passwordUpdateFailed', currentLanguage),
      );
    }
    setLoading(false);
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: colors.bg }}>
        <div className="animate-pulse text-gray-500">{t('auth.verifyingLink', currentLanguage)}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: colors.bg }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div
            className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center shadow-lg"
            style={{ background: colors.iconBg, boxShadow: colors.iconShadow }}
          >
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={colors.iconStroke} strokeWidth="2">
              <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: colors.title }}>
            {t('auth.setNewPasswordTitle', currentLanguage)}
          </h1>
        </div>

        <div
          className="rounded-3xl p-8 shadow-xl backdrop-blur-sm"
          style={{
            background: 'rgba(255, 255, 255, 0.6)',
            boxShadow: `0 8px 32px ${colors.iconStroke}20, inset 0 1px 0 rgba(255, 255, 255, 0.8)`,
            border: '1px solid rgba(255, 255, 255, 0.5)',
          }}
        >
          {success ? (
            <div className="space-y-4 text-center">
              <p className="text-sm font-medium text-green-700 bg-green-50 p-3 rounded-xl">
                {t('auth.passwordUpdatedSuccess', currentLanguage)}
              </p>
              <button
                type="button"
                onClick={() => router.push('/auth/login')}
                className="w-full py-3.5 rounded-xl font-semibold text-white transition-all hover:opacity-95"
                style={{ background: colors.buttonGradient, boxShadow: colors.buttonShadow }}
              >
                {t('auth.backToLogin', currentLanguage)}
              </button>
            </div>
          ) : !ready ? (
            <div className="space-y-4 text-center">
              <p className="text-sm text-red-600 bg-red-50 p-3 rounded-xl">
                {error || t('auth.passwordResetLinkInvalid', currentLanguage)}
              </p>
              <Link
                href="/auth/forgot-password"
                className="inline-block font-semibold hover:underline text-sm"
                style={{ color: colors.link }}
              >
                {t('auth.sendResetLink', currentLanguage)}
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <p className="text-sm text-center" style={{ color: colors.subtitle }}>
                {t('auth.setNewPasswordMessage', currentLanguage)}
              </p>

              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: colors.title }}>
                  {t('auth.password', currentLanguage)}
                </label>
                <input
                  type="password"
                  placeholder={t('auth.enterPassword', currentLanguage)}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-0 transition-all"
                  style={{ ...inputStyle, ['--tw-ring-color' as string]: colors.focusRing } as React.CSSProperties}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: colors.title }}>
                  {t('auth.confirmPassword', currentLanguage)}
                </label>
                <input
                  type="password"
                  placeholder={t('auth.repeatPassword', currentLanguage)}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-0 transition-all"
                  style={{ ...inputStyle, ['--tw-ring-color' as string]: colors.focusRing } as React.CSSProperties}
                />
              </div>

              {error && (
                <div className="text-sm text-red-600 bg-red-50 p-3 rounded-xl">{error}</div>
              )}

              <button
                type="submit"
                disabled={loading || !password || !confirmPassword}
                className="w-full py-3.5 rounded-xl font-semibold text-white transition-all hover:opacity-95 disabled:opacity-70 disabled:cursor-not-allowed"
                style={{ background: colors.buttonGradient, boxShadow: colors.buttonShadow }}
              >
                {loading ? t('auth.savingPassword', currentLanguage) : t('form.save', currentLanguage)}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-pulse text-gray-500">Loading...</div></div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
