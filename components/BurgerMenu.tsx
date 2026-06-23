'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { t } from '@/lib/i18n';
import { Button } from './ui/Button';
import { exportToExcel, generatePDFHTML } from '@/lib/exportUtils';
import { getStatusLabelForDisplay, filterProjectsByMenu } from '@/lib/utils';
import { deleteOwnAccount } from '@/lib/authUtils';
import { FlagRu, FlagUs } from './FlagIcons';

interface BurgerMenuProps {
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export default function BurgerMenu({ isOpen: controlledOpen, onOpenChange }: BurgerMenuProps = {}) {
  const router = useRouter();
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = onOpenChange !== undefined;
  const isOpen = isControlled ? (controlledOpen ?? false) : internalOpen;
  const setIsOpen = (open: boolean) => {
    if (onOpenChange) onOpenChange(open);
    else setInternalOpen(open);
  };
  const [expandedCustomers, setExpandedCustomers] = useState(false);
  const [expandedStatuses, setExpandedStatuses] = useState(false);
  const [selectedCustomers, setSelectedCustomers] = useState<Set<string>>(new Set());
  const [selectedStatuses, setSelectedStatuses] = useState<Set<string>>(new Set());
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);
  const { theme, setTheme, projects, currentLanguage, setLanguage, projectMenuFilters, setProjectMenuFilters, clearProjectMenuFilters, setProjects } = useStore();

  useEffect(() => {
    if (isOpen) {
      setSelectedCustomers(new Set(projectMenuFilters.customers));
      setSelectedStatuses(new Set(projectMenuFilters.statuses));
    }
  }, [isOpen, projectMenuFilters.customers, projectMenuFilters.statuses]);

  const themeButtonColors: Record<string, { button: string; buttonHover: string }> = {
    'blue': { button: 'bg-blue-600', buttonHover: 'hover:bg-blue-700' },
    'green': { button: 'bg-green-600', buttonHover: 'hover:bg-green-700' },
    'purple': { button: 'bg-purple-600', buttonHover: 'hover:bg-purple-700' },
    'orange': { button: 'bg-orange-600', buttonHover: 'hover:bg-orange-700' },
    'red': { button: 'bg-red-600', buttonHover: 'hover:bg-red-700' },
    'pink': { button: 'bg-pink-600', buttonHover: 'hover:bg-pink-700' },
    'teal': { button: 'bg-teal-600', buttonHover: 'hover:bg-teal-700' },
    'indigo': { button: 'bg-indigo-600', buttonHover: 'hover:bg-indigo-700' },
  };
  const buttonColors = themeButtonColors[theme] || themeButtonColors['blue'];

  const themes = [
    { value: 'blue', bgColor: 'bg-blue-500' },
    { value: 'green', bgColor: 'bg-green-500' },
    { value: 'purple', bgColor: 'bg-purple-500' },
    { value: 'orange', bgColor: 'bg-orange-500' },
    { value: 'red', bgColor: 'bg-red-500' },
    { value: 'pink', bgColor: 'bg-pink-500' },
    { value: 'teal', bgColor: 'bg-teal-500' },
    { value: 'indigo', bgColor: 'bg-indigo-500' },
  ];

  const themeColorMap: Record<string, string> = {
    'blue': '#2563eb',
    'green': '#059669',
    'purple': '#7c3aed',
    'orange': '#ea580c',
    'red': '#dc2626',
    'pink': '#db2777',
    'teal': '#0d9488',
    'indigo': '#4f46e5',
  };

  const handleThemeChange = (newTheme: any) => {
    setTheme(newTheme);
    const color = themeColorMap[newTheme] || '#2563eb';
    document.documentElement.style.setProperty('--color-primary', color);
    document.documentElement.style.setProperty('--theme-accent', color);
    setIsOpen(false);
  };

  const uniqueCustomers = [...new Set(projects.map(p => p.customer_name))].sort();
  const uniqueStatuses = [...new Set(projects.map(p => p.status))].sort();

  const handleExportExcel = () => {
    const currentProjects = filterProjectsByMenu(useStore.getState().projects, useStore.getState().projectMenuFilters);
    if (currentProjects.length === 0) return;
    try {
      exportToExcel(currentProjects, `contracts_${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (error) {
      console.error('Error exporting to Excel:', error);
    }
  };

  const handleExportPdf = () => {
    const currentProjects = filterProjectsByMenu(useStore.getState().projects, useStore.getState().projectMenuFilters);
    if (currentProjects.length === 0) return;
    try {
      const html = generatePDFHTML(currentProjects);
      const printWindow = window.open('', '', 'height=400,width=800');
      if (printWindow) {
        printWindow.document.write(html);
        printWindow.document.close();
        setTimeout(() => printWindow.print(), 250);
      }
    } catch (error) {
      console.error('Error exporting to PDF:', error);
    }
  };

  const handleCustomerToggle = (customer: string) => {
    const newSet = new Set(selectedCustomers);
    if (newSet.has(customer)) newSet.delete(customer);
    else newSet.add(customer);
    setSelectedCustomers(newSet);
  };

  const handleStatusToggle = (status: string) => {
    const newSet = new Set(selectedStatuses);
    if (newSet.has(status)) newSet.delete(status);
    else newSet.add(status);
    setSelectedStatuses(newSet);
  };

  const handleApplyFilter = () => {
    setProjectMenuFilters({
      customers: [...selectedCustomers],
      statuses: [...selectedStatuses],
    });
    setIsOpen(false);
  };

  const handleClearFilter = () => {
    setSelectedCustomers(new Set());
    setSelectedStatuses(new Set());
    clearProjectMenuFilters();
  };

  const handleDeleteAccount = async () => {
    setDeleteError('');
    setDeletingAccount(true);
    const result = await deleteOwnAccount();
    setDeletingAccount(false);

    if (result.ok) {
      setProjects([]);
      clearProjectMenuFilters();
      setShowDeleteConfirm(false);
      setIsOpen(false);
      router.push('/auth/login');
      return;
    }

    setDeleteError(
      result.error === 'rpc_not_found'
        ? t('auth.accountAuthNotRemoved', currentLanguage)
        : t('auth.accountDeletionFailed', currentLanguage),
    );
  };

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="px-3 py-2 hover:bg-gray-100"
        title="Меню"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="6" x2="21" y2="6"/>
          <line x1="3" y1="12" x2="21" y2="12"/>
          <line x1="3" y1="18" x2="21" y2="18"/>
        </svg>
      </Button>

      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div
        className={`fixed top-0 right-0 h-full w-80 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-out overflow-y-auto ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900">{t('menu.title', currentLanguage)}</h2>
            <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          <div className="mb-8">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">{t('menu.language', currentLanguage)}</h3>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => { setLanguage('ru'); setIsOpen(false); }}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 transition-all font-medium text-sm ${
                  currentLanguage === 'ru' ? 'border-gray-900 bg-gray-50 shadow-md' : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <FlagRu className="w-6 h-6 shrink-0" />
                Русский
              </button>
              <button
                type="button"
                onClick={() => { setLanguage('en'); setIsOpen(false); }}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 transition-all font-medium text-sm ${
                  currentLanguage === 'en' ? 'border-gray-900 bg-gray-50 shadow-md' : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <FlagUs className="w-6 h-6 shrink-0" />
                English
              </button>
            </div>
          </div>

          <div className="border-t border-gray-200 my-6"></div>

          <div className="mb-8">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">{t('menu.theme', currentLanguage)}</h3>
            <div className="grid grid-cols-2 gap-3">
              {themes.map((th) => (
                <button
                  key={th.value}
                  onClick={() => handleThemeChange(th.value)}
                  className={`p-3 rounded-xl border-2 transition-all duration-200 font-medium text-sm flex flex-col items-center gap-2 ${
                    theme === th.value ? 'border-gray-900 bg-gray-50 shadow-md' : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <span className={`w-3 h-3 rounded-full shrink-0 ${th.bgColor}`} />
                  {t(`theme.${th.value}`, currentLanguage)}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-gray-200 my-6"></div>

          <div className="mb-8">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">{t('menu.filters', currentLanguage)}</h3>
            <div className="mb-4">
              <button
                onClick={() => setExpandedCustomers(!expandedCustomers)}
                className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <span className="text-sm font-semibold text-gray-700">{t('menu.byCustomers', currentLanguage)}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`transform transition-transform ${expandedCustomers ? 'rotate-180' : ''}`}>
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>
              {expandedCustomers && (
                <div className="mt-2 space-y-2 max-h-48 overflow-y-auto bg-white border border-gray-200 rounded-lg p-3">
                  {uniqueCustomers.length === 0 ? (
                    <p className="text-sm text-gray-500">{t('menu.noCustomers', currentLanguage)}</p>
                  ) : (
                    uniqueCustomers.map((customer) => (
                      <label key={customer} className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-gray-100 transition-colors">
                        <input type="checkbox" checked={selectedCustomers.has(customer)} onChange={() => handleCustomerToggle(customer)} className="w-4 h-4 rounded border-gray-300 cursor-pointer accent-blue-600" />
                        <span className="text-sm text-gray-700 flex-1">{customer}</span>
                      </label>
                    ))
                  )}
                </div>
              )}
            </div>
            <div className="mb-4">
              <button
                onClick={() => setExpandedStatuses(!expandedStatuses)}
                className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <span className="text-sm font-semibold text-gray-700">{t('menu.byStatuses', currentLanguage)}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`transform transition-transform ${expandedStatuses ? 'rotate-180' : ''}`}>
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>
              {expandedStatuses && (
                <div className="mt-2 space-y-2 max-h-48 overflow-y-auto bg-white border border-gray-200 rounded-lg p-3">
                  {uniqueStatuses.length === 0 ? (
                    <p className="text-sm text-gray-500">{t('menu.noStatuses', currentLanguage)}</p>
                  ) : (
                    uniqueStatuses.map((status) => (
                      <label key={status} className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-gray-100 transition-colors">
                        <input type="checkbox" checked={selectedStatuses.has(status)} onChange={() => handleStatusToggle(status)} className="w-4 h-4 rounded border-gray-300 cursor-pointer accent-blue-600" />
                        <span className="text-sm text-gray-700 flex-1">{getStatusLabelForDisplay(status, currentLanguage)}</span>
                      </label>
                    ))
                  )}
                </div>
              )}
            </div>
            <div className="flex gap-2 mt-6">
              <button onClick={handleApplyFilter} className={`flex-1 px-3 py-2 ${buttonColors.button} text-white rounded-lg ${buttonColors.buttonHover} transition-colors text-sm font-semibold`}>
                {t('menu.apply', currentLanguage)}
              </button>
              <button onClick={handleClearFilter} className="flex-1 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm font-semibold">
                {t('menu.clear', currentLanguage)}
              </button>
            </div>
          </div>

          <div className="border-t border-gray-200 my-6"></div>

          <div className="mb-8">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">{t('menu.account', currentLanguage)}</h3>
            <button
              type="button"
              onClick={() => { setDeleteError(''); setShowDeleteConfirm(true); }}
              disabled={deletingAccount}
              className="w-full flex items-center gap-3 p-3 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 transition-colors text-sm font-semibold disabled:opacity-50"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <line x1="17" y1="11" x2="22" y2="11" />
              </svg>
              {deletingAccount ? t('auth.deletingAccount', currentLanguage) : t('menu.deleteAccount', currentLanguage)}
            </button>
          </div>

          <div className="border-t border-gray-200 my-6"></div>

          <div>
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">{t('menu.export', currentLanguage)}</h3>
            <div className="space-y-3">
              <button onClick={handleExportExcel} className="w-full px-4 py-3 bg-gradient-to-r from-green-50 to-green-100 text-green-700 border border-green-300 rounded-xl hover:shadow-lg transition-all duration-200 text-sm font-semibold flex items-center justify-center gap-2">
                <span>📊</span>
                {t('menu.exportExcel', currentLanguage)}
              </button>
              <button onClick={handleExportPdf} className="w-full px-4 py-3 bg-gradient-to-r from-red-50 to-red-100 text-red-700 border border-red-300 rounded-xl hover:shadow-lg transition-all duration-200 text-sm font-semibold flex items-center justify-center gap-2">
                <span>📄</span>
                {t('menu.exportPdf', currentLanguage)}
              </button>
            </div>
          </div>
        </div>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-2">{t('menu.deleteAccountConfirm', currentLanguage)}</h3>
            <p className="text-sm text-gray-600 mb-4">{t('menu.deleteAccountMessage', currentLanguage)}</p>
            {deleteError && (
              <p className="text-sm text-red-600 bg-red-50 p-3 rounded-xl mb-4">{deleteError}</p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deletingAccount}
                className="flex-1 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm font-semibold disabled:opacity-50"
              >
                {t('form.cancel', currentLanguage)}
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={deletingAccount}
                className="flex-1 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-semibold disabled:opacity-50"
              >
                {deletingAccount ? t('auth.deletingAccount', currentLanguage) : t('menu.deleteAccount', currentLanguage)}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
