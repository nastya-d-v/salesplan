import * as XLSX from 'xlsx';
import type { Project } from './types';
import { getActiveProjects } from './utils';

const statusLabelsMap: Record<string, string> = {
  'lead': 'Лид/Инициализация',
  'negotiations': 'Переговоры',
  'Commercial Proposal': 'Коммерческое предложение',
  'waiting': 'Ожидание',
  'Signed': 'Заключен',
  'signed': 'Заключен',
  'Execution': 'Исполнен',
  'execution': 'Исполнен',
  'Completed': 'Завершен',
  'completed': 'Завершен',
};

function getStatusLabel(status: string): string {
  // Сначала прямой поиск
  if (statusLabelsMap[status]) {
    return statusLabelsMap[status];
  }
  
  // Затем по нижнему регистру
  const lowerStatus = status.toLowerCase();
  if (statusLabelsMap[lowerStatus]) {
    return statusLabelsMap[lowerStatus];
  }
  
  // Поиск по частичному совпадению
  for (const [key, value] of Object.entries(statusLabelsMap)) {
    if (key.toLowerCase().includes(lowerStatus) || lowerStatus.includes(key.toLowerCase())) {
      return value;
    }
  }
  
  return status;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
  }).format(value);
}

export function exportToExcel(projects: Project[], filename: string = 'contracts.xlsx') {
  const data = projects.map(p => {
    const profit = p.amount - p.contractor_costs;
    const amountWithProbability = p.amount * p.probability / 100;
    
    return {
      'Название контракта': p.contract_name,
      'Заказчик': p.customer_name,
      'Сумма (₽)': p.amount,
      'Затраты (₽)': p.contractor_costs,
      'Прибыль (₽)': profit,
      'Вероятность (%)': p.probability,
      'С учетом вероятности (₽)': Math.round(amountWithProbability),
      'Статус': getStatusLabel(p.status),
      'Примечания': p.notes || '',
      'Активен': p.is_active ? 'Да' : 'Нет',
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(data);
  
  // Установка ширины колонок
  worksheet['!cols'] = [
    { wch: 22 },
    { wch: 18 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 18 },
    { wch: 18 },
    { wch: 30 },
    { wch: 10 },
  ];

  // Применяем форматирование к заголовкам
  for (let i = 0; i < data.length + 1; i++) {
    for (let j = 0; j < 10; j++) {
      const cellRef = XLSX.utils.encode_cell({ r: i, c: j });
      
      if (!worksheet[cellRef]) continue;

      if (i === 0) {
        // Заголовок: синий фон, белый текст, жирный
        worksheet[cellRef].s = {
          fill: { fgColor: { rgb: 'FF2563eb' } },
          font: { bold: true, color: { rgb: 'FFFFFFFF' }, sz: 12 },
          alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
          border: {
            left: { style: 'thin', color: { rgb: 'FF2563eb' } },
            right: { style: 'thin', color: { rgb: 'FF2563eb' } },
            top: { style: 'thin', color: { rgb: 'FF2563eb' } },
            bottom: { style: 'thin', color: { rgb: 'FF2563eb' } },
          },
        };
      } else {
        // Обычные строки с чередующимися цветами
        const isEvenRow = i % 2 === 0;
        const bgColor = isEvenRow ? 'FFF5F7FA' : 'FFFFFFFF';

        // Выравнивание для чисел
        let alignment = { horizontal: 'left', vertical: 'center', wrapText: true };
        if (j >= 2 && j <= 6) {
          alignment = { horizontal: 'right', vertical: 'center', wrapText: true };
        }

        worksheet[cellRef].s = {
          fill: { fgColor: { rgb: bgColor } },
          font: { color: { rgb: 'FF333333' }, sz: 11 },
          alignment,
          border: {
            left: { style: 'thin', color: { rgb: 'FFD3D3D3' } },
            right: { style: 'thin', color: { rgb: 'FFD3D3D3' } },
            top: { style: 'thin', color: { rgb: 'FFD3D3D3' } },
            bottom: { style: 'thin', color: { rgb: 'FFD3D3D3' } },
          },
          numFmt: j >= 2 && j <= 6 ? '#,##0.00' : '@',
        };
      }
    }
  }

  // Высота заголовка
  worksheet['!rows'] = [{ hpx: 25 }];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Контракты');

  // Добавляем лист с информацией
  const activeProjects = getActiveProjects(projects);
  const summaryData = [
    ['ОТЧЕТ ПО КОНТРАКТАМ'],
    [''],
    [`Дата: ${new Date().toLocaleDateString('ru-RU')}`],
    [`Всего контрактов: ${projects.length}`],
    [`Общая сумма: ${formatCurrency(activeProjects.reduce((sum, p) => sum + p.amount, 0))}`],
    [`Общие затраты: ${formatCurrency(activeProjects.reduce((sum, p) => sum + p.contractor_costs, 0))}`],
    [`Общая прибыль: ${formatCurrency(activeProjects.reduce((sum, p) => sum + (p.amount - p.contractor_costs), 0))}`],
  ];

  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
  summarySheet['!cols'] = [{ wch: 40 }];

  // Форматируем лист с информацией
  summarySheet['A1'].s = {
    fill: { fgColor: { rgb: 'FF2563eb' } },
    font: { bold: true, color: { rgb: 'FFFFFFFF' }, sz: 14 },
    alignment: { horizontal: 'center', vertical: 'center' },
  };

  for (let i = 2; i < summaryData.length; i++) {
    if (summarySheet[`A${i + 1}`]) {
      summarySheet[`A${i + 1}`].s = {
        font: { sz: 11, color: { rgb: 'FF333333' } },
        alignment: { horizontal: 'left', vertical: 'center' },
      };
    }
  }

  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Информация');

  XLSX.writeFile(workbook, filename);
}

export function generatePDFHTML(projects: Project[]): string {
  let html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: 'Arial', sans-serif;
          padding: 20mm;
          color: #333;
          line-height: 1.4;
        }
        h1 {
          color: #2563eb;
          margin-bottom: 10px;
          font-size: 24px;
        }
        .header {
          margin-bottom: 20px;
          font-size: 12px;
          color: #666;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
          font-size: 11px;
        }
        thead {
          background-color: #2563eb;
          color: white;
        }
        th {
          padding: 10px;
          text-align: left;
          font-weight: bold;
          border: 1px solid #2563eb;
        }
        td {
          padding: 8px;
          border: 1px solid #ddd;
        }
        tbody tr:nth-child(even) {
          background-color: #f5f7fa;
        }
        .text-right {
          text-align: right;
        }
        .bold {
          font-weight: bold;
        }
        @media print {
          body {
            padding: 10mm;
          }
          table {
            page-break-inside: avoid;
          }
        }
      </style>
    </head>
    <body>
      <h1>Отчет по контрактам</h1>
      <div class="header">
        Дата: ${new Date().toLocaleDateString('ru-RU')}<br>
        Всего контрактов: ${projects.length}
      </div>
      
      <table>
        <thead>
          <tr>
            <th>Контракт</th>
            <th>Заказчик</th>
            <th class="text-right">Сумма (₽)</th>
            <th class="text-right">Затраты (₽)</th>
            <th class="text-right">Прибыль (₽)</th>
            <th>Вероятность</th>
            <th class="text-right">По вероятности (₽)</th>
            <th>Статус</th>
            <th>Активен</th>
          </tr>
        </thead>
        <tbody>
  `;

  projects.forEach((project) => {
    const profit = project.amount - project.contractor_costs;
    const withProbability = project.amount * project.probability / 100;
    
    html += `
      <tr>
        <td>${project.contract_name}</td>
        <td>${project.customer_name}</td>
        <td class="text-right">${formatCurrency(project.amount)}</td>
        <td class="text-right">${formatCurrency(project.contractor_costs)}</td>
        <td class="text-right">${formatCurrency(profit)}</td>
        <td>${project.probability}%</td>
        <td class="text-right">${formatCurrency(withProbability)}</td>
        <td class="bold">${getStatusLabel(project.status)}</td>
        <td>${project.is_active ? 'Да' : 'Нет'}</td>
      </tr>
    `;
  });

  html += `
        </tbody>
      </table>
    </body>
    </html>
  `;

  return html;
}
