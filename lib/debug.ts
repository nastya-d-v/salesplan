import { supabase } from './supabase';

export async function debugSupabase() {
  console.log('🔍 DEBUG: Проверка подключения к Supabase...');
  
  try {
    // 1. Проверяем сессию
    console.log('1️⃣ Проверяем сессию пользователя...');
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError) {
      console.error('❌ Ошибка получения сессии:', sessionError);
      return { success: false, error: sessionError };
    }
    
    if (!session) {
      console.log('ℹ️ Сессия не найдена (пользователь не авторизован)');
      return { success: true, message: 'No session', session: null };
    }
    
    console.log('✅ Сессия найдена:', session.user.id);
    
    // 2. Проверяем таблицу projects
    console.log('2️⃣ Проверяем таблицу projects...');
    const { data: projects, error: projectsError, count } = await supabase
      .from('projects')
      .select('*', { count: 'exact' })
      .eq('user_id', session.user.id)
      .limit(1);
    
    if (projectsError) {
      console.error('❌ Ошибка при запросе projects:', projectsError);
      return { success: false, error: projectsError };
    }
    
    console.log(`✅ Таблица projects доступна. Всего проектов: ${count}`);
    
    // 3. Проверяем таблицу categories
    console.log('3️⃣ Проверяем таблицу categories...');
    const { data: categories, error: categoriesError } = await supabase
      .from('categories')
      .select('*', { count: 'exact' })
      .eq('user_id', session.user.id)
      .limit(1);
    
    if (categoriesError) {
      console.error('❌ Ошибка при запросе categories:', categoriesError);
    } else {
      console.log('✅ Таблица categories доступна');
    }
    
    return {
      success: true,
      session: session.user.id,
      projectsCount: count,
      message: 'All checks passed'
    };
    
  } catch (error) {
    console.error('❌ Неожиданная ошибка:', error);
    return { success: false, error };
  }
}

export async function listTables() {
  console.log('📋 Список всех таблиц в БД:');
  
  try {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .limit(0);
    
    if (error && error.code === 'PGRST116') {
      console.error('❌ Таблица projects не найдена');
      return { tables: [], error: 'projects table not found' };
    }
    
    console.log('✅ Таблица projects существует');
    
    return { success: true };
  } catch (error) {
    console.error('❌ Ошибка при проверке таблиц:', error);
    return { error };
  }
}
