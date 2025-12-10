import { 
  Wallet, 
  Laptop, 
  TrendingUp, 
  Gift, 
  Utensils, 
  Car, 
  ShoppingBag, 
  Receipt, 
  Clapperboard, 
  HeartPulse 
} from 'lucide-react';
import { CategoryOption } from './types';

export const INCOME_CATEGORIES: CategoryOption[] = [
  { id: 'salary', label: 'Gaji', icon: Wallet, color: 'bg-green-50 text-green-600 border border-green-200' },
  { id: 'freelance', label: 'Freelance', icon: Laptop, color: 'bg-blue-50 text-blue-600 border border-blue-200' },
  { id: 'investment', label: 'Investasi', icon: TrendingUp, color: 'bg-purple-50 text-purple-600 border border-purple-200' },
  { id: 'gift', label: 'Hadiah', icon: Gift, color: 'bg-pink-50 text-pink-600 border border-pink-200' },
];

export const EXPENSE_CATEGORIES: CategoryOption[] = [
  { id: 'food', label: 'Makanan', icon: Utensils, color: 'bg-orange-50 text-orange-600 border border-orange-200' },
  { id: 'transport', label: 'Transport', icon: Car, color: 'bg-blue-50 text-blue-600 border border-blue-200' },
  { id: 'shopping', label: 'Belanja', icon: ShoppingBag, color: 'bg-pink-50 text-pink-600 border border-pink-200' },
  { id: 'bills', label: 'Tagihan', icon: Receipt, color: 'bg-red-50 text-red-600 border border-red-200' },
  { id: 'entertainment', label: 'Hiburan', icon: Clapperboard, color: 'bg-indigo-50 text-indigo-600 border border-indigo-200' },
  { id: 'health', label: 'Kesehatan', icon: HeartPulse, color: 'bg-teal-50 text-teal-600 border border-teal-200' },
];