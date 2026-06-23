'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navigation from '@/components/Navigation';
import { supabase, getCurrentUser } from '@/lib/supabase';
import { projectService } from '@/lib/services/projectService';
import { useStore } from '@/lib/store';
import { formatCurrency, getStatusColor, filterProjectsByMenu } from '@/lib/utils';
import { useTheme } from '@/components/ThemeProvider';
import { t } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog';
import type { Project, ProjectStatus } from '@/lib/types';

export default function ProjectsPage() {
  const router = useRouter();
  const { projects, setProjects, currentLanguage, addProject, updateProject, deleteProject, theme, projectMenuFilters } = useStore();
  const { accentColor } = useTheme();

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
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [formData, setFormData] = useState({
    contract_name: '',
    customer_name: '',
    amount: '',
    probability: '100',
    contractor_costs: '',
    status: 'lead' as ProjectStatus,
    notes: '',
  });
  const [user, setUser] = useState<any>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const loadDataRef = useRef<(() => Promise<void>) | null>(null);

  const visibleProjects = useMemo(
    () => filterProjectsByMenu(projects, projectMenuFilters),
    [projects, projectMenuFilters],
  );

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
      } catch (error) {
        console.error('Failed to load projects:', error);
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
        .channel('projects-list')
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
  }, [router, setProjects]);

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

      if (editingProject) {
        const updated = await projectService.updateProject(editingProject.id, projectData);
        updateProject(editingProject.id, updated);
      } else {
        const newProject = await projectService.createProject({
          ...projectData,
          user_id: user.id,
        });
        addProject(newProject);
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
      handleCloseDialog();
    } catch (error) {
      console.error('Failed to delete project:', error);
      setFormError(error instanceof Error ? error.message : 'Ошибка при удалении контракта');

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

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {t('project.title', currentLanguage)}s
          </h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadDataRef.current?.()}
              disabled={loading}
              title={t('form.refresh', currentLanguage)}
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50 transition-colors"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={loading ? 'animate-spin' : ''}>
                <path d="M23 4v6h-6M1 20v-6h6" />
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
              </svg>
            </button>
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
        </div>

        <Card>
          <CardContent className="p-0">
            {visibleProjects.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">
                  {projects.length === 0
                    ? t('msg.noData', currentLanguage)
                    : t('dashboard.noMatchingContracts', currentLanguage)}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50">
                      <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">{t('project.name', currentLanguage)}</th>
                      <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">{t('project.customer', currentLanguage)}</th>
                      <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">{t('project.amount', currentLanguage)}</th>
                      <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">{t('project.status', currentLanguage)}</th>
                      <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">{t('project.probability', currentLanguage)}</th>
                      <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">{t('form.action', currentLanguage)}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleProjects.map((project) => (
                      <tr key={project.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">{project.contract_name}</td>
                        <td className="py-3 px-4">{project.customer_name}</td>
                        <td className="py-3 px-4 font-semibold">{formatCurrency(project.amount)}</td>
                        <td className="py-3 px-4">
                          <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(project.status)}`}>
                            {project.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">{project.probability}%</td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => router.push(`/projects/${project.id}`)}
                            >
                              👁️
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleOpenDialog(project)}
                            >
                              ✏️
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => handleDeleteProject(project.id)}
                            >
                              🗑️
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Dialog */}
        <Dialog open={showDialog} onOpenChange={setShowDialog} theme={theme}>
          <DialogContent className={`${colors.dialogBg} border-0 p-0`}>
            <div className={`bg-gradient-to-b ${colors.dialogHeader} pt-6 pb-4 px-6`}>
              <DialogHeader className="mb-0" themeColor={theme}>
                <DialogTitle className="text-center text-lg font-bold text-gray-800">
                  {editingProject ? t('project.editContract', currentLanguage) : t('project.addContract', currentLanguage)}

                </DialogTitle>
              </DialogHeader>
            </div>
            <div className="space-y-4 p-6">
              {formError && (
                <div className="text-sm text-red-600 bg-red-50 p-3 rounded-xl">
                  {formError}
                </div>
              )}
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

              {/* DELETE BUTTON */}
              {editingProject && (
                <button
                  onClick={() => handleDeleteProject(editingProject.id)}

                  className="w-full py-3 px-4 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors flex items-center justify-center gap-2 text-sm font-medium mt-2"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    <line x1="10" y1="11" x2="10" y2="17"></line>
                    <line x1="14" y1="11" x2="14" y2="17"></line>
                  </svg>
                  {t('project.deleteContract', currentLanguage)}

                </button>
              )}
            </div>
            <div className={`${colors.dialogBg} px-6 py-4 flex gap-3 justify-between border-t`} style={{borderColor: accentColor}}>
              <Button type="button" variant="secondary" onClick={handleCloseDialog} disabled={isSaving} className="bg-white hover:bg-gray-100 text-gray-700">
                {t('form.cancel', currentLanguage)}
              </Button>
              <Button type="button" onClick={handleSaveProject} loading={isSaving} disabled={isSaving} className={`${colors.button} ${colors.buttonHover} text-white`}>
                {t('form.save', currentLanguage)}

              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
