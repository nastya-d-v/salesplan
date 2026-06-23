'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { authThemeColors } from '@/lib/authThemeColors';
import { t } from '@/lib/i18n';
import { sendPasswordResetEmail } from '@/lib/authUtils';

export default function ForgotPasswordPage() {
  const { theme, currentLanguage } = useStore((state) => ({
    theme: state.theme,
    currentLanguage: state.currentLanguage,
  }));
  const colors = authThemeColors[theme] || authThemeColors.blue;

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const inputStyle = {
    background: colors.inputBg,
    border: `1px solid ${colors.inputBorder}`,
    boxShadow: colors.inputShadow,
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await sendPasswordResetEmail(email);
    if (result.ok) {
      setSent(true);
    } else {
      setError(
        result.error === 'invalid_input'
          ? t('auth.errorInvalidInput', currentLanguage)
          : t('auth.passwordResetFailed', currentLanguage),
      );
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: colors.bg }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div
            className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center shadow-lg"
            style={{ background: colors.iconBg, boxShadow: colors.iconShadow }}
          >
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={colors.iconStroke} strokeWidth="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: colors.title }}>
            {t('auth.resetPasswordTitle', currentLanguage)}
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
          {sent ? (
            <div className="space-y-4 text-center">
              <p className="text-sm font-medium" style={{ color: colors.title }}>
                {t('auth.passwordResetEmailSent', currentLanguage)}
              </p>
              <p className="text-sm" style={{ color: colors.subtitle }}>
                {t('auth.passwordResetOpenInBrowser', currentLanguage)}
              </p>
              <Link
                href="/auth/login"
                className="inline-block w-full py-3.5 rounded-xl font-semibold text-white text-center transition-all hover:opacity-95"
                style={{ background: colors.buttonGradient, boxShadow: colors.buttonShadow }}
              >
                {t('auth.backToLogin', currentLanguage)}
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <p className="text-sm text-center" style={{ color: colors.subtitle }}>
                {t('auth.resetPasswordMessage', currentLanguage)}
              </p>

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

              {error && (
                <div className="text-sm text-red-600 bg-red-50 p-3 rounded-xl">{error}</div>
              )}

              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="w-full py-3.5 rounded-xl font-semibold text-white transition-all hover:opacity-95 disabled:opacity-70 disabled:cursor-not-allowed"
                style={{ background: colors.buttonGradient, boxShadow: colors.buttonShadow }}
              >
                {loading ? t('auth.sendingResetLink', currentLanguage) : t('auth.sendResetLink', currentLanguage)}
              </button>

              <p className="text-center text-sm" style={{ color: colors.subtitle }}>
                <Link href="/auth/login" className="font-semibold hover:underline" style={{ color: colors.link }}>
                  {t('auth.backToLogin', currentLanguage)}
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
