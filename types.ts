import { LucideIcon } from 'lucide-react';

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string; // ISO string
}

export interface Goal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string; // ISO string (YYYY-MM-DD)
  icon: string; // ID of the icon
}

export type ViewState = 'home' | 'analytics' | 'add' | 'settings' | 'goals';

export interface CategoryOption {
  id: string;
  label: string;
  icon: LucideIcon;
  color: string;
}

export type ThemeColor = 'purple' | 'blue' | 'pink' | 'orange';
export type FontSize = 'small' | 'normal' | 'large';

export interface AppSettings {
  theme: ThemeColor;
  fontSize: FontSize;
}