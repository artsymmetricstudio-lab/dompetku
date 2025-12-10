import React, { useState, useEffect, useMemo } from 'react';
import { 
  Home, 
  PieChart, 
  Plus, 
  ArrowLeft, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Trash2, 
  Calendar,
  ChevronRight,
  Wallet,
  TrendingUp,
  Settings,
  Palette,
  Type,
  Database,
  Check,
  Target,
  Plane,
  ShoppingBag,
  Gamepad2,
  Smartphone,
  Landmark
} from 'lucide-react';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Transaction, ViewState, AppSettings, ThemeColor, FontSize, Goal } from './types';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from './constants';
import { Button } from './components/Button';

// --- Theme Definitions ---
const THEMES: Record<ThemeColor, { gradient: string, primary: string, secondary: string, shadow: string, icon: string }> = {
  purple: {
    gradient: 'from-violet-600 via-purple-600 to-indigo-600',
    primary: 'text-indigo-600',
    secondary: 'bg-indigo-50 text-indigo-600',
    shadow: 'shadow-indigo-200',
    icon: 'text-indigo-100'
  },
  blue: {
    gradient: 'from-blue-600 via-cyan-600 to-teal-500',
    primary: 'text-blue-600',
    secondary: 'bg-blue-50 text-blue-600',
    shadow: 'shadow-blue-200',
    icon: 'text-blue-100'
  },
  pink: {
    gradient: 'from-pink-500 via-rose-500 to-red-500',
    primary: 'text-pink-600',
    secondary: 'bg-pink-50 text-pink-600',
    shadow: 'shadow-pink-200',
    icon: 'text-pink-100'
  },
  orange: {
    gradient: 'from-orange-500 via-amber-500 to-yellow-500',
    primary: 'text-orange-600',
    secondary: 'bg-orange-50 text-orange-600',
    shadow: 'shadow-orange-200',
    icon: 'text-orange-100'
  }
};

const FONT_SIZES: Record<FontSize, string> = {
  small: 'text-sm',
  normal: 'text-base',
  large: 'text-lg'
};

const GOAL_ICONS = [
  { id: 'shopping', icon: ShoppingBag, label: 'Belanja' },
  { id: 'travel', icon: Plane, label: 'Traveling' },
  { id: 'gadget', icon: Smartphone, label: 'Gadget' },
  { id: 'game', icon: Gamepad2, label: 'Hobi' },
  { id: 'saving', icon: Landmark, label: 'Tabungan' },
];

// --- Utilities ---
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (isoString: string) => {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
};

const calculateDaysRemaining = (deadline: string) => {
  const today = new Date();
  const target = new Date(deadline);
  const diffTime = target.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
};

export default function App() {
  // --- State ---
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem('dompetku_transactions');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [goals, setGoals] = useState<Goal[]>(() => {
    try {
      const saved = localStorage.getItem('dompetku_goals');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem('dompetku_settings');
      return saved ? JSON.parse(saved) : { theme: 'purple', fontSize: 'normal' };
    } catch (e) {
      return { theme: 'purple', fontSize: 'normal' };
    }
  });
  
  const [currentView, setCurrentView] = useState<ViewState>('home');
  const [activeTab, setActiveTab] = useState<'income' | 'expense'>('expense');
  
  // Transaction Form State
  const [amountInput, setAmountInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('');
  const [noteInput, setNoteInput] = useState('');

  // Goal Form State
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalDeadline, setGoalDeadline] = useState('');
  const [goalIcon, setGoalIcon] = useState('shopping');

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem('dompetku_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('dompetku_goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('dompetku_settings', JSON.stringify(settings));
  }, [settings]);

  // --- Derived Data ---
  const themeStyles = THEMES[settings.theme];
  const fontSizeClass = FONT_SIZES[settings.fontSize];

  const { totalBalance, totalIncome, totalExpense } = useMemo(() => {
    return transactions.reduce(
      (acc, curr) => {
        if (curr.type === 'income') {
          acc.totalIncome += curr.amount;
          acc.totalBalance += curr.amount;
        } else {
          acc.totalExpense += curr.amount;
          acc.totalBalance -= curr.amount;
        }
        return acc;
      },
      { totalBalance: 0, totalIncome: 0, totalExpense: 0 }
    );
  }, [transactions]);

  const recentTransactions = useMemo(() => {
    return [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions]);

  // Chart Data Preparation
  const chartData = useMemo(() => {
    if (transactions.length === 0) return [];

    const sorted = [...transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    let runningBalance = 0;
    
    const dailyBalances: {date: string, balance: number, dayStr: string}[] = [];
    
    sorted.forEach((t) => {
      const val = t.type === 'income' ? t.amount : -t.amount;
      runningBalance += val;
      
      const dateKey = new Date(t.date).toDateString();
      const existingDay = dailyBalances.find(d => d.date === dateKey);
      
      if (existingDay) {
        existingDay.balance = runningBalance;
      } else {
        dailyBalances.push({
          date: dateKey,
          balance: runningBalance,
          dayStr: new Date(t.date).getDate().toString()
        });
      }
    });

    return dailyBalances.length > 10 ? dailyBalances.slice(dailyBalances.length - 10) : dailyBalances;
  }, [transactions]);

  const expenseStats = useMemo(() => {
    const categoryTotals: Record<string, number> = {};
    let totalExpCalc = 0;

    transactions.filter(t => t.type === 'expense').forEach(t => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
      totalExpCalc += t.amount;
    });

    return Object.entries(categoryTotals)
      .map(([catId, amount]) => {
        const category = EXPENSE_CATEGORIES.find(c => c.id === catId);
        return {
          id: catId,
          amount,
          percentage: totalExpCalc === 0 ? 0 : Math.round((amount / totalExpCalc) * 100),
          label: category?.label || catId,
          icon: category?.icon,
          color: category?.color
        };
      })
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 4);
  }, [transactions]);

  // --- Handlers ---
  const handleAddTransaction = () => {
    if (!amountInput || !categoryInput) return;

    const amount = parseFloat(amountInput);
    if (isNaN(amount) || amount <= 0) return;

    const newTransaction: Transaction = {
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
      amount: amount,
      category: categoryInput,
      title: noteInput || (activeTab === 'income' ? 'Pemasukan' : 'Pengeluaran'),
      date: new Date().toISOString(),
      type: activeTab,
    };

    setTransactions(prev => [...prev, newTransaction]);
    setAmountInput('');
    setCategoryInput('');
    setNoteInput('');
    setCurrentView('home');
  };

  const handleAddGoal = () => {
    if (!goalTitle || !goalTarget || !goalDeadline) return;

    const target = parseFloat(goalTarget);
    if (isNaN(target) || target <= 0) return;

    const newGoal: Goal = {
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
      title: goalTitle,
      targetAmount: target,
      currentAmount: 0,
      deadline: goalDeadline,
      icon: goalIcon
    };

    setGoals([...goals, newGoal]);
    setGoalTitle('');
    setGoalTarget('');
    setGoalDeadline('');
    setIsAddingGoal(false);
  };

  const deleteTransaction = (id: string) => {
    if (window.confirm("Hapus transaksi ini?")) {
      setTransactions(transactions.filter(t => t.id !== id));
    }
  };

  const deleteGoal = (id: string) => {
    if (window.confirm("Hapus target ini?")) {
      setGoals(goals.filter(g => g.id !== id));
    }
  };

  const addMoneyToGoal = (id: string) => {
    const amountStr = prompt("Masukkan jumlah uang untuk ditabung:");
    if (!amountStr) return;
    const amount = parseFloat(amountStr);
    if (isNaN(amount) || amount <= 0) {
      alert("Nominal tidak valid");
      return;
    }

    setGoals(goals.map(g => {
      if (g.id === id) {
        return { ...g, currentAmount: g.currentAmount + amount };
      }
      return g;
    }));
  };

  const resetData = () => {
    if (window.confirm("PERINGATAN: Semua data transaksi dan target akan dihapus permanen. Lanjutkan?")) {
      setTransactions([]);
      setGoals([]);
      alert("Data berhasil direset.");
    }
  };

  // --- Render Sections ---

  const renderHeader = (title: string, showBack = false) => (
    <div className={`bg-gradient-to-br ${themeStyles.gradient} pt-12 pb-16 px-6 rounded-b-[3rem] ${themeStyles.shadow} shadow-xl mb-6 relative overflow-hidden transition-all duration-500`}>
      {/* Abstract Shapes - Simplified */}
      <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
      <div className="absolute top-20 -left-10 w-40 h-40 bg-black/5 rounded-full blur-2xl"></div>
      
      <div className="relative z-10 flex items-center justify-between text-white mb-6">
        {showBack ? (
          <button onClick={() => setCurrentView('home')} className="p-2 bg-white/10 rounded-xl hover:bg-white/20 transition backdrop-blur-md border border-white/20">
            <ArrowLeft size={24} strokeWidth={1.5} />
          </button>
        ) : (
          <div className="flex items-center gap-3 animate-in slide-in-from-left duration-500">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-md border border-white/20">
               <span className="text-xl">👋</span>
            </div>
            <div>
              <p className="text-xs text-white/80 font-medium">Selamat Datang,</p>
              <p className="font-bold text-lg text-white">DompetKu User</p>
            </div>
          </div>
        )}
        <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-md border border-white/20 shadow-lg">
          <Calendar size={20} strokeWidth={1.5} />
        </div>
      </div>

      <div className="relative z-10 text-center">
        {/* Simplified Clean Balance Display */}
        <p className="text-white/70 text-xs font-semibold tracking-[0.2em] uppercase mb-2">Total Saldo Aktif</p>
        <h1 className="text-4xl font-bold text-white tracking-tight drop-shadow-sm">{formatCurrency(totalBalance)}</h1>
        
        <div className="flex justify-center gap-3 mt-5">
           <div className="px-4 py-2 bg-white/15 rounded-full backdrop-blur-md border border-white/10 flex items-center gap-2">
              <TrendingUp size={14} className="text-green-300" />
              <span className="text-xs font-medium text-white">+ Pemasukan Stabil</span>
           </div>
        </div>
      </div>
    </div>
  );

  const renderHome = () => (
    <div className={`pb-28 animate-in fade-in slide-in-from-bottom-4 duration-500 ${fontSizeClass}`}>
      {renderHeader('Dashboard')}

      {/* Summary Cards */}
      <div className="px-6 -mt-10 mb-8 relative z-20">
        <div className="bg-white p-1.5 rounded-[2rem] shadow-xl shadow-gray-200/50 border border-white/50">
          <div className="flex">
             <div className="flex-1 p-4 flex flex-col items-center text-center border-r border-gray-100 relative group">
                <div className="w-10 h-10 rounded-2xl bg-green-50 flex items-center justify-center text-green-600 mb-2 border border-green-100 shadow-sm transform group-hover:scale-110 transition-transform">
                  <ArrowDownLeft size={20} strokeWidth={2} />
                </div>
                <p className="text-xs text-gray-400 font-medium mb-1">Pemasukan</p>
                <p className="text-sm font-bold text-gray-800 break-all">{formatCurrency(totalIncome)}</p>
             </div>
             <div className="flex-1 p-4 flex flex-col items-center text-center relative group">
                <div className="w-10 h-10 rounded-2xl bg-red-50 flex items-center justify-center text-red-600 mb-2 border border-red-100 shadow-sm transform group-hover:scale-110 transition-transform">
                  <ArrowUpRight size={20} strokeWidth={2} />
                </div>
                <p className="text-xs text-gray-400 font-medium mb-1">Pengeluaran</p>
                <p className="text-sm font-bold text-gray-800 break-all">{formatCurrency(totalExpense)}</p>
             </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="px-6">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg font-bold text-gray-800">Transaksi Terakhir</h2>
          <button onClick={() => setCurrentView('analytics')} className={`text-xs font-bold ${themeStyles.primary} flex items-center gap-1 py-1.5 px-3 bg-gray-50 rounded-full hover:bg-gray-100 transition border border-gray-100`}>
            Lihat Semua <ChevronRight size={14} strokeWidth={2} />
          </button>
        </div>

        <div className="space-y-3">
          {recentTransactions.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-[2rem] border border-dashed border-gray-200 shadow-sm">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                <Wallet size={36} strokeWidth={1} />
              </div>
              <p className="text-gray-400 text-sm font-medium">Belum ada transaksi</p>
              <button onClick={() => setCurrentView('add')} className={`mt-3 ${themeStyles.primary} text-sm font-bold hover:underline`}>
                + Tambah Baru
              </button>
            </div>
          ) : (
            recentTransactions.slice(0, 5).map((t) => {
              const category = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES].find(c => c.id === t.category);
              const Icon = category?.icon || Wallet;
              
              return (
                <div key={t.id} className="bg-white p-4 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.02)] border border-gray-100 flex items-center justify-between active:scale-[0.98] transition-transform hover:shadow-md">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${category?.color || 'bg-gray-100 text-gray-500'} bg-opacity-80`}>
                      <Icon size={22} strokeWidth={1.5} />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800 text-sm">{t.title}</h3>
                      <p className="text-xs text-gray-400 mt-1 font-medium">{category?.label} • {formatDate(t.date)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold text-sm ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                      {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );

  const renderGoals = () => {
    if (isAddingGoal) {
      return (
        <div className={`min-h-screen bg-white pb-6 animate-in slide-in-from-right duration-300 relative ${fontSizeClass}`}>
           <div className={`bg-gradient-to-br ${themeStyles.gradient} px-6 pt-10 pb-12 rounded-b-[3rem] shadow-xl text-white relative z-10`}>
              <div className="flex items-center mb-6">
                <button onClick={() => setIsAddingGoal(false)} className="p-2.5 bg-white/20 rounded-xl hover:bg-white/30 transition backdrop-blur-md border border-white/10">
                  <ArrowLeft size={24} strokeWidth={1.5} />
                </button>
                <h2 className="text-lg font-bold ml-4">Buat Target Baru</h2>
              </div>
           </div>

           <div className="px-6 -mt-8 relative z-20">
              <div className="bg-white rounded-[2.5rem] p-6 shadow-xl shadow-gray-200 border border-gray-50">
                 <div className="mb-6">
                    <label className="block text-gray-400 text-[10px] font-bold uppercase tracking-wider mb-2 ml-2">Nama Target</label>
                    <input 
                      type="text" 
                      value={goalTitle}
                      onChange={(e) => setGoalTitle(e.target.value)}
                      placeholder="Contoh: Beli Laptop Baru"
                      className="w-full bg-gray-50 p-4 rounded-2xl text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all border border-gray-100"
                    />
                 </div>
                 
                 <div className="mb-6">
                    <label className="block text-gray-400 text-[10px] font-bold uppercase tracking-wider mb-2 ml-2">Target Dana (Rp)</label>
                    <input 
                      type="number" 
                      value={goalTarget}
                      onChange={(e) => setGoalTarget(e.target.value)}
                      placeholder="0"
                      className="w-full bg-gray-50 p-4 rounded-2xl text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all border border-gray-100 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                 </div>

                 <div className="mb-6">
                    <label className="block text-gray-400 text-[10px] font-bold uppercase tracking-wider mb-2 ml-2">Batas Waktu</label>
                    <input 
                      type="date" 
                      value={goalDeadline}
                      onChange={(e) => setGoalDeadline(e.target.value)}
                      className="w-full bg-gray-50 p-4 rounded-2xl text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all border border-gray-100"
                    />
                 </div>

                 <div className="mb-8">
                    <label className="block text-gray-400 text-[10px] font-bold uppercase tracking-wider mb-2 ml-2">Pilih Ikon</label>
                    <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                       {GOAL_ICONS.map((item) => {
                          const Icon = item.icon;
                          return (
                            <button
                              key={item.id}
                              onClick={() => setGoalIcon(item.id)}
                              className={`p-3 rounded-xl border transition-all ${goalIcon === item.id ? `bg-indigo-600 text-white border-indigo-600 shadow-lg` : 'bg-gray-50 text-gray-400 border-gray-100'}`}
                            >
                               <Icon size={24} strokeWidth={1.5} />
                            </button>
                          )
                       })}
                    </div>
                 </div>

                 <Button fullWidth onClick={handleAddGoal} disabled={!goalTitle || !goalTarget || !goalDeadline}>
                    Simpan Target
                 </Button>
              </div>
           </div>
        </div>
      );
    }

    return (
      <div className={`pb-28 animate-in fade-in duration-500 ${fontSizeClass}`}>
         <div className="bg-white/90 backdrop-blur-xl p-6 pb-4 shadow-sm mb-6 sticky top-0 z-30 border-b border-gray-100">
           <div className="flex items-center justify-between mb-4">
             <div className="flex items-center gap-3">
               <button onClick={() => setCurrentView('home')} className="p-2 bg-gray-50 rounded-xl hover:bg-gray-100 border border-gray-200 transition">
                  <ArrowLeft size={20} className="text-gray-600" strokeWidth={1.5} />
              </button>
              <h2 className="text-xl font-bold text-gray-800">Target & Impian</h2>
             </div>
             <button onClick={() => setIsAddingGoal(true)} className={`p-2 rounded-xl ${themeStyles.secondary} transition hover:opacity-80`}>
                <Plus size={24} strokeWidth={2} />
             </button>
           </div>
           
           <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex gap-3 items-start">
              <div className="bg-blue-100 p-2 rounded-lg text-blue-600 mt-0.5">
                 <Target size={18} />
              </div>
              <p className="text-xs text-blue-700 leading-relaxed">
                 Tentukan tujuan keuanganmu. Kami akan bantu hitung berapa yang harus kamu tabung setiap hari!
              </p>
           </div>
         </div>

         <div className="px-6 space-y-4">
            {goals.length === 0 ? (
               <div className="text-center py-20 bg-white rounded-[2rem] border border-dashed border-gray-200">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                    <Target size={36} strokeWidth={1} />
                  </div>
                  <p className="text-gray-400 text-sm font-medium">Belum ada target</p>
                  <button onClick={() => setIsAddingGoal(true)} className={`mt-3 ${themeStyles.primary} text-sm font-bold hover:underline`}>
                    + Buat Target Baru
                  </button>
               </div>
            ) : (
               goals.map((goal) => {
                  const iconData = GOAL_ICONS.find(i => i.id === goal.icon) || GOAL_ICONS[0];
                  const Icon = iconData.icon;
                  const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
                  const remaining = Math.max(goal.targetAmount - goal.currentAmount, 0);
                  const daysLeft = calculateDaysRemaining(goal.deadline);
                  const dailySaving = daysLeft > 0 ? remaining / daysLeft : 0;
                  const isCompleted = progress >= 100;

                  return (
                     <div key={goal.id} className="bg-white p-5 rounded-[2rem] shadow-lg shadow-gray-100 border border-gray-50 relative overflow-hidden">
                        <div className="flex justify-between items-start mb-4">
                           <div className="flex items-center gap-3">
                              <div className={`p-3 rounded-2xl ${isCompleted ? 'bg-green-100 text-green-600' : 'bg-indigo-50 text-indigo-600'}`}>
                                 <Icon size={24} strokeWidth={1.5} />
                              </div>
                              <div>
                                 <h3 className="font-bold text-gray-800">{goal.title}</h3>
                                 <p className="text-[10px] text-gray-400 font-medium">Deadline: {formatDate(goal.deadline)}</p>
                              </div>
                           </div>
                           <button onClick={() => deleteGoal(goal.id)} className="text-gray-300 hover:text-red-400 transition">
                              <Trash2 size={16} strokeWidth={1.5} />
                           </button>
                        </div>

                        <div className="mb-2 flex justify-between items-end">
                           <span className="text-2xl font-bold text-gray-800">{formatCurrency(goal.currentAmount)}</span>
                           <span className="text-xs text-gray-400 mb-1 font-medium">dari {formatCurrency(goal.targetAmount)}</span>
                        </div>

                        <div className="w-full h-3 bg-gray-100 rounded-full mb-4 overflow-hidden">
                           <div 
                              className={`h-full rounded-full transition-all duration-1000 ${isCompleted ? 'bg-green-500' : 'bg-indigo-500'}`} 
                              style={{ width: `${progress}%` }}
                           ></div>
                        </div>

                        {/* Info Section */}
                        {!isCompleted ? (
                           <div className="bg-gray-50 rounded-xl p-3 grid grid-cols-2 gap-2 mb-4">
                              <div>
                                 <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Kurang</p>
                                 <p className="text-xs font-bold text-red-500">{formatCurrency(remaining)}</p>
                              </div>
                              <div className="text-right">
                                 <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Saran Menabung</p>
                                 <p className="text-xs font-bold text-indigo-600">
                                    {daysLeft > 0 ? `${formatCurrency(dailySaving)} / hari` : 'Terlambat'}
                                 </p>
                              </div>
                           </div>
                        ) : (
                           <div className="bg-green-50 rounded-xl p-3 text-center mb-4">
                              <p className="text-sm font-bold text-green-600 flex items-center justify-center gap-2">
                                 <Check size={16} /> Target Tercapai!
                              </p>
                           </div>
                        )}

                        <Button 
                           fullWidth 
                           variant={isCompleted ? "outline" : "primary"}
                           className={isCompleted ? "!text-gray-400 !border-gray-200" : "py-2.5 text-sm"}
                           onClick={() => addMoneyToGoal(goal.id)}
                           disabled={isCompleted}
                        >
                           {isCompleted ? "Selesai" : "+ Tabung Sekarang"}
                        </Button>
                     </div>
                  );
               })
            )}
         </div>
      </div>
    );
  };

  const renderAdd = () => {
    const categories = activeTab === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

    return (
      <div className={`min-h-screen bg-white pb-6 animate-in slide-in-from-right duration-300 relative ${fontSizeClass}`}>
        <div className={`bg-gradient-to-br ${themeStyles.gradient} px-6 pt-10 pb-12 rounded-b-[3rem] shadow-xl ${themeStyles.shadow} text-white relative z-10 overflow-hidden`}>
           {/* Background Deco */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20"></div>
          
          <div className="flex items-center mb-8 relative z-10">
            <button onClick={() => setCurrentView('home')} className="p-2.5 bg-white/20 rounded-xl hover:bg-white/30 transition backdrop-blur-md border border-white/10">
              <ArrowLeft size={24} strokeWidth={1.5} />
            </button>
            <h2 className="text-lg font-bold ml-4 text-center flex-1 pr-12">Tambah Baru</h2>
          </div>
          
          <div className="bg-black/10 p-1 rounded-2xl mb-8 backdrop-blur-md flex relative z-10 border border-white/5">
            <button 
              onClick={() => { setActiveTab('income'); setCategoryInput(''); }}
              className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === 'income' ? 'bg-white shadow-lg text-gray-800 scale-[1.02]' : 'text-white/70 hover:text-white hover:bg-white/5'}`}
            >
              Pemasukan
            </button>
            <button 
              onClick={() => { setActiveTab('expense'); setCategoryInput(''); }}
              className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === 'expense' ? 'bg-white shadow-lg text-gray-800 scale-[1.02]' : 'text-white/70 hover:text-white hover:bg-white/5'}`}
            >
              Pengeluaran
            </button>
          </div>

          <div className="text-center mb-4 relative z-10">
            <p className="text-white/70 text-xs uppercase tracking-widest font-semibold mb-3">Nominal Transaksi</p>
            <div className="relative inline-flex items-center justify-center w-full">
              <span className="text-3xl font-bold text-white/50 mr-2">Rp</span>
              <input
                type="number"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="0"
                className="bg-transparent text-center text-5xl font-bold text-white placeholder-white/20 focus:outline-none w-2/3 tracking-tight [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                autoFocus
              />
            </div>
          </div>
        </div>

        <div className="px-6 -mt-8 relative z-20">
            <div className="bg-white rounded-[2.5rem] p-6 shadow-xl shadow-gray-200 border border-gray-50 mb-24">
              <div className="mb-8">
                <label className="block text-gray-400 text-[10px] font-bold uppercase tracking-wider mb-4 ml-2">Pilih Kategori</label>
                <div className="grid grid-cols-4 gap-y-6 gap-x-2">
                  {categories.map((cat) => {
                    const Icon = cat.icon;
                    const isSelected = categoryInput === cat.id;
                    const activeColor = activeTab === 'income' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600';
                    const activeBorder = activeTab === 'income' ? 'border-green-200 ring-green-100' : 'border-red-200 ring-red-100';

                    return (
                      <button
                        key={cat.id}
                        onClick={() => setCategoryInput(cat.id)}
                        className={`flex flex-col items-center gap-2 group`}
                      >
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 border ${isSelected ? `${activeColor} border-transparent shadow-lg scale-110 ring-4 ${activeBorder}` : 'bg-gray-50 text-gray-400 border-gray-100 hover:bg-gray-100'}`}>
                          <Icon size={24} strokeWidth={1.5} />
                        </div>
                        <span className={`text-[10px] font-bold transition-colors ${isSelected ? 'text-gray-800' : 'text-gray-400'}`}>
                          {cat.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mb-8">
                <label className="block text-gray-400 text-[10px] font-bold uppercase tracking-wider mb-3 ml-2">Catatan</label>
                <input 
                  type="text" 
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Tulis detail transaksi..."
                  className="w-full bg-gray-50 p-4 rounded-2xl text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all border border-gray-100 placeholder-gray-400"
                />
              </div>

              <Button 
                fullWidth 
                onClick={handleAddTransaction} 
                disabled={!amountInput || !categoryInput}
                className={`shadow-xl ${!amountInput || !categoryInput ? 'opacity-50' : 'hover:scale-[1.02]'} transition-all`}
              >
                Simpan
              </Button>
            </div>
        </div>
      </div>
    );
  };

  const renderAnalytics = () => (
    <div className={`pb-24 animate-in fade-in duration-500 ${fontSizeClass}`}>
      <div className="bg-white/90 backdrop-blur-xl p-6 pb-4 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.1)] mb-6 sticky top-0 z-30 border-b border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
             <button onClick={() => setCurrentView('home')} className="p-2 bg-gray-50 rounded-xl hover:bg-gray-100 border border-gray-200 transition">
                <ArrowLeft size={20} className="text-gray-600" strokeWidth={1.5} />
            </button>
            <h2 className="text-xl font-bold text-gray-800">Statistik</h2>
          </div>
        </div>
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {['Minggu Ini', 'Bulan Ini', 'Tahun Ini'].map((period, idx) => (
                <button key={period} className={`px-5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${idx === 1 ? `bg-gray-900 text-white shadow-lg` : 'bg-white border border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
                    {period}
                </button>
            ))}
        </div>
      </div>

      <div className="px-6 mb-8">
        <div className="bg-white p-6 rounded-[2rem] shadow-xl shadow-gray-100 border border-gray-100 h-80">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider">Grafik Saldo</h3>
                <div className="p-1.5 bg-green-50 rounded-lg">
                    <TrendingUp size={16} className="text-green-500" />
                </div>
            </div>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="80%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={settings.theme === 'purple' ? '#8b5cf6' : settings.theme === 'blue' ? '#3b82f6' : settings.theme === 'pink' ? '#ec4899' : '#f97316'} stopOpacity={0.2}/>
                      <stop offset="95%" stopColor={settings.theme === 'purple' ? '#8b5cf6' : '#3b82f6'} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis 
                      dataKey="dayStr" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: '#9ca3af', fontSize: 10}} 
                      interval="preserveStartEnd"
                      dy={10}
                  />
                  <Tooltip 
                      contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px -5px rgba(0, 0, 0, 0.1)', padding: '12px'}}
                      formatter={(value: number) => [formatCurrency(value), 'Saldo']}
                      labelStyle={{display: 'none'}}
                      cursor={{stroke: '#e5e7eb', strokeWidth: 1}}
                  />
                  <Area 
                      type="monotone" 
                      dataKey="balance" 
                      stroke={settings.theme === 'purple' ? '#8b5cf6' : settings.theme === 'blue' ? '#3b82f6' : settings.theme === 'pink' ? '#ec4899' : '#f97316'}
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorBalance)" 
                      animationDuration={1000}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
               <div className="h-full flex flex-col items-center justify-center text-gray-300 text-sm gap-2">
                 <PieChart size={32} strokeWidth={1} />
                 <span>Belum ada data grafik</span>
               </div>
            )}
        </div>
      </div>

      <div className="px-6">
        <h3 className="text-gray-800 font-bold mb-5 text-lg">Top Pengeluaran</h3>
        <div className="space-y-4">
            {expenseStats.length > 0 ? (
              expenseStats.map((stat) => {
                const Icon = stat.icon || Wallet;
                return (
                    <div key={stat.id} className="bg-white p-4 rounded-2xl flex items-center justify-between border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
                        <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${stat.color} bg-opacity-20`}>
                                <Icon size={20} strokeWidth={1.5} />
                            </div>
                            <div>
                              <p className="font-bold text-gray-700 text-sm">{stat.label}</p>
                              <p className="text-xs text-gray-400 font-medium mt-0.5">{stat.percentage}% dari total</p>
                            </div>
                        </div>
                        <div className="text-right">
                           <p className="text-sm font-bold text-gray-800">{formatCurrency(stat.amount)}</p>
                           <div className="w-24 h-2 bg-gray-100 rounded-full mt-2 ml-auto overflow-hidden">
                                <div className={`h-full rounded-full ${stat.color.split(' ')[0].replace('bg-', 'bg-')}`} style={{width: `${stat.percentage}%`}}></div>
                           </div>
                        </div>
                    </div>
                );
              })
            ) : (
               <div className="text-center py-10 text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200">
                  <p>Belum ada pengeluaran</p>
               </div>
            )}
        </div>
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className={`pb-28 animate-in fade-in slide-in-from-right duration-300 ${fontSizeClass}`}>
      <div className={`bg-gradient-to-br ${themeStyles.gradient} pt-12 pb-10 px-6 rounded-b-[2.5rem] shadow-xl mb-6 relative overflow-hidden`}>
         <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
         <h2 className="text-2xl font-bold text-white relative z-10 mb-2">Pengaturan</h2>
         <p className="text-white/70 text-sm relative z-10">Sesuaikan tampilan aplikasi sesuai seleramu</p>
      </div>

      <div className="px-6 space-y-6">
        
        {/* Theme Section */}
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100">
           <div className="flex items-center gap-3 mb-6">
              <div className={`p-2.5 rounded-xl ${themeStyles.secondary}`}>
                 <Palette size={20} strokeWidth={1.5} />
              </div>
              <h3 className="font-bold text-gray-800">Tema Warna</h3>
           </div>
           
           <div className="grid grid-cols-4 gap-4">
              {(Object.keys(THEMES) as ThemeColor[]).map((color) => (
                <button 
                  key={color}
                  onClick={() => setSettings({...settings, theme: color})}
                  className={`aspect-square rounded-2xl flex items-center justify-center transition-all ${settings.theme === color ? 'ring-4 ring-offset-2 ring-gray-200 scale-105 shadow-md' : 'hover:scale-105'}`}
                  style={{background: color === 'purple' ? '#8b5cf6' : color === 'blue' ? '#3b82f6' : color === 'pink' ? '#ec4899' : '#f97316'}}
                >
                  {settings.theme === color && <Check size={24} className="text-white" strokeWidth={3} />}
                </button>
              ))}
           </div>
        </div>

        {/* Font Size Section */}
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100">
           <div className="flex items-center gap-3 mb-6">
              <div className={`p-2.5 rounded-xl ${themeStyles.secondary}`}>
                 <Type size={20} strokeWidth={1.5} />
              </div>
              <h3 className="font-bold text-gray-800">Ukuran Teks</h3>
           </div>
           
           <div className="bg-gray-50 p-1.5 rounded-xl flex">
              {(['small', 'normal', 'large'] as FontSize[]).map((size) => (
                <button
                   key={size}
                   onClick={() => setSettings({...settings, fontSize: size})}
                   className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${settings.fontSize === size ? 'bg-white shadow-md text-gray-800' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  {size === 'small' ? 'Kecil' : size === 'normal' ? 'Normal' : 'Besar'}
                </button>
              ))}
           </div>
        </div>

        {/* Data Management Section */}
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100">
           <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 rounded-xl bg-red-50 text-red-500">
                 <Database size={20} strokeWidth={1.5} />
              </div>
              <h3 className="font-bold text-gray-800">Data Penyimpanan</h3>
           </div>
           
           <p className="text-gray-400 text-xs mb-4 leading-relaxed">
             Data tersimpan otomatis di memori internal browser/HP (Local Storage). Menghapus data tidak dapat dibatalkan.
           </p>

           <button 
             onClick={resetData}
             className="w-full py-3.5 rounded-xl bg-red-50 text-red-600 font-bold text-sm hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
           >
             <Trash2 size={16} /> Reset Semua Data
           </button>
        </div>
      
        <div className="text-center py-4">
           <p className="text-[10px] text-gray-400 font-medium">DompetKu v1.0.0 • React App</p>
        </div>

      </div>
    </div>
  );

  const renderBottomNav = () => (
    <div className="fixed bottom-6 left-6 right-6 h-20 bg-white/90 backdrop-blur-xl rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.12)] flex items-center justify-between px-4 z-40 border border-white/50">
      <button 
        onClick={() => setCurrentView('home')}
        className={`group flex flex-col items-center gap-1.5 w-14 transition-all ${currentView === 'home' ? themeStyles.primary : 'text-gray-400 hover:text-gray-600'}`}
      >
        <Home size={22} strokeWidth={currentView === 'home' ? 2.5 : 1.5} className={`transition-transform duration-300 ${currentView === 'home' ? '-translate-y-1' : ''}`} />
        <span className={`text-[9px] font-bold transition-all ${currentView === 'home' ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'}`}>Home</span>
      </button>

      <button 
        onClick={() => setCurrentView('goals')}
        className={`group flex flex-col items-center gap-1.5 w-14 transition-all ${currentView === 'goals' ? themeStyles.primary : 'text-gray-400 hover:text-gray-600'}`}
      >
        <Target size={22} strokeWidth={currentView === 'goals' ? 2.5 : 1.5} className={`transition-transform duration-300 ${currentView === 'goals' ? '-translate-y-1' : ''}`} />
        <span className={`text-[9px] font-bold transition-all ${currentView === 'goals' ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'}`}>Target</span>
      </button>

      {/* Floating Action Button for Add - Centered & Elevated */}
      <div className="relative -top-10 mx-2">
        <button 
          onClick={() => setCurrentView('add')}
          className={`w-14 h-14 bg-gradient-to-tr ${themeStyles.gradient} rounded-[1.2rem] rotate-45 flex items-center justify-center text-white shadow-xl shadow-indigo-500/30 hover:scale-105 active:scale-95 transition-all border-4 border-white ring-1 ring-gray-100 group`}
        >
          <Plus size={28} className="-rotate-45 group-hover:rotate-0 transition-transform duration-300" strokeWidth={2.5} />
        </button>
      </div>

      <button 
        onClick={() => setCurrentView('analytics')}
        className={`group flex flex-col items-center gap-1.5 w-14 transition-all ${currentView === 'analytics' ? themeStyles.primary : 'text-gray-400 hover:text-gray-600'}`}
      >
        <PieChart size={22} strokeWidth={currentView === 'analytics' ? 2.5 : 1.5} className={`transition-transform duration-300 ${currentView === 'analytics' ? '-translate-y-1' : ''}`} />
        <span className={`text-[9px] font-bold transition-all ${currentView === 'analytics' ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'}`}>Stats</span>
      </button>

      <button 
        onClick={() => setCurrentView('settings')}
        className={`group flex flex-col items-center gap-1.5 w-14 transition-all ${currentView === 'settings' ? themeStyles.primary : 'text-gray-400 hover:text-gray-600'}`}
      >
        <Settings size={22} strokeWidth={currentView === 'settings' ? 2.5 : 1.5} className={`transition-transform duration-300 ${currentView === 'settings' ? '-translate-y-1' : ''}`} />
        <span className={`text-[9px] font-bold transition-all ${currentView === 'settings' ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'}`}>Setelan</span>
      </button>
    </div>
  );

  return (
    <div className="max-w-md mx-auto min-h-screen bg-[#F7FAFC] shadow-2xl overflow-hidden relative font-['Poppins']">
      {currentView === 'home' && renderHome()}
      {currentView === 'add' && renderAdd()}
      {currentView === 'analytics' && renderAnalytics()}
      {currentView === 'settings' && renderSettings()}
      {currentView === 'goals' && renderGoals()}

      {currentView !== 'add' && !isAddingGoal && renderBottomNav()}
    </div>
  );
}