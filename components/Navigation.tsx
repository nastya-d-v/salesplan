'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/components/ThemeProvider';
import { useStore } from '@/lib/store';
import { t } from '@/lib/i18n';
import { Button } from './ui/Button';
import BurgerMenu from './BurgerMenu';

export default function Navigation() {
  const router = useRouter();
  const { accentColor } = useTheme();
  const { currentLanguage } = useStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleLanguage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const lang = useStore.getState().currentLanguage;
    useStore.getState().setLanguage(lang === 'ru' ? 'en' : 'ru');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/auth/login');
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center space-x-2">
            <span className="text-2xl">📈</span>
            <span className="font-bold text-xl" style={{ color: accentColor }}>Sales Plan</span>
          </Link>

          {/* Right side controls - z-50 so buttons stay above BurgerMenu overlay */}
          <div className="relative z-50 flex items-center space-x-3">
            {/* Burger Menu */}
            <BurgerMenu isOpen={isMenuOpen} onOpenChange={setIsMenuOpen} />

            {/* Language toggle & Logout - hidden when menu is open */}
            {!isMenuOpen && (
              <>
            <button
              type="button"
              onClick={toggleLanguage}
              title={currentLanguage === 'ru' ? t('msg.switchToEnglish', currentLanguage) : t('msg.switchToRussian', currentLanguage)}
              className="relative z-50 inline-flex items-center justify-center p-2 rounded-lg text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors cursor-pointer"
              aria-label={currentLanguage === 'ru' ? 'Switch to English' : 'Switch to Russian'}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            </button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              title={t('auth.logout', currentLanguage)}
              className="relative z-50 px-3 py-2"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5m0 0l-5-5"/>
              </svg>
            </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
