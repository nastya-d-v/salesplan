'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navigation from '@/components/Navigation';
import { supabase, getCurrentUser } from '@/lib/supabase';
import { projectService } from '@/lib/services/projectService';
import { useStore } from '@/lib/store';
import { t } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { Project } from '@/lib/types';

export default function AnalyticsPage() {
  const router = useRouter();
  const { projects, setProjects, currentLanguage } = useStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let userId: string | null = null;

    const loadData = async () => {
      if (!userId) return;
      try {
        const userProjects = await projectService.getProjects(userId);
        setProjects(userProjects);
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
      setLoading(true);
      await loadData();

      channel = supabase
        .channel('analytics-projects')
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
      channel?.unsubscribe();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [router, setProjects]);

  const getStatusData = () => {
    const statusCounts: Record<string, number> = {
      lead: 0,
      negotiations: 0,
      'Commercial Proposal': 0,
      'waiting': 0,
      'Signed': 0,
      'Execution': 0,
      'Completed': 0,
    };

    projects.forEach((p) => {
      if (p.status in statusCounts) {
        statusCounts[p.status]++;
      }
    });

    return [
      { name: 'Lead', value: statusCounts.lead, color: '#3b82f6' },
      { name: 'Negotiations', value: statusCounts.negotiations, color: '#8b5cf6' },
      { name: 'Commercial Proposal', value: statusCounts['Commercial Proposal'], color: '#f59e0b' },
      { name: 'Ожидание', value: statusCounts['waiting'], color: '#f97316' },
      { name: 'Signed', value: statusCounts['Signed'], color: '#10b981' },
      { name: 'Execution', value: statusCounts['Execution'], color: '#06b6d4' },
      { name: 'Completed', value: statusCounts['Completed'], color: '#10b981' },
    ].filter(item => item.value > 0);
  };

  const getRevenueData = () => {
    const topProjects = projects
      .filter((p) => p.is_active)
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
    return topProjects.map(p => ({
      name: p.contract_name.substring(0, 15),
      revenue: p.amount,
      expenses: p.contractor_costs,
    }));
  };

  const getProbabilityData = () => {
    const ranges = {
      '0-25%': 0,
      '25-50%': 0,
      '50-75%': 0,
      '75-100%': 0,
    };

    projects.forEach((p) => {
      if (p.probability <= 25) ranges['0-25%']++;
      else if (p.probability <= 50) ranges['25-50%']++;
      else if (p.probability <= 75) ranges['50-75%']++;
      else ranges['75-100%']++;
    });

    return [
      { name: '0-25%', count: ranges['0-25%'] },
      { name: '25-50%', count: ranges['25-50%'] },
      { name: '50-75%', count: ranges['50-75%'] },
      { name: '75-100%', count: ranges['75-100%'] },
    ];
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

  const statusData = getStatusData();
  const revenueData = getRevenueData();
  const probabilityData = getProbabilityData();

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          {t('nav.analytics', currentLanguage)}
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Projects by Status */}
          <Card>
            <CardHeader>
              <CardTitle>{t('dashboard.projectsByStatus', currentLanguage)}</CardTitle>
            </CardHeader>
            <CardContent>
              {statusData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-gray-500 py-8">No data</p>
              )}
            </CardContent>
          </Card>

          {/* Probability Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Probability Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              {probabilityData.some(d => d.count > 0) ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={probabilityData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-gray-500 py-8">No data</p>
              )}
            </CardContent>
          </Card>

          {/* Top Projects */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Top Projects by Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              {revenueData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="revenue" fill="#10b981" name="Revenue" />
                    <Bar dataKey="expenses" fill="#ef4444" name="Expenses" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-gray-500 py-8">No data</p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
