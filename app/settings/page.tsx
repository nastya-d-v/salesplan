'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navigation from '@/components/Navigation';
import { supabase, getCurrentUser } from '@/lib/supabase';
import { useStore } from '@/lib/store';
import { FlagRu, FlagUs } from '@/components/FlagIcons';
import { t } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function SettingsPage() {
  const router = useRouter();
  const { currentLanguage, setLanguage, theme, setTheme } = useStore();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
          router.push('/auth/login');
          return;
        }
        setUser(currentUser);
      } catch (error) {
        console.error('Failed to load user:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [router]);

  const handleChangePassword = async () => {
    const newPassword = prompt('Enter new password:');
    if (!newPassword) return;

    setIsSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword.trim(),
      });

      if (error) {
        alert('Error: ' + error.message);
      } else {
        alert('Password changed successfully!');
      }

    } catch (err) {
      alert('Failed to change password');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportData = () => {
    alert('Export feature coming soon!');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t('msg.loading', currentLanguage)}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          {t('nav.settings', currentLanguage)}
        </h1>

        {/* Account Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Email"
              type="email"
              value={user?.email || ''}
              disabled
            />
            <Button onClick={handleChangePassword} loading={isSaving}>
              Change Password
            </Button>
          </CardContent>
        </Card>

        {/* Language Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Language</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <button
                onClick={() => setLanguage('ru')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentLanguage === 'ru'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
                }`}
              >
                <FlagRu className="w-5 h-5 inline-block align-middle mr-1" /> Русский
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentLanguage === 'en'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
                }`}
              >
                <FlagUs className="w-5 h-5 inline-block align-middle mr-1" /> English
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Theme Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{t('menu.theme', currentLanguage)}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {['blue', 'green', 'purple', 'orange', 'red'].map((themeId) => (
                <button
                  key={themeId}
                  onClick={() => setTheme(themeId as any)}
                  className={`p-4 rounded-lg font-medium transition-all ${
                    theme === themeId
                      ? 'ring-2 ring-offset-2 ring-gray-900'
                      : 'hover:scale-105'
                  }`}
                  style={{
                    backgroundColor: {
                      blue: '#3b82f6',
                      green: '#10b981',
                      purple: '#8b5cf6',
                      orange: '#f97316',
                      red: '#ef4444',
                    }[themeId],
                    color: 'white',
                  }}
                >
                  {t(`theme.${themeId}`, currentLanguage)}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Data Section */}
        <Card>
          <CardHeader>
            <CardTitle>Data</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Button variant="secondary" onClick={handleExportData}>
                📥 Export Data
              </Button>
              <p className="text-sm text-gray-600">
                Export your projects and data to a file for backup purposes.
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
