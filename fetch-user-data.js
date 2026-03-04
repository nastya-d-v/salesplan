const { createClient } = require('@supabase/supabase-js');

// Credentials from .env.local
const SUPABASE_URL = 'https://uodpxaokvwmfejhmiaij.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVvZHB4YW9rdndtZmVqaG1pYWlqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAxNTgyMDksImV4cCI6MjA4NTczNDIwOX0.pLcfSvMocaEC3xjxkVrCTuDBliWFGbVxPvjvvZJD6Iw';

// Create Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function main() {
  try {
    console.log('🔗 Подключаюсь к Supabase...\n');

    // Get current session
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();

    if (sessionError) {
      console.error('❌ Ошибка получения сессии:', sessionError);
      return;
    }

    if (!session) {
      console.log('⚠️ Сессия не найдена');
      console.log('\n📝 Получаю всех пользователей из БД...\n');
      
      // Get all users from users table (if accessible)
      const { data: users, error: usersError } = await supabase
        .from('auth.users')
        .select('*')
        .limit(1);

      if (usersError) {
        console.log('ℹ️ Таблица auth.users недоступна (это нормально)');
      } else {
        console.log('✅ Пользователи:', users);
      }
      return;
    }

    console.log('✅ Сессия найдена!');
    console.log('📋 Информация о пользователе:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('ID:', session.user.id);
    console.log('Email:', session.user.email);
    console.log('Created:', session.user.created_at);
    console.log('Last Sign In:', session.user.last_sign_in_at);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Get user's projects
    console.log('📥 Загружаю проекты пользователя...\n');
    const { data: projects, error: projectsError } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', session.user.id);

    if (projectsError) {
      console.error('❌ Ошибка загрузки проектов:', projectsError);
      return;
    }

    console.log(`✅ Найдено проектов: ${projects.length}\n`);

    if (projects.length > 0) {
      console.log('📋 Проекты:');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      projects.forEach((project, index) => {
        console.log(`\n${index + 1}. ${project.contract_name}`);
        console.log(`   ID: ${project.id}`);
        console.log(`   Клиент: ${project.customer_name}`);
        console.log(`   Сумма: ${project.amount}`);
        console.log(`   Статус: ${project.status}`);
        console.log(`   Вероятность: ${project.probability}%`);
        // console.log(`   Дата: ${project.created_date}`);
      });
      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

      // Get first project details
      const firstProject = projects[0];
      console.log(`📊 Детали первого проекта (${firstProject.contract_name}):\n`);

      // Get expenses
      const { data: expenses, error: expensesError } = await supabase
        .from('expenses')
        .select('*')
        .eq('project_id', firstProject.id);

      if (!expensesError && expenses) {
        console.log(`💰 Расходы: ${expenses.length} записей`);
        const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
        console.log(`   Сумма: ${totalExpenses}`);
      }

      // Get income
      const { data: income, error: incomeError } = await supabase
        .from('income')
        .select('*')
        .eq('project_id', firstProject.id);

      if (!incomeError && income) {
        console.log(`💵 Доход: ${income.length} записей`);
        const totalIncome = income.reduce((sum, i) => sum + i.amount, 0);
        console.log(`   Сумма: ${totalIncome}`);
      }

      console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    }

    // Get categories
    console.log('📂 Загружаю категории...\n');
    const { data: categories, error: categoriesError } = await supabase
      .from('categories')
      .select('*')
      .eq('user_id', session.user.id);

    if (!categoriesError) {
      console.log(`✅ Найдено категорий: ${categories.length}`);
      if (categories.length > 0) {
        console.log('Категории:');
        categories.forEach(cat => {
          console.log(`  • ${cat.name}`);
        });
      }
    }

    console.log('\n✅ Все данные успешно загружены!\n');

  } catch (error) {
    console.error('❌ Неожиданная ошибка:', error);
  }
}

main();
