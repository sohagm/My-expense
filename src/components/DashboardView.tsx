import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  PlusCircle, 
  FileText, 
  RefreshCw, 
  Calendar, 
  Sun, 
  Moon, 
  ChevronRight, 
  CheckCircle2,
  DollarSign,
  Receipt,
  Sparkles,
  Award,
  UserCheck,
  UserX,
  WifiOff,
  Database
} from 'lucide-react';
import { DutyRecord, ExpenseRecord, MonthlyStats, UserProfile, UserSettings } from '../types';
import { formatCurrency } from '../services/calculationService';

interface DashboardViewProps {
  profile: UserProfile;
  settings: UserSettings;
  stats: MonthlyStats;
  todayDuty: DutyRecord | undefined;
  recentDuties: DutyRecord[];
  recentExpenses: ExpenseRecord[];
  onNavigateTab: (tab: 'duty' | 'expense' | 'analytics' | 'settings') => void;
  onOpenSheetsModal: () => void;
  onOpenPdfModal: () => void;
  isBn?: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  settings,
  stats,
  todayDuty,
  recentDuties,
  recentExpenses,
  onNavigateTab,
  onOpenSheetsModal,
  onOpenPdfModal,
  isBn = true,
}) => {
  const [isOffline, setIsOffline] = useState<boolean>(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const todayFormatted = new Date().toLocaleDateString(isBn ? 'bn-BD' : 'en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const currency = settings.currency || '৳';

  return (
    <div className="space-y-4 pb-20 max-w-md mx-auto px-3.5 pt-2 animate-in fade-in duration-200">
      
      {/* Offline Mode Visual Indicator Banner */}
      {isOffline && (
        <div 
          id="offline-mode-indicator"
          className="relative overflow-hidden rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-400/80 dark:border-amber-500/60 p-3 shadow-md animate-pulse duration-1000"
        >
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
              <WifiOff className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="inline-block w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
                <h4 className="text-xs font-black text-amber-900 dark:text-amber-200 tracking-tight">
                  {isBn ? 'অফলাইন মোড (Offline Mode)' : 'Offline Mode Active'}
                </h4>
              </div>
              <p className="text-[11px] text-amber-800 dark:text-amber-300/90 mt-0.5 leading-relaxed font-medium">
                {isBn 
                  ? 'কোনো ইন্টারনেট সংযোগ পাওয়া যায়নি। আপনার সমস্ত ডাটা সুরক্ষিতভাবে ডিভাইসের লোকাল স্টোরেজে সেভ হচ্ছে।'
                  : 'No internet connection detected. All your entries and updates are being cached locally on your device.'}
              </p>
              <div className="flex items-center gap-1 mt-1 text-[10px] text-amber-700 dark:text-amber-400 font-semibold">
                <Database className="w-3 h-3" />
                <span>{isBn ? 'লোকাল ক্যাশে সংরক্ষিত' : 'Local Storage Sync Active'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Top Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-[#161b22] to-slate-950 dark:from-[#0d1117] dark:via-[#161b22] dark:to-[#0d1117] border border-slate-700/60 dark:border-[#30363d] p-4 shadow-xl text-white">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-blue-500/15 rounded-full blur-2xl pointer-events-none"></div>
        
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-blue-400 uppercase tracking-wider flex items-center gap-1">
              <Calendar className="w-3 h-3" /> {todayFormatted}
            </span>
            <h2 className="text-lg font-extrabold text-white mt-0.5 tracking-tight">
              {isBn ? `হ্যালো, ${profile.name || 'ইউজার'}!` : `Hello, ${profile.name || 'User'}!`}
            </h2>
            <p className="text-xs text-slate-300 dark:text-slate-400 mt-0.5">
              {profile.designation || 'Supervisor'} • {profile.companyName || 'Pro Enterprise'}
            </p>
          </div>

          <div className="text-right">
            <span className="text-[10px] font-medium text-slate-300 dark:text-slate-400 block">
              {isBn ? 'চলতি মাসের নিট সেভিংস' : 'Net Savings'}
            </span>
            <div className={`text-base font-extrabold flex items-center justify-end gap-1 ${
              stats.netSavings >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}>
              {stats.netSavings >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              {formatCurrency(stats.netSavings, currency)}
            </div>
          </div>
        </div>

        {/* Quick Action Buttons inside banner */}
        <div className="grid grid-cols-4 gap-2 mt-4 pt-3 border-t border-slate-700/60 dark:border-[#21262d]">
          <button
            id="dash-quick-duty-btn"
            onClick={() => onNavigateTab('duty')}
            className="flex flex-col items-center justify-center p-2 rounded-2xl bg-white/10 dark:bg-[#161b22] hover:bg-blue-500/20 border border-blue-400/30 text-blue-300 dark:text-blue-400 shadow-sm hover:scale-105 transition-all duration-200 active:scale-95 cursor-pointer group"
          >
            <Clock className="w-5 h-5 mb-1 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold">{isBn ? '+ ডিউটি' : '+ Duty'}</span>
          </button>

          <button
            id="dash-quick-expense-btn"
            onClick={() => onNavigateTab('expense')}
            className="flex flex-col items-center justify-center p-2 rounded-2xl bg-white/10 dark:bg-[#161b22] hover:bg-rose-500/20 border border-rose-400/30 text-rose-300 dark:text-rose-400 shadow-sm hover:scale-105 transition-all duration-200 active:scale-95 cursor-pointer group"
          >
            <Wallet className="w-5 h-5 mb-1 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold">{isBn ? '+ খরচ' : '+ Expense'}</span>
          </button>

          <button
            id="dash-quick-pdf-btn"
            onClick={onOpenPdfModal}
            className="flex flex-col items-center justify-center p-2 rounded-2xl bg-white/10 dark:bg-[#161b22] hover:bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 dark:text-indigo-400 shadow-sm hover:scale-105 transition-all duration-200 active:scale-95 cursor-pointer group"
          >
            <FileText className="w-5 h-5 mb-1 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold">{isBn ? 'PDF রিপোর্ট' : 'PDF Report'}</span>
          </button>

          <button
            id="dash-quick-sync-btn"
            onClick={onOpenSheetsModal}
            className="flex flex-col items-center justify-center p-2 rounded-2xl bg-white/10 dark:bg-[#161b22] hover:bg-amber-500/20 border border-amber-400/30 text-amber-300 dark:text-amber-400 shadow-sm hover:scale-105 transition-all duration-200 active:scale-95 cursor-pointer group"
          >
            <RefreshCw className="w-5 h-5 mb-1 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold">{isBn ? 'শীট সিঙ্ক' : 'Sheet Sync'}</span>
          </button>
        </div>
      </div>

      {/* Budget Limit Alert (if >80%) */}
      {stats.budgetUsedPercent >= 80 && (
        <div className={`p-3 rounded-2xl border flex items-center gap-3 transition-all ${
          stats.isBudgetExceeded
            ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-300'
            : 'bg-amber-50 dark:bg-amber-500/15 border-amber-300 dark:border-amber-500/40 text-amber-700 dark:text-amber-300'
        }`}>
          <AlertTriangle className="w-5 h-5 shrink-0 animate-bounce" />
          <div className="flex-1 text-xs">
            <span className="font-bold block">
              {stats.isBudgetExceeded 
                ? (isBn ? 'সতর্কতা: মাসিক বাজেট অতিক্রম করেছে!' : 'Warning: Monthly budget exceeded!')
                : (isBn ? `সতর্কতা: বাজেটের ${stats.budgetUsedPercent}% খরচ হয়েছে!` : `Alert: ${stats.budgetUsedPercent}% of budget spent!`)}
            </span>
            <p className="text-[11px] opacity-90 mt-0.5">
              {isBn 
                ? `বাজেট: ${formatCurrency(stats.budgetLimit, currency)} | মোট খরচ: ${formatCurrency(stats.totalExpenses, currency)}`
                : `Budget: ${formatCurrency(stats.budgetLimit, currency)} | Spent: ${formatCurrency(stats.totalExpenses, currency)}`}
            </p>
          </div>
        </div>
      )}

      {/* 4 Primary Stats Cards Grid */}
      <div className="grid grid-cols-2 gap-3">
        
        {/* Card 1: Total Duty Earnings */}
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0d1117] border border-slate-200 dark:border-[#21262d] hover:border-slate-300 dark:hover:border-[#30363d] flex flex-col justify-between shadow-sm dark:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              {isBn ? 'মোট আয় (ডিউটি)' : 'Duty Earnings'}
            </span>
            <div className="w-7 h-7 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-lg font-black text-emerald-600 dark:text-emerald-400 block tracking-tight">
              {formatCurrency(stats.grossDutyEarnings, currency)}
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 block">
              {isBn ? `${stats.totalDutyDays} দিন (${stats.dayShiftCount} দিন / ${stats.nightShiftCount} রাত)` : `${stats.totalDutyDays} days (${stats.dayShiftCount} D / ${stats.nightShiftCount} N)`}
            </span>
          </div>
        </div>

        {/* Card 2: Overtime Hours & OT Pay */}
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0d1117] border border-slate-200 dark:border-[#21262d] hover:border-slate-300 dark:hover:border-[#30363d] flex flex-col justify-between shadow-sm dark:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              {isBn ? 'ওভারটাইম আয়' : 'Overtime Pay'}
            </span>
            <div className="w-7 h-7 rounded-xl bg-indigo-500/15 flex items-center justify-center text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-lg font-black text-indigo-600 dark:text-indigo-300 block tracking-tight">
              {formatCurrency(stats.totalOvertimeEarnings, currency)}
            </span>
            <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold mt-0.5 block">
              {isBn ? `মোট OT: ${stats.totalOvertimeHours} ঘণ্টা` : `Total OT: ${stats.totalOvertimeHours} hrs`}
            </span>
          </div>
        </div>

        {/* Card 3: Monthly Expenses */}
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0d1117] border border-slate-200 dark:border-[#21262d] hover:border-slate-300 dark:hover:border-[#30363d] flex flex-col justify-between shadow-sm dark:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              {isBn ? 'মোট খরচ' : 'Total Expense'}
            </span>
            <div className="w-7 h-7 rounded-xl bg-rose-500/15 flex items-center justify-center text-rose-600 dark:text-rose-400 border border-rose-500/20">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-lg font-black text-rose-600 dark:text-rose-400 block tracking-tight">
              {formatCurrency(stats.totalExpenses, currency)}
            </span>
            {/* Progress bar */}
            <div className="w-full bg-slate-200 dark:bg-[#21262d] rounded-full h-1.5 mt-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  stats.budgetUsedPercent > 100 ? 'bg-rose-500' : stats.budgetUsedPercent > 80 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, stats.budgetUsedPercent)}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Card 4: Hazira & Night Bonus */}
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0d1117] border border-slate-200 dark:border-[#21262d] hover:border-slate-300 dark:hover:border-[#30363d] flex flex-col justify-between shadow-sm dark:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              {isBn ? 'বোনাস ও অ্যালাউন্স' : 'Bonus & Allowance'}
            </span>
            <div className="w-7 h-7 rounded-xl bg-amber-500/15 flex items-center justify-center text-amber-600 dark:text-amber-400 border border-amber-500/20">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-lg font-black text-amber-600 dark:text-amber-300 block tracking-tight">
              {formatCurrency(stats.totalHaziraBonusEarnings + stats.totalNightAllowanceEarnings, currency)}
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 block">
              {isBn ? `হাজিরা: ৳${stats.totalHaziraBonusEarnings} • নাইট: ৳${stats.totalNightAllowanceEarnings}` : `Hazira: ৳${stats.totalHaziraBonusEarnings} • Night: ৳${stats.totalNightAllowanceEarnings}`}
            </span>
          </div>
        </div>

      </div>

      {/* Monthly Hazira Bonus Health & Policy Card */}
      {settings.enableHaziraBonus && (
        <div className="p-4 rounded-3xl bg-white dark:bg-[#0d1117] border border-slate-200 dark:border-[#21262d] shadow-sm dark:shadow-lg space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-500" />
              {isBn ? 'মাসিক হাজিরা বোনাস ট্র্যাকিং' : 'Monthly Hazira Bonus Policy'}
            </span>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-xl border ${
              stats.isHaziraBonusGranted
                ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/30'
                : 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-500/30'
            }`}>
              {stats.isHaziraBonusGranted
                ? (isBn ? `+৳${stats.totalHaziraBonusEarnings} প্রাপ্য` : `+৳${stats.totalHaziraBonusEarnings} Eligible`)
                : (isBn ? 'বোনাস বাতিল (৳০)' : 'Deducted (৳0)')}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 rounded-2xl bg-slate-50 dark:bg-[#161b22] border border-slate-200 dark:border-[#21262d] flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 block">{isBn ? 'মোট লেট দিন:' : 'Late Days:'}</span>
                <span className={`font-bold text-xs ${(stats.lateDaysCount || stats.totalLateDays || 0) > (settings.maxAllowedLateDays !== undefined ? settings.maxAllowedLateDays : 2) ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400'}`}>
                  {stats.lateDaysCount || stats.totalLateDays || 0} / {settings.maxAllowedLateDays !== undefined ? settings.maxAllowedLateDays : 2} {isBn ? 'দিন' : 'days'}
                </span>
              </div>
              <Clock className="w-4 h-4 text-slate-400" />
            </div>

            <div className="p-2 rounded-2xl bg-slate-50 dark:bg-[#161b22] border border-slate-200 dark:border-[#21262d] flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 block">{isBn ? 'অনুপস্থিতি:' : 'Absences:'}</span>
                <span className={`font-bold text-xs ${(stats.absentDaysCount || stats.totalAbsentDays || 0) > (settings.maxAllowedAbsents !== undefined ? settings.maxAllowedAbsents : 0) ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                  {stats.absentDaysCount || stats.totalAbsentDays || 0} / {settings.maxAllowedAbsents !== undefined ? settings.maxAllowedAbsents : 0} {isBn ? 'দিন' : 'day'}
                </span>
              </div>
              <UserX className="w-4 h-4 text-slate-400" />
            </div>
          </div>

          {!stats.isHaziraBonusQualified && (stats.haziraBonusDeductionReason || stats.haziraDeductionReason) && (
            <p className="text-[11px] text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 p-2 rounded-xl">
              ⚠️ {stats.haziraBonusDeductionReason || stats.haziraDeductionReason}
            </p>
          )}

          <p className="text-[10px] text-slate-500 dark:text-slate-400 italic">
            {isBn 
              ? `* নিয়ম: ১ দিন অনুপস্থিত অথবা ৩ দিন (${settings.haziraGraceMinutes || 5}+ মিনিট) লেট হলে মাসিক ৳${settings.monthlyHaziraBonus || 800} বোনাস কর্তন হবে।`
              : `* Policy: 1 absent or 3 late days (>${settings.haziraGraceMinutes || 5} min grace) deducts the monthly bonus.`}
          </p>
        </div>
      )}

      {/* Today's Duty Status Card */}
      <div className="p-4 rounded-3xl bg-white dark:bg-[#0d1117] border border-slate-200 dark:border-[#21262d] shadow-sm dark:shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-900 dark:text-slate-200 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
            {isBn ? 'আজকের ডিউটি ও উপস্থিতি রেকর্ড' : "Today's Attendance & Duty"}
          </span>
          <button
            onClick={() => onNavigateTab('duty')}
            className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline flex items-center gap-0.5"
          >
            {todayDuty ? (isBn ? 'পরিবর্তন করুন' : 'Edit') : (isBn ? 'এন্ট্রি করুন' : 'Log Now')}
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {todayDuty ? (
          <div className="bg-slate-50 dark:bg-[#161b22] rounded-2xl p-3 border border-slate-200 dark:border-[#21262d] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm ${
                todayDuty.status === 'Absent'
                  ? 'bg-rose-500/20 text-rose-500'
                  : todayDuty.status === 'Late' || todayDuty.isLate
                  ? 'bg-amber-500/20 text-amber-500'
                  : todayDuty.status === 'Leave'
                  ? 'bg-blue-500/20 text-blue-500'
                  : todayDuty.shift === 'Night' 
                  ? 'bg-indigo-500/20 text-indigo-500' 
                  : 'bg-emerald-500/20 text-emerald-500'
              }`}>
                {todayDuty.status === 'Absent' ? '❌' : (todayDuty.status === 'Late' || todayDuty.isLate) ? '⚠️' : todayDuty.status === 'Leave' ? '🏖️' : todayDuty.shift === 'Night' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              </div>
              <div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {todayDuty.status === 'Absent' 
                      ? (isBn ? 'অনুপস্থিত (Absent)' : 'Absent')
                      : todayDuty.status === 'Leave'
                      ? (isBn ? 'ছুটি (Leave)' : 'Leave')
                      : todayDuty.shift === 'Night' 
                      ? (isBn ? 'নাইট শিফট' : 'Night Shift') 
                      : (isBn ? 'ডে শিফট' : 'Day Shift')}
                  </span>
                  <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold border ${
                    todayDuty.status === 'Absent'
                      ? 'bg-rose-50 dark:bg-rose-500/20 text-rose-600 dark:text-rose-300 border-rose-200 dark:border-rose-500/30'
                      : (todayDuty.status === 'Late' || todayDuty.isLate)
                      ? 'bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
                      : 'bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300 border-blue-200 dark:border-blue-500/30'
                  }`}>
                    {todayDuty.status === 'Absent' 
                      ? (isBn ? 'অনুপস্থিত' : 'Absent')
                      : (todayDuty.status === 'Late' || todayDuty.isLate)
                      ? (isBn ? `লেট (${todayDuty.lateMinutes || 5} মি.)` : 'Late')
                      : `${todayDuty.totalDutyHours} ${isBn ? 'ঘণ্টা' : 'hrs'}`}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {todayDuty.status === 'Absent' 
                    ? (isBn ? 'আজকের দিনে কোনো ডিউটি নেই' : 'No duty hours logged')
                    : `${todayDuty.inTime} - ${todayDuty.outTime} (${isBn ? `OT: ${todayDuty.overtimeHours} ঘণ্টা` : `OT: ${todayDuty.overtimeHours}h`})`}
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 block">
                {formatCurrency(todayDuty.totalDailyEarnings, currency)}
              </span>
              <span className="text-[9px] text-slate-500 dark:text-slate-400">
                {isBn ? 'আজকের মোট আয়' : 'Daily Pay'}
              </span>
            </div>
          </div>
        ) : (
          <div 
            onClick={() => onNavigateTab('duty')}
            className="border-2 border-dashed border-slate-300 dark:border-[#30363d] hover:border-blue-500 bg-slate-50 dark:bg-[#161b22]/40 rounded-2xl p-3.5 text-center cursor-pointer transition-colors"
          >
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {isBn ? '⚠️ আজকের ডিউটি এখনও এন্ট্রি করা হয়নি' : '⚠️ No duty logged for today'}
            </p>
            <p className="text-[11px] text-blue-600 dark:text-blue-400 mt-1 flex items-center justify-center gap-1 font-medium">
              <PlusCircle className="w-3.5 h-3.5" />
              {isBn ? 'ক্লিক করে ইন-টাইম ও আউট-টাইম রেকর্ড করুন' : 'Click to log in/out time'}
            </p>
          </div>
        )}
      </div>

      {/* Recent Duty & Expense Quick Tabs */}
      <div className="space-y-3">
        
        {/* Recent Duties Section */}
        <div className="flex items-center justify-between pt-1">
          <h3 className="text-xs font-bold text-slate-800 dark:text-slate-300 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
            {isBn ? 'সাম্প্রতিক ডিউটি লগ' : 'Recent Duties'}
          </h3>
          <button
            onClick={() => onNavigateTab('duty')}
            className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold hover:underline flex items-center gap-0.5"
          >
            {isBn ? 'সব দেখুন' : 'View all'} <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        <div className="space-y-2">
          {recentDuties.slice(0, 3).map((d) => (
            <div
              key={d.id}
              onClick={() => onNavigateTab('duty')}
              className="p-3 rounded-2xl bg-white dark:bg-[#0d1117] hover:bg-slate-50 dark:hover:bg-[#161b22] border border-slate-200 dark:border-[#21262d] hover:border-slate-300 dark:hover:border-[#30363d] flex items-center justify-between cursor-pointer transition-all shadow-sm dark:shadow-none"
            >
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold ${
                  d.shift === 'Night' ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                }`}>
                  {d.shift === 'Night' ? '🌙' : '☀️'}
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">
                    {new Date(d.date).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', { day: 'numeric', month: 'short' })}
                    <span className="ml-1.5 text-[10px] font-normal text-slate-500 dark:text-slate-400">({d.inTime} - {d.outTime})</span>
                  </span>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                    {d.totalDutyHours}h {d.overtimeHours > 0 && `(OT ${d.overtimeHours}h)`}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 block">
                  {formatCurrency(d.totalDailyEarnings, currency)}
                </span>
                <span className="text-[9px] text-slate-500 dark:text-slate-400">{d.shift} Shift</span>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Expenses Section */}
        <div className="flex items-center justify-between pt-3">
          <h3 className="text-xs font-bold text-slate-800 dark:text-slate-300 flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
            {isBn ? 'সাম্প্রতিক খরচ' : 'Recent Expenses'}
          </h3>
          <button
            onClick={() => onNavigateTab('expense')}
            className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold hover:underline flex items-center gap-0.5"
          >
            {isBn ? 'সব দেখুন' : 'View all'} <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        <div className="space-y-2">
          {recentExpenses.slice(0, 3).map((exp) => (
            <div
              key={exp.id}
              onClick={() => onNavigateTab('expense')}
              className="p-3 rounded-2xl bg-white dark:bg-[#0d1117] hover:bg-slate-50 dark:hover:bg-[#161b22] border border-slate-200 dark:border-[#21262d] hover:border-slate-300 dark:hover:border-[#30363d] flex items-center justify-between cursor-pointer transition-all shadow-sm dark:shadow-none"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-rose-500/15 flex items-center justify-center text-rose-600 dark:text-rose-400">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white block truncate max-w-[150px]">
                    {exp.description || exp.categoryName}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    {exp.categoryName} • {exp.paymentMethod}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-bold text-rose-600 dark:text-rose-400 block">
                  -{formatCurrency(exp.amount, currency)}
                </span>
                <span className="text-[9px] text-slate-500 dark:text-slate-400">
                  {new Date(exp.date).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', { day: 'numeric', month: 'short' })}
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>

    </div>
  );
};
