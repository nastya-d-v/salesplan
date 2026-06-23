import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { persistUiLocale } from './syncPersistedLocale';
import type { ProjectMenuFilters } from './utils';
import type { Project, Category, Tag, Income, Expense, DashboardMetrics } from './types';

interface AppState {
  projects: Project[];
  projectMenuFilters: ProjectMenuFilters;
  categories: Category[];
  tags: Tag[];
  metrics: DashboardMetrics | null;
  currentLanguage: 'ru' | 'en';
  theme: 'light' | 'dark' | 'blue' | 'green' | 'purple' | 'orange' | 'red' | 'pink' | 'teal' | 'indigo';
  
  setProjects: (projects: Project[]) => void;
  setProjectMenuFilters: (filters: Partial<ProjectMenuFilters>) => void;
  clearProjectMenuFilters: () => void;
  addProject: (project: Project) => void;
  updateProject: (id: string, project: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  
  setCategories: (categories: Category[]) => void;
  addCategory: (category: Category) => void;
  deleteCategory: (id: string) => void;
  
  setTags: (tags: Tag[]) => void;
  addTag: (tag: Tag) => void;
  deleteTag: (id: string) => void;
  
  setMetrics: (metrics: DashboardMetrics) => void;
  setLanguage: (language: 'ru' | 'en') => void;
  setTheme: (theme: AppState['theme']) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      projects: [],
      projectMenuFilters: { customers: [], statuses: [] },
      categories: [],
      tags: [],
      metrics: null,
      currentLanguage: 'ru',
      theme: 'blue',

      setProjects: (projects) => set({ projects }),
      setProjectMenuFilters: (filters) =>
        set((state) => ({
          projectMenuFilters: {
            customers: filters.customers ?? state.projectMenuFilters.customers,
            statuses: filters.statuses ?? state.projectMenuFilters.statuses,
          },
        })),
      clearProjectMenuFilters: () =>
        set({ projectMenuFilters: { customers: [], statuses: [] } }),
  addProject: (project) => set((state) => ({ 
    projects: [project, ...state.projects] 
  })),
  updateProject: (id, updates) => set((state) => ({
    projects: state.projects.map((p) => p.id === id ? { ...p, ...updates } : p)
  })),
  deleteProject: (id) => set((state) => ({
    projects: state.projects.filter((p) => p.id !== id)
  })),
  
  setCategories: (categories) => set({ categories }),
  addCategory: (category) => set((state) => ({
    categories: [...state.categories, category]
  })),
  deleteCategory: (id) => set((state) => ({
    categories: state.categories.filter((c) => c.id !== id)
  })),
  
  setTags: (tags) => set({ tags }),
  addTag: (tag) => set((state) => ({
    tags: [...state.tags, tag]
  })),
  deleteTag: (id) => set((state) => ({
    tags: state.tags.filter((t) => t.id !== id)
  })),
  
      setMetrics: (metrics) => set({ metrics }),
      setLanguage: (language) => {
        set({ currentLanguage: language });
        persistUiLocale(language);
      },
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'sales-plan-storage',
      partialize: (state) => ({ theme: state.theme, currentLanguage: state.currentLanguage }),
    }
  )
);
