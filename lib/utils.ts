import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Project, DashboardMetrics, ProjectStatus } from './types'

/** Цвет акцента для каждой темы (hex) — используется вместо var(--theme-accent) */
export const themeColorsHex: Record<string, string> = {
  'blue': '#2563eb',
  'green': '#059669',
  'purple': '#7c3aed',
  'orange': '#ea580c',
  'red': '#dc2626',
  'pink': '#db2777',
  'teal': '#0d9488',
  'indigo': '#4f46e5',
  'light': '#2563eb',
  'dark': '#2563eb',
};

export function getThemeAccentColor(theme: string): string {
  return themeColorsHex[theme] || themeColorsHex['blue'];
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number, currency: string = 'RUB'): string {
  const locale = currency === 'USD' ? 'en-US' : 'ru-RU';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatDate(date: Date | string): string {
  const d = new Date(date)
  return d.toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

export function getActiveProjects(projects: Project[]): Project[] {
  return projects.filter((p) => p.is_active)
}

export function calculateProjectMetrics(projects: Project[]): DashboardMetrics {
  const activeProjects = getActiveProjects(projects)
  const projectsByStatus: Record<ProjectStatus, number> = {
    'lead': 0,
    'negotiations': 0,
    'Commercial Proposal': 0,
    'waiting': 0,
    'Signed': 0,
    'Execution': 0,
    'Completed': 0,
  } as Record<ProjectStatus, number>

  const statusMapping: Record<string, ProjectStatus> = {
    'lead': 'lead',
    'negotiations': 'negotiations',
    'Commercial Proposal': 'Commercial Proposal',
    'Commercial proposal': 'Commercial Proposal',
    'commercial proposal': 'Commercial Proposal',
    'commercial': 'Commercial Proposal',
    'waiting': 'waiting',
    'Waiting': 'waiting',
    'waiting for signing': 'waiting',
    'Signed': 'Signed',
    'signed': 'Signed',
    'Execution': 'Execution',
    'execution': 'Execution',
    'Completed': 'Completed',
    'completed': 'Completed',
  }

  let totalRevenue = 0
  let totalExpenses = 0
  let totalProbability = 0

  projects.forEach(project => {
    // Преобразуем статус из БД в TypeScript тип (нормализуем пробелы и регистр)
    const rawStatus = (project.status || '').trim();
    const mappedStatus = statusMapping[rawStatus] || statusMapping[rawStatus.toLowerCase()] || (rawStatus as ProjectStatus)
    if (mappedStatus in projectsByStatus) {
      projectsByStatus[mappedStatus]++
    } else {
      console.warn('Unknown status:', project.status, 'mapped to:', mappedStatus)
      // Инициализируем неизвестный статус
      projectsByStatus[mappedStatus as ProjectStatus] = 1
    }
  })

  activeProjects.forEach((project) => {
    totalRevenue += project.amount
    totalExpenses += project.contractor_costs
    totalProbability += project.probability
  })

  const totalProfit = totalRevenue - totalExpenses
  const avgProbability = activeProjects.length > 0 ? totalProbability / activeProjects.length : 0

  return {
    totalProjects: projects.length,
    activeProjects: activeProjects.length,
    totalRevenue,
    totalExpenses,
    totalProfit,
    avgProbability,
    projectsByStatus,
  }
}

export function getStatusColor(status: ProjectStatus): string {
  const colors: Record<ProjectStatus, string> = {
    lead: 'bg-blue-100 text-blue-800',
    negotiations: 'bg-purple-100 text-purple-800',
    'Commercial Proposal': 'bg-amber-100 text-amber-800',
    'waiting': 'bg-orange-100 text-orange-800',
    'Signed': 'bg-green-100 text-green-800',
    'Execution': 'bg-cyan-100 text-cyan-800',
    'Completed': 'bg-red-100 text-red-800',
  }
  return colors[status] || 'bg-gray-100 text-gray-800'
}

const statusLabelsRu: Record<string, string> = {
  lead: 'Лид',
  negotiations: 'Переговоры',
  'commercial proposal': 'КП',
  'Commercial Proposal': 'КП',
  commercial: 'КП',
  waiting: 'Ожидание',
  signed: 'Заключен',
  Signed: 'Заключен',
  execution: 'Исполнен',
  Execution: 'Исполнен',
  completed: 'Завершен',
  Completed: 'Завершен',
};

/** Нормализует статус для сравнения при фильтрации */
export function normalizeStatusForFilter(status: string): string {
  const s = String(status ?? '').trim().toLowerCase().replace(/[\u200B-\u200D\uFEFF]/g, '');
  if (s.includes('waiting')) return 'waiting';
  const map: Record<string, string> = {
    lead: 'lead',
    negotiations: 'negotiations',
    'commercial proposal': 'Commercial Proposal',
    commercial: 'Commercial Proposal',
    signed: 'Signed',
    execution: 'Execution',
    completed: 'Completed',
  };
  return map[s] || s;
}

export type ProjectMenuFilters = {
  customers: string[];
  statuses: string[];
};

/** Фильтры бокового меню — не перезаписывают store.projects, только сужают отображение */
export function filterProjectsByMenu(
  projects: Project[],
  filters: ProjectMenuFilters,
): Project[] {
  let result = projects;
  if (filters.customers.length > 0) {
    const customers = new Set(filters.customers);
    result = result.filter((p) => customers.has(p.customer_name));
  }
  if (filters.statuses.length > 0) {
    const statuses = new Set(filters.statuses.map((s) => normalizeStatusForFilter(s)));
    result = result.filter((p) => statuses.has(normalizeStatusForFilter(p.status)));
  }
  return result;
}

const statusLabelsEn: Record<string, string> = {
  lead: 'Lead',
  negotiations: 'Negotiations',
  'commercial proposal': 'CP',
  'Commercial Proposal': 'CP',
  commercial: 'CP',
  waiting: 'Waiting',
  signed: 'Signed',
  Signed: 'Signed',
  execution: 'Execution',
  Execution: 'Execution',
  completed: 'Completed',
  Completed: 'Completed',
};

/** Единая функция для отображения статуса (поддерживает ru/en) */
export function getStatusLabelForDisplay(status: string, language: 'ru' | 'en' = 'ru'): string {
  const s = String(status ?? '');
  const key = s.trim().toLowerCase().replace(/[\u200B-\u200D\uFEFF]/g, '');
  const labels = language === 'en' ? statusLabelsEn : statusLabelsRu;
  if (key === 'waiting' || key.includes('waiting')) return language === 'en' ? 'Waiting' : 'Ожидание';
  const result = labels[s] || labels[key] || status;
  return result === 'waiting' || result.toLowerCase() === 'waiting' ? (language === 'en' ? 'Waiting' : 'Ожидание') : result;
}

export function getStatusLabel(status: ProjectStatus, language: 'ru' | 'en' = 'ru'): string {
  const labels: Record<'ru' | 'en', Record<ProjectStatus, string>> = {
    ru: {
      lead: 'Лид/Инициализация',
      negotiations: 'Переговоры',
      'Commercial Proposal': 'Коммерческое предложение',
      'waiting': 'Ожидание',
      'Signed': 'Заключен',
      'Execution': 'Исполнен',
      'Completed': 'Завершен',
    },
    en: {
      lead: 'Lead',
      negotiations: 'Negotiations',
      'Commercial Proposal': 'Commercial Proposal',
      'waiting': 'Waiting',
      'Signed': 'Signed',
      'Execution': 'Execution',
      'Completed': 'Completed',
    },
  }
  return labels[language][status] || status
}
