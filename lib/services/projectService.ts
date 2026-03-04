import { supabase } from '@/lib/supabase';
import type { Project, Expense, Income } from '@/lib/types';

/** Преобразует статус приложения в формат БД (CHECK: lead, negotiations, commercial, waiting, signed, execution, completed) */
function statusForDb(status: string | undefined): string | undefined {
  if (!status) return undefined;
  const s = status.trim();
  const map: Record<string, string> = {
    'lead': 'lead',
    'negotiations': 'negotiations',
    'Commercial Proposal': 'commercial',
    'commercial proposal': 'commercial',
    'commercial_proposal': 'commercial',
    'commercial': 'commercial',
    'waiting': 'waiting',
    'Signed': 'signed',
    'signed': 'signed',
    'Execution': 'execution',
    'execution': 'execution',
    'Completed': 'completed',
    'completed': 'completed',
  };
  return map[s] ?? map[s.toLowerCase()] ?? s.toLowerCase();
}

/** Преобразует статус из БД обратно в формат приложения (для отображения) */
function statusFromDb(status: string | undefined): string | undefined {
  if (!status) return undefined;
  const map: Record<string, string> = {
    'lead': 'lead',
    'negotiations': 'negotiations',
    'commercial': 'Commercial Proposal',
    'commercial_proposal': 'Commercial Proposal',
    'commercial proposal': 'Commercial Proposal',
    'contract': 'Commercial Proposal',
    'waiting': 'waiting',
    'waiting_for_signing': 'waiting',
    'signed': 'Signed',
    'execution': 'Execution',
    'completed': 'Completed',
  };
  return map[status] ?? map[status.toLowerCase()] ?? status;
}

export const projectService = {
  async getProjects(userId: string): Promise<Project[]> {
    try {
      console.log(`🔍 Запрашиваем проекты для пользователя: ${userId}`);
      
      // Проверим, что userId не пустой
      if (!userId) {
        throw new Error('userId пустой! Пользователь не авторизован.');
      }
      
      console.log(`📊 Выполняем запрос: SELECT * FROM projects WHERE user_id = '${userId}'`);
      
      const { data, error, status } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', userId);

      console.log(`📋 Статус ответа: ${status}`);
      
      if (error) {
        console.error('❌ Ошибка Supabase:');
        console.error('  Код:', error.code);
        console.error('  Сообщение:', error.message);
        console.error('  Детали:', error);
        
        // Проверим специфические ошибки
        if (error.code === 'PGRST116') {
          throw new Error('❌ Таблица projects не найдена! Нужно создать таблицы (см. SETUP.md)');
        }
        if (error.message?.includes('Forbidden')) {
          throw new Error('❌ Доступ запрещен! Проблема с RLS политиками. Проверьте TROUBLESHOOTING.md');
        }
        
        throw new Error(`Supabase Error: ${error.message} (код: ${error.code})`);
      }
      
      console.log(`✅ Получено проектов: ${data?.length || 0}`);
      
      // Нормализуем status из БД в формат приложения
      const normalized = (data || []).map((p) => {
        if (p.status != null) {
          return { ...p, status: statusFromDb(p.status) ?? p.status };
        }
        return p;
      });
      
      if (normalized.length > 0) {
        console.log('📄 Первый проект:', normalized[0]);
      } else {
        console.log('⚠️  Проектов не найдено (это может быть нормально, если пользователь их не создавал)');
      }
      
      return normalized;
    } catch (error) {
      console.error('❌ Ошибка при загрузке проектов:', error);
      throw error;
    }
  },

  async getProject(id: string): Promise<Project | null> {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      if (data?.status != null) {
        return { ...data, status: statusFromDb(data.status) as Project['status'] };
      }
      return data;
    } catch (error) {
      console.error('Ошибка при загрузке проекта:', error);
      throw error;
    }
  },

  async createProject(project: Omit<Project, 'id'>): Promise<Project> {
    try {
      const projectForDb = { ...project };
      if (projectForDb.status != null) {
        projectForDb.status = statusForDb(projectForDb.status) as Project['status'];
      }
      console.log('📝 Создаем новый проект:', projectForDb);
      
      const { data, error } = await supabase
        .from('projects')
        .insert([projectForDb])
        .select()
        .single();

      if (error) {
        console.error('❌ Ошибка создания проекта:', error);
        const msg = error?.message || (typeof error === 'object' && 'message' in error ? String((error as { message?: string }).message) : 'Ошибка Supabase');
        throw new Error(msg);
      }
      
      console.log('✅ Проект создан:', data);
      if (data?.status != null) {
        return { ...data, status: statusFromDb(data.status) as Project['status'] };
      }
      return data;
    } catch (error) {
      console.error('Ошибка при создании проекта:', error);
      throw error;
    }
  },

  async updateProject(id: string, updates: Partial<Project>): Promise<Project> {
    try {
      // Убираем undefined и оставляем только поля для обновления
      const cleanUpdates: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(updates)) {
        if (value !== undefined) cleanUpdates[key] = value;
      }
      if (cleanUpdates.status != null) {
        cleanUpdates.status = statusForDb(String(cleanUpdates.status));
      }
      console.log(`📝 Обновляем проект ${id} с данными:`, cleanUpdates);
      console.log(`   Status value: "${cleanUpdates.status}" (type: ${typeof cleanUpdates.status})`);
      
      const { data, error } = await supabase
        .from('projects')
        .update(cleanUpdates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('❌ Supabase error при обновлении:', error);
        const msg = error?.message || (typeof error === 'object' && 'message' in error ? String((error as { message?: string }).message) : 'Ошибка Supabase');
        throw new Error(msg);
      }
      
      console.log('✅ Проект успешно обновлен:', data);
      if (data?.status != null) {
        return { ...data, status: statusFromDb(data.status) as Project['status'] };
      }
      return data;
    } catch (error) {
      console.error('❌ Ошибка при обновлении проекта:', error);
      throw error;
    }
  },

  async deleteProject(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Ошибка при удалении проекта:', error);
      throw error;
    }
  },

  async getProjectExpenses(projectId: string): Promise<Expense[]> {
    try {
      const { data, error } = await supabase
        .from('expenses')
        .select('*')
        .eq('project_id', projectId);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Ошибка при загрузке расходов:', error);
      throw error;
    }
  },

  async addExpense(expense: Omit<Expense, 'id'>): Promise<Expense> {
    try {
      const { data, error } = await supabase
        .from('expenses')
        .insert([expense])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Ошибка при добавлении расхода:', error);
      throw error;
    }
  },

  async deleteExpense(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('expenses')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Ошибка при удалении расхода:', error);
      throw error;
    }
  },

  async getProjectIncome(projectId: string): Promise<Income[]> {
    try {
      const { data, error } = await supabase
        .from('income')
        .select('*')
        .eq('project_id', projectId);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Ошибка при загрузке дохода:', error);
      throw error;
    }
  },

  async addIncome(income: Omit<Income, 'id'>): Promise<Income> {
    try {
      const { data, error } = await supabase
        .from('income')
        .insert([income])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Ошибка при добавлении дохода:', error);
      throw error;
    }
  },

  async deleteIncome(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('income')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Ошибка при удалении дохода:', error);
      throw error;
    }
  },
};
