'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatCurrency, getStatusLabelForDisplay } from '@/lib/utils';
import { t } from '@/lib/i18n';

import { projectService } from '@/lib/services/projectService';
import { useStore } from '@/lib/store';
import { useTheme } from '@/components/ThemeProvider';
import type { Project } from '@/lib/types';

interface ContractCardProps {
  project: Project;
  onEdit?: (project: Project) => void;
  onStatusChange?: (project: Project) => void;
  theme?: string;
  language?: 'ru' | 'en';
}

export default function ContractCard({ project, onEdit, onStatusChange, theme: themeProp, language = 'ru' }: ContractCardProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const { updateProject, theme: themeFromStore, currentLanguage } = useStore();
  const lang = language ?? currentLanguage ?? 'ru';

  const { theme: themeFromContext, accentColor } = useTheme();
  const theme = themeProp ?? themeFromStore ?? themeFromContext;

  const themeToggleColors: Record<string, string> = {
    'blue': 'bg-blue-600',
    'green': 'bg-green-600',
    'purple': 'bg-purple-600',
    'orange': 'bg-orange-600',
    'red': 'bg-red-600',
    'pink': 'bg-pink-600',
    'teal': 'bg-teal-600',
    'indigo': 'bg-indigo-600',
  };

  const toggleColor = themeToggleColors[theme] || themeToggleColors['blue'];
  
  // Вероятность только отображается, не меняется на карточке
  const probability = project.probability;
  
  const profitAmount = project.amount - project.contractor_costs;
  const amountWithProbability = project.amount * probability / 100;
  
  const handleToggleActive = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    setIsUpdating(true);
    try {
      const updated = await projectService.updateProject(project.id, {
        is_active: !project.is_active,
      });
      updateProject(project.id, updated);
      onStatusChange?.(updated);
      console.log(`✅ Контракт "${project.contract_name}" теперь ${!project.is_active ? 'активен' : 'неактивен'}`);
    } catch (error) {
      console.error('❌ Ошибка при изменении статуса активности:', error);

    } finally {
      setIsUpdating(false);
    }
  };
  
  // Функция для определения цвета в зависимости от процента
  const getColorByPercent = (percent: number) => {
    // Красный: 0-25%, Оранжевый: 25-50%, Желтый: 50-75%, Зеленый: 75-100%
    if (percent <= 25) return '#ef4444'; // Красный
    if (percent <= 50) return '#f97316'; // Оранжевый
    if (percent <= 75) return '#eab308'; // Желтый
    return '#22c55e'; // Зеленый
  };
  
  // Создаем градиент: цветное заполнение до процента, потом серое до конца
  const getSliderBackground = (percent: number) => {
    const color = getColorByPercent(percent);
    return `linear-gradient(to right, ${color} 0%, ${color} ${percent}%, #ffffff ${percent}%, #ffffff 100%)`;
  };
  
  // Функция для безопасного получения статуса
  const getCardColors = (themeValue: string) => {
    const themeColors: Record<string, { border: string; bg: string; inactive: string; borderBottom: string }> = {
      'blue': { border: 'border-blue-300', bg: 'bg-blue-100', inactive: 'bg-gray-100', borderBottom: 'border-blue-200' },
      'green': { border: 'border-green-300', bg: 'bg-green-100', inactive: 'bg-gray-100', borderBottom: 'border-green-200' },
      'purple': { border: 'border-purple-300', bg: 'bg-purple-100', inactive: 'bg-gray-100', borderBottom: 'border-purple-200' },
      'orange': { border: 'border-orange-300', bg: 'bg-orange-100', inactive: 'bg-gray-100', borderBottom: 'border-orange-200' },
      'red': { border: 'border-red-300', bg: 'bg-red-100', inactive: 'bg-gray-100', borderBottom: 'border-red-200' },
      'pink': { border: 'border-pink-300', bg: 'bg-pink-100', inactive: 'bg-gray-100', borderBottom: 'border-pink-200' },
      'teal': { border: 'border-teal-300', bg: 'bg-teal-100', inactive: 'bg-gray-100', borderBottom: 'border-teal-200' },
      'indigo': { border: 'border-indigo-300', bg: 'bg-indigo-100', inactive: 'bg-gray-100', borderBottom: 'border-indigo-200' },
    };
    
    return themeColors[themeValue] || themeColors['blue'];
  };

  const cardColors = getCardColors(theme);

  const getStatusColor = (status: string) => {
    const statusColorMap: Record<string, { text: string; border: string; dot: string }> = {
      'lead': { text: 'text-blue-700', border: 'border-blue-400', dot: 'bg-blue-500' },
      'negotiations': { text: 'text-purple-700', border: 'border-purple-400', dot: 'bg-purple-500' },
      'Commercial Proposal': { text: 'text-amber-700', border: 'border-amber-400', dot: 'bg-amber-500' },
      'commercial': { text: 'text-amber-700', border: 'border-amber-400', dot: 'bg-amber-500' },
      'waiting': { text: 'text-orange-700', border: 'border-orange-400', dot: 'bg-orange-500' },
      'Signed': { text: 'text-emerald-700', border: 'border-emerald-400', dot: 'bg-emerald-500' },
      'signed': { text: 'text-emerald-700', border: 'border-emerald-400', dot: 'bg-emerald-500' },
      'Execution': { text: 'text-cyan-700', border: 'border-cyan-400', dot: 'bg-cyan-500' },
      'execution': { text: 'text-cyan-700', border: 'border-cyan-400', dot: 'bg-cyan-500' },
      'Completed': { text: 'text-red-700', border: 'border-red-400', dot: 'bg-red-500' },
      'completed': { text: 'text-red-700', border: 'border-red-400', dot: 'bg-red-500' },
    };
    return statusColorMap[status] || { text: 'text-gray-700', border: 'border-gray-400', dot: 'bg-gray-500' };
  };

  return (
    <div 
      onClick={() => project.is_active && onEdit?.(project)}
      className={`border rounded-3xl p-6 transition-all cursor-pointer ${
        project.is_active
          ? `${cardColors.border} ${cardColors.bg} hover:shadow-lg`
          : `border-gray-200 ${cardColors.inactive} opacity-50`
      }`}
    >
      {/* Top Section - Name/Customer on Left, Metrics on Right */}
      <div className={`flex justify-between items-start mb-6 pb-4 border-b ${cardColors.borderBottom}`}>
        <div className="flex-1">
          <h3 className="font-bold text-xl text-gray-900">{project.contract_name}</h3>
          <p className="text-sm text-gray-600 mt-1">{project.customer_name}</p>
          {/* Status Badge - белый фон для видимости на любой теме */}
          <div className="mt-3">
            <span className={`inline-block text-xs px-3 py-1.5 rounded-full font-medium bg-white border-2 shadow-sm ${getStatusColor(project.status).border} ${getStatusColor(project.status).text}`}>
              {getStatusLabelForDisplay(project.status, lang)}

            </span>
          </div>
        </div>

        {/* Right Side - Amount, Costs, Profit, Edit Button */}
        <div className="flex gap-12 items-start ml-4">
          <div className="text-center">
            <div className="flex items-center gap-1.5 mb-2 justify-center">
              <span className="text-lg">●</span>
              <p className="text-xs text-gray-600">{t('project.amountShort', lang)}</p>
            </div>
            <p className="font-bold text-gray-900 text-base">{formatCurrency(project.amount, lang === 'en' ? 'USD' : 'RUB')}</p>

          </div>
          
          <div className="text-center">
            <div className="flex items-center gap-1.5 mb-2 justify-center">
              <span className="text-lg text-red-600">●</span>
              <p className="text-xs text-gray-600">{t('project.costsShort', lang)}</p>
            </div>
            <p className="font-bold text-red-600 text-base">{formatCurrency(project.contractor_costs, lang === 'en' ? 'USD' : 'RUB')}</p>

          </div>
          
          <div className="text-center">
            <div className="flex items-center gap-1.5 mb-2 justify-center">
              <span className="text-lg text-green-600">●</span>
              <p className="text-xs text-gray-600">{t('project.profitShort', lang)}</p>
            </div>
            <p className="font-bold text-green-600 text-base">{formatCurrency(profitAmount, lang === 'en' ? 'USD' : 'RUB')}</p>

          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit?.(project);
            }}
            disabled={!project.is_active}
            className="p-1 rounded-full transition-opacity inline-flex items-center justify-center hover:opacity-90 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            <div 
              className="w-10 h-10 rounded-full flex items-center justify-center text-white transition-all"
              style={{ backgroundColor: project.is_active ? accentColor : '#d1d5db' }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </div>
          </button>
        </div>
      </div>

      {/* Probability Section */}
      <div className={`mb-4 py-4 border-b ${cardColors.borderBottom}`}>
        <div className="flex justify-between items-center mb-3">
          <span className="text-xs text-gray-600">{t('project.probabilityPercent', lang)}</span>

          <span className="text-sm font-bold" style={{ color: getColorByPercent(probability) }}>{probability}%</span>
        </div>
        <input 
          type="range"
          min="0"
          max="100"
          value={probability}
          disabled
          className="w-full h-3 rounded-full appearance-none cursor-default disabled:opacity-100"
          style={{
            background: getSliderBackground(probability),
            WebkitAppearance: 'none',
            outline: 'none'
          }}
        />
      </div>

      {/* Expected Amount Row - Text Left, Price Right */}
      <div className="flex justify-between items-center gap-4 mb-3 py-2">
        <p className="text-xs text-gray-600">{t('project.withProbability', lang)}</p>
        <p className="font-bold text-lg" style={{ color: accentColor }}>{formatCurrency(amountWithProbability, lang === 'en' ? 'USD' : 'RUB')}</p>

      </div>

      {/* Notes Row - Only show if notes exist */}
      {project.notes && (
        <div className="mb-3 py-2 px-3 bg-gray-100 rounded-lg border-l-2 border-blue-400">
          <p className="text-xs text-gray-600 font-semibold mb-1">{t('project.note', lang)}</p>

          <p className="text-sm text-gray-700">{project.notes}</p>
        </div>
      )}

      {/* Active Toggle Row */}
      <div className="flex justify-between items-center gap-4 py-2">
        <p className="text-xs text-gray-600">{t('project.activeLabel', lang)}</p>

        <button
          onClick={(e) => {
            e.stopPropagation();
            handleToggleActive(e);
          }}
          disabled={isUpdating}
          className="relative inline-flex items-center cursor-pointer"
        >
          <div className={`w-12 h-7 rounded-full transition-all ${project.is_active ? toggleColor : 'bg-gray-300'} ${isUpdating ? 'opacity-50' : ''}`}></div>
          <div className={`absolute w-5 h-5 bg-white rounded-full shadow transition-all transform ${project.is_active ? 'translate-x-6' : 'translate-x-1'}`}></div>
        </button>
      </div>
    </div>
  );
}
