'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navigation from '@/components/Navigation';
import ContractCard from '@/components/ContractCard';
import { supabase, getCurrentUser } from '@/lib/supabase';
import { projectService } from '@/lib/services/projectService';
import { useStore } from '@/lib/store';
import { calculateProjectMetrics, formatCurrency, getThemeAccentColor, getStatusLabelForDisplay, normalizeStatusForFilter, filterProjectsByMenu, getActiveProjects } from '@/lib/utils';
import { getUserDisplayName } from '@/lib/authUtils';
import { t } from '@/lib/i18n';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog';
import type { Project, ProjectStatus } from '@/lib/types';

export default function DashboardPage() {
  const router = useRouter();
  const { projects, setProjects, metrics, setMetrics, currentLanguage, addProject, updateProject, deleteProject, theme, projectMenuFilters, setProjectMenuFilters, clearProjectMenuFilters } = useStore();
  const accentColor = getThemeAccentColor(theme);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [showDialog, setShowDialog] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const loadDataRef = useRef<(() => Promise<void>) | null>(null);

  const menuFilteredProjects = useMemo(
    () => filterProjectsByMenu(projects, projectMenuFilters),
    [projects, projectMenuFilters],
  );

  const filteredProjects = useMemo(
    () =>
      statusFilter
        ? menuFilteredProjects.filter((p) => normalizeStatusForFilter(p.status) === statusFilter)
        : menuFilteredProjects,
    [menuFilteredProjects, statusFilter],
  );

  const pickStatusFilter = (status: string | null) => {
    if (status !== null) {
      setProjectMenuFilters({ statuses: [] });
    }
    setStatusFilter(status);
  };

  const clearAllFilters = () => {
    setStatusFilter(null);
    clearProjectMenuFilters();
  };

  const hasMenuFilter =
    projectMenuFilters.customers.length > 0 || projectMenuFilters.statuses.length > 0;

  const hasActiveFilter = hasMenuFilter || statusFilter !== null;

  const activeFilterLabels = useMemo(() => {
    const parts: string[] = [];
    projectMenuFilters.customers.forEach((customer) => parts.push(customer));
    projectMenuFilters.statuses.forEach((status) =>
      parts.push(getStatusLabelForDisplay(status, currentLanguage)),
    );
    if (statusFilter) {
      parts.push(getStatusLabelForDisplay(statusFilter, currentLanguage));
    }
    return parts;
  }, [projectMenuFilters, statusFilter, currentLanguage]);

  const statusBreakdownMetrics = useMemo(() => {
    if (!metrics) return null;
    if (!hasMenuFilter) return metrics;
    return calculateProjectMetrics(menuFilteredProjects);
  }, [metrics, menuFilteredProjects, hasMenuFilter]);

  const displayMetrics = useMemo(() => {
    if (!metrics) return null;
    if (!statusFilter && !hasMenuFilter) return metrics;
    return calculateProjectMetrics(filteredProjects);
  }, [metrics, statusFilter, filteredProjects, hasMenuFilter]);

  const financialProjects = useMemo(
    () => getActiveProjects(filteredProjects),
    [filteredProjects],
  );

  const themeColors: Record<string, { button: string; buttonHover: string; dialogBg: string; dialogHeader: string }> = {
    'blue': { button: 'bg-blue-600', buttonHover: 'hover:bg-blue-700', dialogBg: 'bg-blue-100', dialogHeader: 'from-blue-200 to-blue-100' },
    'green': { button: 'bg-green-600', buttonHover: 'hover:bg-green-700', dialogBg: 'bg-green-100', dialogHeader: 'from-green-200 to-green-100' },
    'purple': { button: 'bg-purple-600', buttonHover: 'hover:bg-purple-700', dialogBg: 'bg-purple-100', dialogHeader: 'from-purple-200 to-purple-100' },
    'orange': { button: 'bg-orange-600', buttonHover: 'hover:bg-orange-700', dialogBg: 'bg-orange-100', dialogHeader: 'from-orange-200 to-orange-100' },
    'red': { button: 'bg-red-600', buttonHover: 'hover:bg-red-700', dialogBg: 'bg-red-100', dialogHeader: 'from-red-200 to-red-100' },
    'pink': { button: 'bg-pink-600', buttonHover: 'hover:bg-pink-700', dialogBg: 'bg-pink-100', dialogHeader: 'from-pink-200 to-pink-100' },
    'teal': { button: 'bg-teal-600', buttonHover: 'hover:bg-teal-700', dialogBg: 'bg-teal-100', dialogHeader: 'from-teal-200 to-teal-100' },
    'indigo': { button: 'bg-indigo-600', buttonHover: 'hover:bg-indigo-700', dialogBg: 'bg-indigo-100', dialogHeader: 'from-indigo-200 to-indigo-100' },
  };
  const colors = themeColors[theme] || themeColors['blue'];
  const [formData, setFormData] = useState({
    contract_name: '',
    customer_name: '',
    amount: '',
    probability: '100',
    contractor_costs: '',
    status: 'lead' as ProjectStatus,
    notes: '',
  });

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let userId: string | null = null;

    const loadData = async () => {
      if (!userId) return;
      setLoading(true);
      try {
        const userProjects = await projectService.getProjects(userId);
        const sortedProjects = [...userProjects].sort((a, b) => {
          const dateA = new Date(a.created_at || 0).getTime();
          const dateB = new Date(b.created_at || 0).getTime();
          return dateB - dateA;
        });
        setProjects(sortedProjects);
        setMetrics(calculateProjectMetrics(userProjects));
      } catch (error) {
        console.error('Ошибка при загрузке данных:', error);
        setError(error instanceof Error ? error.message : String(error));
      } finally {
        setLoading(false);
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') loadData();
    };

    (async () => {
      const currentUser = await getCurrentUser();
      if (!currentUser) {
        router.push('/auth/login');
        return;
      }
      userId = currentUser.id;
      loadDataRef.current = loadData;
      setUser(currentUser);
      setLoading(true);
      await loadData();

      channel = supabase
        .channel('dashboard-projects')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'projects',
          filter: `user_id=eq.${currentUser.id}`,
        }, () => loadData())
        .subscribe();

      document.addEventListener('visibilitychange', onVisibilityChange);
    })();

    return () => {
      loadDataRef.current = null;
      channel?.unsubscribe();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [router, setProjects, setMetrics]);

  const handleOpenDialog = (project?: Project) => {
    if (project) {
      setEditingProject(project);
      setFormData({
        contract_name: project.contract_name,
        customer_name: project.customer_name,
        amount: project.amount.toString(),
        probability: project.probability.toString(),
        contractor_costs: project.contractor_costs.toString(),
        status: project.status,
        notes: project.notes || '',
      });
    } else {
      setEditingProject(null);
      setFormData({
        contract_name: '',
        customer_name: '',
        amount: '',
        probability: '100',
        contractor_costs: '',
        status: 'lead',
        notes: '',
      });
    }
    setShowDialog(true);
  };

  const handleCloseDialog = () => {
    setShowDialog(false);
    setEditingProject(null);
    setFormError(null);
    setIsSaving(false);
  };

  const handleSaveProject = async () => {
    if (!user || !formData.contract_name || !formData.customer_name || !formData.amount) {
      setFormError('Заполните все обязательные поля');
      return;
    }
    setFormError(null);
    setIsSaving(true);


    try {
      const projectData = {
        contract_name: formData.contract_name,
        customer_name: formData.customer_name,
        amount: parseFloat(formData.amount),
        probability: parseFloat(formData.probability),
        contractor_costs: formData.contractor_costs ? parseFloat(formData.contractor_costs) : 0,
        status: formData.status,
        notes: formData.notes,
        is_active: true,
      };

      console.log('📊 projectData:', projectData);

      if (editingProject) {
        console.log('✏️  Редактирование проекта с ID:', editingProject.id);
        const updated = await projectService.updateProject(editingProject.id, {
          ...projectData,
          user_id: user.id,
        });
        console.log('✅ Проект обновлен:', updated);
        updateProject(editingProject.id, updated);
        const updatedProjects = projects.map(p => p.id === editingProject.id ? updated : p);
        setProjects(updatedProjects);
        const dashboardMetrics = calculateProjectMetrics(updatedProjects);
        setMetrics(dashboardMetrics);

      } else {
        console.log('➕ Создание нового проекта');
        const newProject = await projectService.createProject({
          ...projectData,
          user_id: user.id,
        });
        console.log('✅ Новый проект создан:', newProject);
        
        addProject(newProject);
        const updatedProjects = [newProject, ...projects];
        setProjects(updatedProjects);
        const dashboardMetrics = calculateProjectMetrics(updatedProjects);
        setMetrics(dashboardMetrics);

      }

      handleCloseDialog();
    } catch (error) {
      console.error('Failed to save project:', error);
      const errorMessage = error instanceof Error ? error.message : (error && typeof error === 'object' && 'message' in error ? String((error as { message: unknown }).message) : 'Неизвестная ошибка');
      setFormError(errorMessage);
    } finally {
      setIsSaving(false);

    }
  };

  const handleDeleteProject = async (id: string) => {
    try {
      await projectService.deleteProject(id);
      deleteProject(id);
      const updatedProjects = projects.filter(p => p.id !== id);
      setProjects(updatedProjects);
      const dashboardMetrics = calculateProjectMetrics(updatedProjects);
      setMetrics(dashboardMetrics);
      handleCloseDialog();
    } catch (error) {
      console.error('Failed to delete project:', error);
      const errorMessage = error instanceof Error ? error.message : 'Неизвестная ошибка';
      setFormError(errorMessage);

    }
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

  if (error) {
    return (
      <div className="min-h-screen">
        <Navigation />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-red-800 mb-2">❌ Ошибка загрузки данных</h2>
            <p className="text-red-700 mb-4">{error}</p>
            <details className="text-sm text-red-600 cursor-pointer bg-red-100 p-3 rounded">
              <summary>Помощь по решению</summary>
              <ul className="mt-3 space-y-2 list-disc list-inside">
                <li>Проверьте, что таблицы созданы в Supabase (см. SETUP.md)</li>
                <li>Проверьте переменные окружения в .env.local</li>
                <li>Откройте консоль браузера (F12) для подробных ошибок</li>
                <li>Убедитесь, что вы авторизованы</li>
              </ul>
            </details>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex items-center justify-between gap-4">
          <p className="text-xl sm:text-2xl font-semibold" style={{ color: accentColor }}>
            {t('dashboard.welcome', currentLanguage)}, {getUserDisplayName(user)}
          </p>
          <button
            type="button"
            onClick={() => loadDataRef.current?.()}
            disabled={loading}
            title={t('form.refresh', currentLanguage)}
            className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50 transition-colors"
            aria-label={t('form.refresh', currentLanguage)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={loading ? 'animate-spin' : ''}>
              <path d="M23 4v6h-6M1 20v-6h6" />
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
            </svg>
          </button>
        </div>

        {/* Metrics Grid */}
        {displayMetrics && (
          <div key={theme} className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 lg:auto-rows-fr">
            {/* Left Column - 3 metrics */}
            <div className="space-y-4 flex flex-col">
              {/* Total Contracts with Status Breakdown */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-200 flex-1">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0">
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">{t('dashboard.total', currentLanguage)}</p>

                    <div className="text-7xl font-bold tabular-nums" style={{ color: accentColor }}>{displayMetrics.totalProjects}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => pickStatusFilter(null)}
                      className={`w-full px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer hover:opacity-90 justify-start bg-slate-100 text-slate-700 ${statusFilter === null ? 'ring-2 ring-offset-2 ring-slate-400' : ''}`}
                    >
                      <span className="w-2 h-2 rounded-full bg-slate-500 flex-shrink-0"></span>
                      {t('dashboard.all', currentLanguage)}: {statusBreakdownMetrics!.totalProjects}
                    </button>
                    {Object.entries(statusBreakdownMetrics!.projectsByStatus).map(([status, count]) => {
                      if (count === 0) return null;
                      
                      const statusColors: Record<string, { bg: string; text: string; dot: string; ring: string }> = {
                        'lead': { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500', ring: 'ring-blue-400' },
                        'negotiations': { bg: 'bg-purple-100', text: 'text-purple-700', dot: 'bg-purple-500', ring: 'ring-purple-400' },
                        'Commercial Proposal': { bg: 'bg-amber-100', text: 'text-amber-700', dot: 'bg-amber-500', ring: 'ring-amber-400' },
                        'commercial': { bg: 'bg-amber-100', text: 'text-amber-700', dot: 'bg-amber-500', ring: 'ring-amber-400' },
                        'waiting': { bg: 'bg-orange-100', text: 'text-orange-700', dot: 'bg-orange-500', ring: 'ring-orange-400' },
                        'Signed': { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500', ring: 'ring-emerald-400' },
                        'Execution': { bg: 'bg-cyan-100', text: 'text-cyan-700', dot: 'bg-cyan-500', ring: 'ring-cyan-400' },
                        'Completed': { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500', ring: 'ring-red-400' },
                        'completed': { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500', ring: 'ring-red-400' },
                      };
                      
                      const statusKey = String(status || '').trim().toLowerCase();
                      const isWaiting = statusKey.includes('waiting');
                      const colors = statusColors[status] || statusColors[statusKey] || (isWaiting
                        ? { bg: 'bg-orange-100', text: 'text-orange-700', dot: 'bg-orange-500', ring: 'ring-orange-400' }
                        : { bg: 'bg-gray-100', text: 'text-gray-700', dot: 'bg-gray-500', ring: 'ring-gray-400' });
                      const displayLabel = getStatusLabelForDisplay(status, currentLanguage);

                      
                      const isSelected = statusFilter === status;
                      return (
                        <button
                          key={status}
                          type="button"
                          onClick={() => pickStatusFilter(status)}
                          className={`w-full px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer hover:opacity-90 justify-start ${colors.bg} ${colors.text} ${isSelected ? `ring-2 ring-offset-2 ${colors.ring}` : ''}`}
                        >
                          <span className={`w-2 h-2 rounded-full ${colors.dot} flex-shrink-0`}></span>
                          {displayLabel}: {count}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-200 flex-1">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">{t('dashboard.totalAmount', currentLanguage)}</p>
                <div className="flex justify-between items-center">
                  <div className="text-4xl font-bold text-orange-600">
                    {formatCurrency(displayMetrics.totalRevenue, currentLanguage === 'en' ? 'USD' : 'RUB')}
                  </div>
                  <div className="w-14 h-14 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-orange-600 flex items-center justify-center text-white text-xl font-bold">
                      {currentLanguage === 'en' ? '$' : '₽'}

                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-200 flex-1">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">{t('dashboard.profit', currentLanguage)}</p>
                <div className="flex justify-between items-center">
                  <div className="text-4xl font-bold text-green-600">
                    {formatCurrency(displayMetrics.totalProfit, currentLanguage === 'en' ? 'USD' : 'RUB')}

                  </div>
                  <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
                        <polyline points="17 6 23 6 23 12"/>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Distribution by Customer and Top Customer */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-200">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-4">{t('dashboard.customerDistribution', currentLanguage)}</p>

                {financialProjects.length > 0 ? (
                  <div className="flex flex-col items-center py-4">
                    {/* Calculate customer distribution */}
                    {(() => {
                      const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];
                      const customerMap = new Map<string, number>();
                      let totalAmount = 0;

                      financialProjects.forEach(project => {
                        const current = customerMap.get(project.customer_name) || 0;
                        customerMap.set(project.customer_name, current + project.amount);
                        totalAmount += project.amount;
                      });

                      const customerData = Array.from(customerMap.entries())
                        .map(([name, amount]) => ({
                          name,
                          amount,
                          percentage: (amount / totalAmount) * 100,
                        }))
                        .sort((a, b) => b.amount - a.amount);

                      const radius = 30;
                      const circumference = 2 * Math.PI * radius;
                      
                      // Calculate segments with offsets
                      const segments = customerData.map((customer, index) => {
                        const dashLength = (customer.percentage / 100) * circumference;
                        return {
                          customer,
                          color: colors[index % colors.length],
                          dashLength,
                        };
                      });

                      let offset = 0;

                      return (
                        <>
                          {/* Donut Chart */}
                          <div className="w-32 h-32 mb-4">
                            <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                              {segments.map((segment, index) => {
                                const dashoffsetValue = -offset;
                                offset += segment.dashLength;

                                return (
                                  <circle
                                    key={segment.customer.name}
                                    cx="50"
                                    cy="50"
                                    r={radius}
                                    fill="none"
                                    stroke={segment.color}
                                    strokeWidth="12"
                                    strokeDasharray={`${segment.dashLength} ${circumference}`}
                                    strokeDashoffset={dashoffsetValue}
                                    strokeLinecap="round"
                                  />
                                );
                              })}
                            </svg>
                          </div>

                          {/* Legend */}
                          <div className="w-full flex flex-wrap justify-center gap-3 text-xs">
                            {customerData.map((customer, index) => (
                              <div key={customer.name} className="flex items-center gap-1">
                                <div
                                  className="w-2 h-2 rounded-full flex-shrink-0"
                                  style={{ backgroundColor: colors[index % colors.length] }}
                                ></div>
                                <span className="text-gray-700">
                                  {customer.name} <span className="text-gray-500">{customer.percentage.toFixed(0)}%</span>
                                </span>
                              </div>
                            ))}
                          </div>
                        </>
                      );
                    })()}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500">{t('dashboard.noDataToDisplay', currentLanguage)}</p>

                  </div>
                )}
              </div>

              {/* Top Customer Card */}
              {financialProjects.length > 0 && (() => {
                const topProject = financialProjects.reduce((prev, current) => 
                  prev.amount > current.amount ? prev : current
                );
                return (
                  <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-200">
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-4">{t('dashboard.keyCustomer', currentLanguage)}</p>

                    <div className="flex justify-between items-center">
                      <div className="space-y-2">
                        <div>
                          <p className="font-semibold text-lg" style={{ color: '#eab308' }}>{topProject.customer_name}</p>
                        </div>
                        <div>
                          <p className="font-bold text-2xl" style={{ color: '#eab308' }}>{formatCurrency(topProject.amount, currentLanguage === 'en' ? 'USD' : 'RUB')}</p>

                        </div>
                      </div>
                      <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0 shadow-sm">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: '#eab308' }}>
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                            <path d="M12 2l3 7h7l-5 4 2 7-7-5-7 5 2-7-5-4h7l3-7z"/>
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* Contracts Section */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">{t('dashboard.contracts', currentLanguage)}</h2>

            <button
              onClick={() => handleOpenDialog()}
              className={`w-12 h-12 rounded-full ${colors.button} ${colors.buttonHover} flex items-center justify-center text-white shadow-lg transition-colors`}
              title={t('project.add', currentLanguage)}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            </button>
          </div>

          {projects.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">{t('msg.noData', currentLanguage)}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {hasActiveFilter && (
                <p className="text-sm text-gray-600 mb-2">
                  {t('dashboard.filter', currentLanguage)}: {activeFilterLabels.join(', ')} —{' '}
                  <button type="button" onClick={clearAllFilters} className="text-blue-600 hover:underline font-medium">
                    {t('dashboard.showAllContracts', currentLanguage)}
                  </button>
                </p>
              )}
              {filteredProjects.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">{t('dashboard.noMatchingContracts', currentLanguage)}</p>
                  {hasActiveFilter && (
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="mt-3 text-blue-600 hover:underline font-medium text-sm"
                    >
                      {t('dashboard.showAllContracts', currentLanguage)}
                    </button>
                  )}
                </div>
              ) : (
                filteredProjects.map((project) => (
                <ContractCard 
                  key={`${project.id}-${theme}`}
                  project={project} 
                  theme={theme}
                  language={currentLanguage}

                  onEdit={handleOpenDialog}
                  onStatusChange={(updatedProject) => {
                    const updatedProjects = projects.map(p => p.id === updatedProject.id ? updatedProject : p);
                    setProjects(updatedProjects);
                    const dashboardMetrics = calculateProjectMetrics(updatedProjects);
                    setMetrics(dashboardMetrics);
                  }}
                />
              ))
              )}
            </div>
          )}
        </div>

        {/* Dialog */}
        <Dialog open={showDialog} onOpenChange={setShowDialog} theme={theme}>
          <DialogContent className={`${colors.dialogBg} border-0 p-0`}>
            <div className={`bg-gradient-to-b ${colors.dialogHeader} pt-6 pb-4 px-6`}>
              <DialogHeader className="mb-0" themeColor={theme}>
                <DialogTitle className="text-center text-lg font-bold text-gray-800">
                  {editingProject ? t('dashboard.editContract', currentLanguage) : t('dashboard.addContract', currentLanguage)}

                </DialogTitle>
              </DialogHeader>
            </div>
            <div className="space-y-4 p-6">
              {/* ЗАКАЗЧИК */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{t('form.customerLabel', currentLanguage)}</label>

                <div className="bg-white rounded-xl p-4">
                  <Input
                    value={formData.customer_name}
                    onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                    placeholder={t('form.enterCustomer', currentLanguage)}

                    className="border-0 bg-transparent text-gray-900 font-medium focus:outline-none"
                  />
                </div>
              </div>

              {/* ДЕТАЛИ КОНТРАКТА */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{t('form.contractDetails', currentLanguage)}</label>

                <div className="bg-white rounded-xl overflow-hidden">
                  <div className="p-4 border-b border-gray-200">
                    <Input
                      value={formData.contract_name}
                      onChange={(e) => setFormData({ ...formData, contract_name: e.target.value })}
                      placeholder={t('form.contractNamePlaceholder', currentLanguage)}

                      className="border-0 bg-transparent text-gray-900 font-medium focus:outline-none placeholder-gray-400"
                    />
                  </div>
                  <div className="p-4 border-b border-gray-200">
                    <Input
                      type="number"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      placeholder={t('form.amountPlaceholder', currentLanguage)}

                      className="border-0 bg-transparent text-gray-900 font-medium focus:outline-none placeholder-gray-400 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  </div>
                  <div className="p-4">
                    <Input
                      type="number"
                      value={formData.contractor_costs}
                      onChange={(e) => setFormData({ ...formData, contractor_costs: e.target.value })}
                      placeholder={t('form.costsPlaceholder', currentLanguage)}

                      className="border-0 bg-transparent text-gray-900 font-medium focus:outline-none placeholder-gray-400 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  </div>
                </div>
              </div>

              {/* ВЕРОЯТНОСТЬ */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{t('form.probabilityLabel', currentLanguage)}</label>

                <div className="bg-white rounded-xl p-4">
                  <div className="text-4xl font-bold mb-4" style={{ color: accentColor }}>{formData.probability}%</div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={formData.probability}
                    onChange={(e) => setFormData({ ...formData, probability: e.target.value })}
                    className="w-full h-2 bg-gray-300 rounded-full appearance-none cursor-pointer accent-blue-600"
                    style={{
                      background: `linear-gradient(to right, ${accentColor} 0%, ${accentColor} ${formData.probability}%, #e5e7eb ${formData.probability}%, #e5e7eb 100%)`
                    }}
                  />
                </div>
              </div>

              {/* СТАТУС */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{t('form.statusLabel', currentLanguage)}</label>

                <div className="bg-white rounded-xl p-4">
                  <div className="relative">
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as ProjectStatus })}
                      className="w-full px-4 py-2 border border-blue-300 rounded-lg appearance-none bg-white cursor-pointer text-sm font-medium focus:outline-none"
                      style={{ color: accentColor }}
                    >
                      <option value="lead">👤 {t('form.statusLead', currentLanguage)}</option>
                      <option value="negotiations">💬 {t('form.statusNegotiations', currentLanguage)}</option>
                      <option value="Commercial Proposal">📄 {t('form.statusProposal', currentLanguage)}</option>
                      <option value="waiting">⏱️ {t('form.statusWaiting', currentLanguage)}</option>
                      <option value="Signed">📜 {t('form.statusSigned', currentLanguage)}</option>
                      <option value="Execution">⚙️ {t('form.statusExecution', currentLanguage)}</option>
                      <option value="Completed">✓ {t('form.statusCompleted', currentLanguage)}</option>

                    </select>
                    <svg className="absolute right-3 top-2.5 w-5 h-5 pointer-events-none" fill="currentColor" viewBox="0 0 24 24" style={{ color: accentColor }}>
                      <path d="M7 10l5 5 5-5z" />
                    </svg>
                  </div>
                </div>
              </div>

              {formError && (
                <div className="text-sm text-red-600 bg-red-50 p-3 rounded-xl">
                  {formError}
                </div>
              )}

              {/* ПРИМЕЧАНИЯ */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{t('form.notesLabel', currentLanguage)}</label>

                <div className="bg-white rounded-xl p-4">
                  <Input
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder={t('form.notesPlaceholder', currentLanguage)}

                    className="border-0 bg-transparent text-gray-600 placeholder-gray-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>
            <div className={`${colors.dialogBg} px-6 py-4 flex gap-3 justify-between items-center border-t`} style={{borderColor: accentColor}}>
              <div>
                {editingProject && (
                  <Button 
                    onClick={() => handleDeleteProject(editingProject.id)} 
                    className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-2"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                      <line x1="10" y1="11" x2="10" y2="17"></line>
                      <line x1="14" y1="11" x2="14" y2="17"></line>
                    </svg>
                    {t('dashboard.deleteContract', currentLanguage)}

                  </Button>
                )}
              </div>
              <div className="flex gap-3">
                <Button type="button" variant="secondary" onClick={handleCloseDialog} disabled={isSaving} className="bg-white hover:bg-gray-100 text-gray-700">
                  {t('form.cancel', currentLanguage)}
                </Button>
                <Button type="button" onClick={handleSaveProject} loading={isSaving} disabled={isSaving} className={`${colors.button} ${colors.buttonHover} text-white`}>
                  {t('form.save', currentLanguage)}

                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}

