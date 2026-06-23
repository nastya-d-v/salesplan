'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/lib/store';
import { authThemeColors } from '@/lib/authThemeColors';
import { t } from '@/lib/i18n';

function LoginForm() {
  const router = useRouter();
  const { theme, currentLanguage } = useStore((state) => ({ theme: state.theme, currentLanguage: state.currentLanguage }));
  const colors = authThemeColors[theme] || authThemeColors.blue;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError(error.message);
      } else {
        router.push('/dashboard');
      }
    } catch (err) {
      setError(t('auth.errorGeneric', currentLanguage));
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    background: colors.inputBg,
    border: `1px solid ${colors.inputBorder}`,
    boxShadow: colors.inputShadow,
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: colors.bg }}>
      <div className="w-full max-w-md">
        {/* Header with icon */}
        <div className="text-center mb-8">
          <div
            className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center shadow-lg"
            style={{
              background: colors.iconBg,
              boxShadow: colors.iconShadow,
            }}
          >
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={colors.iconStroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
          </div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: colors.title }}>
            {t('auth.welcome', currentLanguage)}
          </h1>
          <p className="text-base" style={{ color: colors.subtitle }}>
            {t('auth.signInSubtitle', currentLanguage)}
          </p>
        </div>

        {/* Form container - frosted glass */}
        <div
          className="rounded-3xl p-8 shadow-xl backdrop-blur-sm"
          style={{
            background: 'rgba(255, 255, 255, 0.6)',
            boxShadow: `0 8px 32px ${colors.iconStroke}20, inset 0 1px 0 rgba(255, 255, 255, 0.8)`,
            border: '1px solid rgba(255, 255, 255, 0.5)',
          }}
        >
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: colors.title }}>
                {t('auth.email', currentLanguage)}
              </label>
              <input
                type="email"
                placeholder={t('auth.enterEmail', currentLanguage)}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-0 transition-all"
                style={{ ...inputStyle, ['--tw-ring-color' as string]: colors.focusRing } as React.CSSProperties}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-semibold" style={{ color: colors.title }}>
                  {t('auth.password', currentLanguage)}
                </label>
                <Link
                  href="/auth/forgot-password"
                  className="text-sm font-medium hover:underline"
                  style={{ color: colors.link }}
                >
                  {t('auth.forgotPassword', currentLanguage)}
                </Link>
              </div>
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

            {error && (
              <div className="text-sm text-red-600 bg-red-50 p-3 rounded-xl">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-semibold text-white transition-all hover:opacity-95 disabled:opacity-70 disabled:cursor-not-allowed"
              style={{
                background: colors.buttonGradient,
                boxShadow: colors.buttonShadow,
              }}
            >
              {loading ? t('auth.signingIn', currentLanguage) : t('auth.signIn', currentLanguage)}
            </button>
          </form>

          <p className="mt-6 text-center text-sm" style={{ color: colors.subtitle }}>
            {t('auth.noAccount', currentLanguage)}{' '}
            <Link
              href="/auth/register"
              className="font-semibold hover:underline"
              style={{ color: colors.link }}
            >
              {t('auth.registerBtn', currentLanguage)}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">
      <div className="animate-pulse text-gray-500">Loading...</div>
    </div>}>
      <LoginForm />
    </Suspense>
  );
}
