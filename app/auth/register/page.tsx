'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/lib/store';
import { authThemeColors } from '@/lib/authThemeColors';
import { t } from '@/lib/i18n';

export default function RegisterPage() {
  const router = useRouter();
  const { theme, currentLanguage } = useStore((state) => ({ theme: state.theme, currentLanguage: state.currentLanguage }));
  const colors = authThemeColors[theme] || authThemeColors.blue;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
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

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError(t('auth.errorInvalidInput', currentLanguage));
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: { data: { name: trimmedName } },
      });

      if (error) {
        setError(error.message);
      } else {
        router.push('/auth/login');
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
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: colors.title }}>
            {t('auth.welcome', currentLanguage)}
          </h1>
          <p className="text-base" style={{ color: colors.subtitle }}>
            {t('auth.registerSubtitle', currentLanguage)}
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
          <form onSubmit={handleRegister} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: colors.title }}>
                {t('auth.name', currentLanguage)}
              </label>
              <input
                type="text"
                placeholder={t('auth.enterName', currentLanguage)}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
                className="w-full px-4 py-3 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-0 transition-all"
                style={{ ...inputStyle, ['--tw-ring-color' as string]: colors.focusRing } as React.CSSProperties}
              />
            </div>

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
              {loading ? t('auth.registering', currentLanguage) : t('auth.registerBtn', currentLanguage)}
            </button>
          </form>

          <p className="mt-6 text-center text-sm" style={{ color: colors.subtitle }}>
            {t('auth.alreadyHaveAccount', currentLanguage)}{' '}
            <Link
              href="/auth/login"
              className="font-semibold hover:underline"
              style={{ color: colors.link }}
            >
              {t('auth.signIn', currentLanguage)}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
