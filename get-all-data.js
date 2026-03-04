const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://uodpxaokvwmfejhmiaij.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVvZHB4YW9rdndtZmVqaG1pYWlqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAxNTgyMDksImV4cCI6MjA4NTczNDIwOX0.pLcfSvMocaEC3xjxkVrCTuDBliWFGbVxPvjvvZJD6Iw';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function main() {
  try {
    console.log('🔗 Подключаюсь к Supabase...\n');

    // Get all projects
    console.log('📥 Загружаю ВСЕ проекты из БД...\n');
    const { data: projects, error: projectsError } = await supabase
      .from('projects')
      .select('*');

    if (projectsError) {
      console.error('❌ Ошибка:', projectsError.message);
      console.error('Код:', projectsError.code);
      return;
    }

    console.log(`✅ Найдено проектов: ${projects.length}\n`);

    if (projects.length === 0) {
      console.log('⚠️ Проектов не найдено в базе данных');
      return;
    }

    console.log('📋 ПРОЕКТЫ:');
    console.log('═══════════════════════════════════════════════════════════════\n');

    projects.forEach((project, index) => {
      console.log(`${index + 1}. ${project.contract_name}`);
      console.log(`   ├─ ID: ${project.id}`);
      console.log(`   ├─ User ID: ${project.user_id}`);
      console.log(`   ├─ Клиент: ${project.customer_name}`);
      console.log(`   ├─ Сумма: ${project.amount}`);
      console.log(`   ├─ Статус: ${project.status}`);
      console.log(`   ├─ Вероятность: ${project.probability}%`);
      console.log(`   ├─ Затраты подрядчика: ${project.contractor_costs}`);
      console.log(`   ├─ Активен: ${project.is_active ? 'Да' : 'Нет'}`);
      console.log(`   ├─ Заметки: ${project.notes || '—'}`);
      // console.log(`   └─ Дата создания: ${new Date(project.created_date).toLocaleString('ru-RU')}`);
      console.log();
    });

    console.log('═══════════════════════════════════════════════════════════════\n');

    // Get categories
    console.log('📂 Загружаю категории...\n');
    const { data: categories, error: categoriesError } = await supabase
      .from('categories')
      .select('*');

    if (!categoriesError && categories.length > 0) {
      console.log(`✅ Найдено категорий: ${categories.length}\n`);
      categories.forEach((cat, index) => {
        console.log(`${index + 1}. ${cat.name}`);
        console.log(`   ├─ ID: ${cat.id}`);
        console.log(`   └─ User ID: ${cat.user_id}`);
      });
      console.log();
    }

    // Get expenses summary
    console.log('💰 Загружаю расходы...\n');
    const { data: expenses, error: expensesError } = await supabase
      .from('expenses')
      .select('*');

    if (!expensesError && expenses.length > 0) {
      console.log(`✅ Найдено расходов: ${expenses.length}\n`);
      const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
      console.log(`Общая сумма расходов: ${totalExpenses}\n`);
      
      // Group by project
      const expensesByProject = {};
      expenses.forEach(exp => {
        if (!expensesByProject[exp.project_id]) {
          expensesByProject[exp.project_id] = [];
        }
        expensesByProject[exp.project_id].push(exp);
      });

      Object.entries(expensesByProject).forEach(([projectId, exps]) => {
        const project = projects.find(p => p.id === projectId);
        const projectName = project ? project.contract_name : 'Неизвестный проект';
        const total = exps.reduce((sum, e) => sum + e.amount, 0);
        console.log(`   • ${projectName}: ${total} (${exps.length} записей)`);
      });
      console.log();
    }

    // Get income summary
    console.log('💵 Загружаю доход...\n');
    const { data: income, error: incomeError } = await supabase
      .from('income')
      .select('*');

    if (!incomeError && income.length > 0) {
      console.log(`✅ Найдено записей доход: ${income.length}\n`);
      const totalIncome = income.reduce((sum, i) => sum + i.amount, 0);
      console.log(`Общая сумма доход: ${totalIncome}\n`);
    }

    console.log('═══════════════════════════════════════════════════════════════\n');
    console.log('✅ Все данные успешно загружены!\n');

  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  }
}

main();
