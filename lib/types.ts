export type ProjectStatus = 'lead' | 'negotiations' | 'Commercial Proposal' | 'waiting' | 'Signed' | 'Execution' | 'Completed';

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

export interface Category {
  id: string;
  userId: string;
  name: string;
  color?: string;
  createdAt: Date;
}

export interface Tag {
  id: string;
  userId: string;
  name: string;
  createdAt: Date;
}

export interface Expense {
  id: string;
  projectId: string;
  amount: number;
  categoryId: string;
  date: Date;
  notes?: string;
}

export interface Income {
  id: string;
  projectId: string;
  amount: number;
  categoryId?: string;
  date: Date;
  notes?: string;
}

export interface Customer {
  id: string;
  userId: string;
  name: string;
  email?: string;
  phone?: string;
  createdAt: Date;
}

export interface Project {
  id: string;
  user_id: string;
  contract_name: string;
  customer_name: string;
  amount: number;
  probability: number;
  contractor_costs: number;
  notes?: string;
  status: ProjectStatus;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
  synced_at?: string;
}

export interface DashboardMetrics {
  totalProjects: number;
  activeProjects: number;
  totalRevenue: number;
  totalExpenses: number;
  totalProfit: number;
  avgProbability: number;
  projectsByStatus: Record<ProjectStatus, number>;
}
