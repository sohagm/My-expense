import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  User, 
  DollarSign, 
  Lock, 
  Bell, 
  FileSpreadsheet, 
  Save, 
  Check, 
  KeyRound, 
  Fingerprint, 
  ShieldCheck, 
  Download, 
  Upload, 
  RefreshCw, 
  ExternalLink,
  Code,
  Sparkles,
  Smartphone,
  Building,
  Briefcase,
  Award,
  AlertTriangle,
  Clock,
  Search,
  CheckCircle,
  CheckCircle2,
  Layers,
  ChevronDown,
  X,
  LogOut,
  UserPlus,
  Palette,
  Eye,
  Sliders,
  Compass,
  LayoutDashboard
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserProfile, UserSettings } from '../types';
import { playSuccessSound } from '../services/storageService';
import { BANGLADESH_DESIGNATIONS_DATA, DesignationItem } from '../data/designationsData';
import { 
  NAV_ICON_PACKS, 
  NAV_TAB_ICON_OPTIONS, 
  ALL_NAV_ICONS_MAP, 
  NavIconPackPreset 
} from '../data/navIconOptions';
import { NavTab } from './BottomNavBar';

interface SettingsViewProps {
  profile: UserProfile;
  settings: UserSettings;
  onSaveProfile: (profile: UserProfile) => void;
  onSaveSettings: (settings: UserSettings) => void;
  onOpenSheetsModal: () => void;
  onExportData: () => void;
  onImportData: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onLogout?: () => void;
  isBn?: boolean;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  profile,
  settings,
  onSaveProfile,
  onSaveSettings,
  onOpenSheetsModal,
  onExportData,
  onImportData,
  onLogout,
  isBn = true,
}) => {
  // Active settings tab
  const [activeTab, setActiveTab] = useState<'salary' | 'profile' | 'icons' | 'security' | 'reminder' | 'sheets'>('salary');

  // Profile Form State
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [companyName, setCompanyName] = useState(profile.companyName || '');
  const [designation, setDesignation] = useState(profile.designation || '');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || '');
  const [isDesignationModalOpen, setIsDesignationModalOpen] = useState(false);
  const [designationSearchQuery, setDesignationSearchQuery] = useState('');
  const [selectedScheduleFilter, setSelectedScheduleFilter] = useState<string>('all');
  const [isCustomMode, setIsCustomMode] = useState(false);

  // Helper to find designation details
  const getDesignationMeta = (currentDesig: string) => {
    if (!currentDesig) return null;
    for (const cat of BANGLADESH_DESIGNATIONS_DATA) {
      for (const grade of cat.grades) {
        for (const item of grade.items) {
          if (
            item.nameBn === currentDesig ||
            item.nameEn === currentDesig ||
            currentDesig.includes(item.nameEn) ||
            currentDesig.includes(item.nameBn)
          ) {
            return {
              categoryTitle: isBn ? cat.categoryTitleBn : cat.categoryTitleEn,
              badge: isBn ? cat.badgeBn : cat.badgeEn,
              badgeColor: cat.badgeColor,
              gradeTitle: isBn ? grade.gradeTitleBn : grade.gradeTitleEn,
              matchedItem: item,
            };
          }
        }
      }
    }
    return null;
  };

  const designationMeta = getDesignationMeta(designation);

  // Salary & Rules Form State
  const [monthlySalary, setMonthlySalary] = useState(settings.monthlySalary.toString());
  const [dailySalaryBasis, setDailySalaryBasis] = useState<30 | 26 | 28>(settings.dailySalaryBasis || 30);
  const [standardDutyHours, setStandardDutyHours] = useState(settings.standardDutyHours.toString());
  const [overtimeRatePerHour, setOvertimeRatePerHour] = useState(settings.overtimeRatePerHour.toString());
  const [isAutoOtRate, setIsAutoOtRate] = useState(settings.isAutoOtRate);
  const [otMultiplier, setOtMultiplier] = useState(settings.otMultiplier.toString());
  const [nightShiftAllowance, setNightShiftAllowance] = useState(settings.nightShiftAllowance.toString());
  
  // Monthly Hazira Bonus Settings
  const [enableHaziraBonus, setEnableHaziraBonus] = useState(settings.enableHaziraBonus !== false);
  const [monthlyHaziraBonus, setMonthlyHaziraBonus] = useState(
    (settings.monthlyHaziraBonus !== undefined ? settings.monthlyHaziraBonus : (settings.haziraBonusPerDay ? settings.haziraBonusPerDay * 20 : 800)).toString()
  );
  const [haziraGraceMinutes, setHaziraGraceMinutes] = useState(
    (settings.haziraGraceMinutes !== undefined ? settings.haziraGraceMinutes : 5).toString()
  );
  const [maxAllowedLateDays, setMaxAllowedLateDays] = useState(
    (settings.maxAllowedLateDays !== undefined ? settings.maxAllowedLateDays : 2).toString()
  );
  const [maxAllowedAbsents, setMaxAllowedAbsents] = useState(
    (settings.maxAllowedAbsents !== undefined ? settings.maxAllowedAbsents : 0).toString()
  );
  const [dayShiftStartTime, setDayShiftStartTime] = useState(settings.dayShiftStartTime || '08:00');
  const [nightShiftStartTime, setNightShiftStartTime] = useState(settings.nightShiftStartTime || '20:00');

  const [monthlyBudgetLimit, setMonthlyBudgetLimit] = useState(settings.monthlyBudgetLimit.toString());

  // Security Form State
  const [pinCode, setPinCode] = useState(settings.pinCode || '1234');
  const [isPinLockEnabled, setIsPinLockEnabled] = useState(settings.isPinLockEnabled);
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(settings.isBiometricEnabled);

  // Reminder Form State
  const [dailyReminderEnabled, setDailyReminderEnabled] = useState(settings.dailyReminderEnabled);
  const [dailyReminderTime, setDailyReminderTime] = useState(settings.dailyReminderTime || '21:00');

  // Navigation Icon Packs State
  const [activeNavIconPack, setActiveNavIconPack] = useState(settings.activeNavIconPack || 'pack_lucide_3d_pro');
  const [navIcons, setNavIcons] = useState<Record<string, string>>(
    settings.navIcons || {
      dashboard: 'LayoutDashboard',
      duty: 'Clock',
      expense: 'Wallet',
      analytics: 'BarChart3',
      settings: 'Settings',
    }
  );

  // Quick live apply icon pack preset
  const handleSelectIconPack = (pack: NavIconPackPreset) => {
    setActiveNavIconPack(pack.id);
    const updatedIcons = { ...pack.iconKeys };
    setNavIcons(updatedIcons);
    onSaveSettings({
      ...settings,
      activeNavIconPack: pack.id,
      navIcons: updatedIcons,
    });
    playSuccessSound();
  };

  // Live apply single icon override
  const handleSelectIndividualIcon = (tabKey: NavTab, iconId: string) => {
    const updatedIcons = { ...navIcons, [tabKey]: iconId };
    setNavIcons(updatedIcons);
    onSaveSettings({
      ...settings,
      navIcons: updatedIcons,
    });
    playSuccessSound();
  };

  // Feedback Toast
  const [showToast, setShowToast] = useState(false);

  // Auto calculate hourly rate for preview
  const parsedSalary = parseFloat(monthlySalary) || 0;
  const parsedStdHours = parseFloat(standardDutyHours) || 8;
  const parsedBasis = dailySalaryBasis || 30;
  const computedHourly = (parsedSalary / parsedBasis / parsedStdHours) * (parseFloat(otMultiplier) || 1.5);

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();

    const updatedProfile: UserProfile = {
      ...profile,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      companyName: companyName.trim(),
      designation: designation.trim(),
      avatarUrl: avatarUrl.trim(),
    };

    const updatedSettings: UserSettings = {
      ...settings,
      monthlySalary: parseFloat(monthlySalary) || 0,
      dailySalaryBasis,
      standardDutyHours: parseFloat(standardDutyHours) || 8,
      overtimeRatePerHour: parseFloat(overtimeRatePerHour) || 0,
      isAutoOtRate,
      otMultiplier: parseFloat(otMultiplier) || 1.5,
      nightShiftAllowance: parseFloat(nightShiftAllowance) || 0,
      enableHaziraBonus,
      monthlyHaziraBonus: parseFloat(monthlyHaziraBonus) || 0,
      haziraGraceMinutes: parseInt(haziraGraceMinutes) >= 0 ? parseInt(haziraGraceMinutes) : 5,
      maxAllowedLateDays: parseInt(maxAllowedLateDays) >= 0 ? parseInt(maxAllowedLateDays) : 2,
      maxAllowedAbsents: parseInt(maxAllowedAbsents) >= 0 ? parseInt(maxAllowedAbsents) : 0,
      dayShiftStartTime: dayShiftStartTime || '08:00',
      nightShiftStartTime: nightShiftStartTime || '20:00',
      monthlyBudgetLimit: parseFloat(monthlyBudgetLimit) || 0,
      pinCode: pinCode.trim() || '1234',
      isPinLockEnabled,
      isBiometricEnabled,
      dailyReminderEnabled,
      dailyReminderTime,
      activeNavIconPack,
      navIcons,
    };

    onSaveProfile(updatedProfile);
    onSaveSettings(updatedSettings);

    playSuccessSound();
    confetti({ particleCount: 30, spread: 50, origin: { y: 0.8 } });
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Trigger test notification
  const handleTestReminder = () => {
    if ('Notification' in window) {
      Notification.requestPermission().then((permission) => {
        if (permission === 'granted') {
          new Notification('Duty & Expense Tracker Pro', {
            body: isBn ? 'ডিউটি ও আজকের খরচের হিসাব এন্ট্রি করার সময় হয়েছে!' : 'Time to record your duty & expenses!',
            icon: profile.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
          });
          playSuccessSound();
        } else {
          alert(isBn ? 'ব্রাউজার নোটিফিকেশন পারমিশন দেওয়া হয়নি।' : 'Browser notification permission not granted.');
        }
      });
    } else {
      alert(isBn ? 'এই ব্রাউজারে নোটিফিকেশন সাপোর্ট নেই।' : 'Notifications not supported on this browser.');
    }
  };

  return (
    <div className="space-y-4 pb-20 max-w-md mx-auto px-3.5 pt-2 animate-in fade-in duration-200">
      
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-emerald-500 text-slate-950 px-4 py-2 rounded-2xl shadow-xl font-bold text-xs flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
          <Check className="w-4 h-4" />
          {isBn ? 'সেটিংস সফলভাবে সেভ হয়েছে!' : 'Settings saved successfully!'}
        </div>
      )}

      {/* Header */}
      <div>
        <h2 className="text-base font-extrabold text-white flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-emerald-400" />
          {isBn ? 'প্রোফাইল ও কনফিগারেশন সেটিংস' : 'Profile & App Settings'}
        </h2>
        <p className="text-xs text-slate-400">
          {isBn ? 'বেতন, ওভারটাইম রেট, পিন লক ও ডাটাবেস কনফিগারেশন' : 'Salary, overtime rules, PIN lock & Sheets integration'}
        </p>
      </div>

      {/* Sub-Tabs Nav */}
      <div className="flex items-center gap-1 bg-[#0d1117] p-1 rounded-2xl border border-[#21262d] overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('salary')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'salary' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {isBn ? '💼 বেতন ও OT নিয়ম' : 'Salary & OT'}
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'profile' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {isBn ? '👤 প্রোফাইল' : 'Profile'}
        </button>

        <button
          onClick={() => setActiveTab('icons')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'icons' ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Palette className="w-3.5 h-3.5 text-emerald-300" />
          <span>{isBn ? '🎨 ৩ডি আইকন প্যাক' : '3D Icon Packs'}</span>
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'security' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {isBn ? '🔒 পিন ও লক' : 'Security'}
        </button>

        <button
          onClick={() => setActiveTab('reminder')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'reminder' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {isBn ? '⏰ রিমাইন্ডার' : 'Reminder'}
        </button>

        <button
          onClick={() => setActiveTab('sheets')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'sheets' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {isBn ? '☁️ গুগল শীট' : 'Google Sheets'}
        </button>
      </div>

      {/* Main Settings Form */}
      <form onSubmit={handleSaveAll} className="space-y-4">
        
        {/* TAB 1: Salary & Overtime Configuration */}
        {activeTab === 'salary' && (
          <div className="rounded-3xl bg-[#0d1117] border border-[#21262d] p-4 shadow-xl space-y-3.5 animate-in fade-in">
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-[#21262d]">
              <DollarSign className="w-4 h-4" />
              {isBn ? 'বেতন ও ওভারটাইম রেট কনফিগারেশন' : 'Salary & Overtime Configuration'}
            </span>

            {/* Monthly Basic Salary */}
            <div>
              <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                {isBn ? 'মাসিক মূল বেতন (Monthly Basic Salary - ৳)' : 'Monthly Basic Salary (৳)'}
              </label>
              <input
                type="number"
                value={monthlySalary}
                onChange={(e) => setMonthlySalary(e.target.value)}
                required
                className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2 text-sm font-bold text-emerald-400 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Daily Salary Basis & Standard Hours */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                  {isBn ? 'মাসের দিন ভিত্তি' : 'Salary Day Basis'}
                </label>
                <select
                  value={dailySalaryBasis}
                  onChange={(e) => setDailySalaryBasis(Number(e.target.value) as 30 | 26 | 28)}
                  className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-2 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value={30}>{isBn ? '৩০ দিন (স্ট্যান্ডার্ড)' : '30 Days'}</option>
                  <option value={26}>{isBn ? '২৬ দিন (কাজের দিন)' : '26 Days'}</option>
                  <option value={28}>{isBn ? '২৮ দিন' : '28 Days'}</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                  {isBn ? 'স্ট্যান্ডার্ড ডিউটি (ঘণ্টা)' : 'Standard Hours'}
                </label>
                <input
                  type="number"
                  value={standardDutyHours}
                  onChange={(e) => setStandardDutyHours(e.target.value)}
                  className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2 text-xs font-bold text-white text-center focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Overtime Rate Configuration */}
            <div className="p-3 rounded-2xl bg-[#161b22] border border-[#21262d] space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-white">
                  {isBn ? 'ওভারটাইম (OT) রেট নির্ধারণ:' : 'Overtime Rate Rule:'}
                </label>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAutoOtRate}
                    onChange={(e) => setIsAutoOtRate(e.target.checked)}
                    className="w-3.5 h-3.5 text-blue-500 rounded"
                  />
                  <span>{isBn ? 'স্বয়ংক্রিয় বেসিক ফর্মুলা' : 'Auto Calculate'}</span>
                </label>
              </div>

              {isAutoOtRate ? (
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">{isBn ? 'OT গুণক (Multiplier):' : 'OT Multiplier:'}</span>
                    <select
                      value={otMultiplier}
                      onChange={(e) => setOtMultiplier(e.target.value)}
                      className="bg-[#0d1117] border border-[#21262d] rounded-xl px-2 py-1 text-xs text-white"
                    >
                      <option value="1.0">1.0x (1 গুণ)</option>
                      <option value="1.5">1.5x (দেড় গুণ)</option>
                      <option value="2.0">2.0x (দ্বিগুণ)</option>
                    </select>
                  </div>
                  <p className="text-[11px] text-blue-400 bg-blue-500/10 p-2 rounded-xl border border-blue-500/20">
                    💡 {isBn ? `হিসাব: (${monthlySalary} ÷ ${dailySalaryBasis} ÷ ${standardDutyHours}) × ${otMultiplier} = ৳${computedHourly.toFixed(2)} / ঘণ্টা` : `Rate: ৳${computedHourly.toFixed(2)}/hr`}
                  </p>
                </div>
              ) : (
                <div>
                  <label className="text-[11px] text-slate-400 mb-1 block">
                    {isBn ? 'নির্দিষ্ট প্রতি ঘণ্টা OT রেট (৳/ঘণ্টা)' : 'Fixed Hourly Rate (৳/hr)'}
                  </label>
                  <input
                    type="number"
                    value={overtimeRatePerHour}
                    onChange={(e) => setOvertimeRatePerHour(e.target.value)}
                    className="w-full bg-[#0d1117] border border-[#21262d] rounded-xl px-3 py-2 text-xs font-bold text-blue-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
              )}
            </div>

            {/* Night Shift Allowance */}
            <div>
              <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                {isBn ? 'নাইট শিফট বিশেষ ভাতা (৳/রাত)' : 'Night Shift Allowance (৳/night)'}
              </label>
              <input
                type="number"
                value={nightShiftAllowance}
                onChange={(e) => setNightShiftAllowance(e.target.value)}
                className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2 text-xs font-bold text-purple-400 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Monthly Hazira (Attendance) Bonus & Late Policy */}
            <div className="p-3.5 rounded-2xl bg-[#161b22] border border-amber-500/30 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#21262d]">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                    <Award className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block">
                      {isBn ? 'মাসিক হাজিরা বোনাস ও লেট নীতি' : 'Monthly Hazira Bonus & Late Policy'}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {isBn ? 'হাজিরা বোনাস মাসিক ভিত্তিতে হিসাব হয়' : 'Calculated on monthly attendance criteria'}
                    </span>
                  </div>
                </div>

                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enableHaziraBonus}
                    onChange={(e) => setEnableHaziraBonus(e.target.checked)}
                    className="w-4 h-4 text-amber-500 rounded bg-[#0d1117] border-[#30363d] focus:ring-amber-500"
                  />
                  <span className="text-xs font-bold text-amber-400">{isBn ? 'সক্রিয়' : 'Active'}</span>
                </label>
              </div>

              {enableHaziraBonus && (
                <div className="space-y-3 animate-in fade-in">
                  {/* Monthly Bonus Amount */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                      {isBn ? 'মাসিক হাজিরা বোনাস পরিমাণ (Monthly Hazira Bonus - ৳)' : 'Monthly Attendance Bonus (৳)'}
                    </label>
                    <input
                      type="number"
                      value={monthlyHaziraBonus}
                      onChange={(e) => setMonthlyHaziraBonus(e.target.value)}
                      required={enableHaziraBonus}
                      className="w-full bg-[#0d1117] border border-[#21262d] rounded-xl px-3 py-2 text-sm font-black text-amber-400 focus:outline-none focus:border-amber-500"
                      placeholder="e.g. 800"
                    />
                  </div>

                  {/* Scheduled In-Times for Day and Night Shifts */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] font-semibold text-slate-400 mb-1 block flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-400" />
                        {isBn ? 'ডে শিফট নির্ধারিত ইন-টাইম' : 'Day Shift In-Time'}
                      </label>
                      <input
                        type="time"
                        value={dayShiftStartTime}
                        onChange={(e) => setDayShiftStartTime(e.target.value)}
                        className="w-full bg-[#0d1117] border border-[#21262d] rounded-xl px-2.5 py-1.5 text-xs font-bold text-white text-center focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-400 mb-1 block flex items-center gap-1">
                        <Clock className="w-3 h-3 text-purple-400" />
                        {isBn ? 'নাইট শিফট নির্ধারিত ইন-টাইম' : 'Night Shift In-Time'}
                      </label>
                      <input
                        type="time"
                        value={nightShiftStartTime}
                        onChange={(e) => setNightShiftStartTime(e.target.value)}
                        className="w-full bg-[#0d1117] border border-[#21262d] rounded-xl px-2.5 py-1.5 text-xs font-bold text-white text-center focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  {/* Grace Minutes & Max Allowed Late & Max Allowed Absents */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                      <label className="text-[10px] font-semibold text-slate-400 mb-1 block">
                        {isBn ? 'লেট গ্রেস টাইম' : 'Grace Time'}
                      </label>
                      <div className="flex items-center justify-center bg-[#0d1117] border border-[#21262d] rounded-xl px-1.5 py-1.5">
                        <input
                          type="number"
                          value={haziraGraceMinutes}
                          onChange={(e) => setHaziraGraceMinutes(e.target.value)}
                          className="w-full bg-transparent text-xs font-bold text-amber-400 text-center focus:outline-none"
                        />
                        <span className="text-[10px] text-slate-500 ml-0.5">{isBn ? 'মি.' : 'min'}</span>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-400 mb-1 block">
                        {isBn ? 'সর্বোচ্চ লেট দিন' : 'Max Late Days'}
                      </label>
                      <div className="flex items-center justify-center bg-[#0d1117] border border-[#21262d] rounded-xl px-1.5 py-1.5">
                        <input
                          type="number"
                          value={maxAllowedLateDays}
                          onChange={(e) => setMaxAllowedLateDays(e.target.value)}
                          className="w-full bg-transparent text-xs font-bold text-amber-400 text-center focus:outline-none"
                        />
                        <span className="text-[10px] text-slate-500 ml-0.5">{isBn ? 'দিন' : 'd'}</span>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-400 mb-1 block">
                        {isBn ? 'সর্বোচ্চ অনুপস্থিতি' : 'Max Absents'}
                      </label>
                      <div className="flex items-center justify-center bg-[#0d1117] border border-[#21262d] rounded-xl px-1.5 py-1.5">
                        <input
                          type="number"
                          value={maxAllowedAbsents}
                          onChange={(e) => setMaxAllowedAbsents(e.target.value)}
                          className="w-full bg-transparent text-xs font-bold text-amber-400 text-center focus:outline-none"
                        />
                        <span className="text-[10px] text-slate-500 ml-0.5">{isBn ? 'দিন' : 'd'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Explanatory Rule Box */}
                  <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-200/90 space-y-1">
                    <span className="font-bold flex items-center gap-1 text-amber-300">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {isBn ? 'হাজিরা বোনাস কাটার নিয়মাবলী:' : 'Bonus Deduction Criteria:'}
                    </span>
                    <p className="leading-relaxed">
                      {isBn 
                        ? `১) মাসে ${parseInt(maxAllowedAbsents) + 1} দিন বা তার বেশি অনুপস্থিত থাকলে বোনাস কাটা যাবে (৳০)।` 
                        : `1) Absent for ${parseInt(maxAllowedAbsents) + 1}+ days will deduct the full bonus.`}
                    </p>
                    <p className="leading-relaxed">
                      {isBn 
                        ? `২) নির্ধারিত সময়ের ${haziraGraceMinutes} মিনিট বা তার বেশি দেরিতে মোট ${parseInt(maxAllowedLateDays) + 1} দিন আসলে হাজিরা বোনাস কাটা যাবে (৳০)।` 
                        : `2) Arriving ${haziraGraceMinutes}+ mins late for ${parseInt(maxAllowedLateDays) + 1}+ days will deduct the bonus.`}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Monthly Budget Limit */}
            <div>
              <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                {isBn ? 'মাসিক খরচ বাজেট সীমা (Monthly Budget Limit - ৳)' : 'Monthly Budget Limit (৳)'}
              </label>
              <input
                type="number"
                value={monthlyBudgetLimit}
                onChange={(e) => setMonthlyBudgetLimit(e.target.value)}
                className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2 text-xs font-bold text-rose-400 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        )}

        {/* TAB 2: User Profile Settings */}
        {activeTab === 'profile' && (
          <div className="rounded-3xl bg-[#0d1117] border border-[#21262d] p-4 shadow-xl space-y-3.5 animate-in fade-in">
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-[#21262d]">
              <User className="w-4 h-4" />
              {isBn ? 'ইউজার প্রোফাইল বিবরণ' : 'User Profile Details'}
            </span>

            {/* Avatar Preview */}
            <div className="flex items-center gap-3 p-2 bg-[#161b22] rounded-2xl border border-[#21262d]">
              <img
                src={avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                alt={name}
                className="w-12 h-12 rounded-2xl object-cover border-2 border-blue-500"
              />
              <div className="flex-1">
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder={isBn ? 'প্রোফাইল ছবির লিংক (URL)...' : 'Avatar image URL...'}
                  className="w-full bg-[#0d1117] border border-[#21262d] rounded-xl px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                {isBn ? 'আপনার পুরো নাম' : 'Full Name'}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                  {isBn ? 'মোবাইল নম্বর' : 'Phone Number'}
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                  {isBn ? 'ইমেইল অ্যাড্রেস' : 'Email Address'}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-semibold text-slate-300">
                  {isBn ? 'কোম্পানি / কারখানা নাম' : 'Company / Factory Name'}
                </label>
              </div>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Prime Apparels Ltd."
                className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Categorized Designation (তফসিল ক ও তফসিল খ) */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-amber-400" />
                  {isBn ? 'পদবী নির্বাচন (তফসিল ‘ক’ ও ‘খ’ সহ)' : 'Designation (Schedule A & B)'}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setDesignationSearchQuery('');
                    setSelectedScheduleFilter('all');
                    setIsDesignationModalOpen(true);
                  }}
                  className="text-[11px] text-blue-400 hover:text-blue-300 font-bold flex items-center gap-1 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-xl transition-all"
                >
                  <Search className="w-3 h-3" />
                  {isBn ? 'ব্রাউজ ও সার্চ' : 'Browse & Search'}
                </button>
              </div>

              {/* Categorized Dropdown Selector */}
              <div className="relative">
                <select
                  value={isCustomMode ? 'CUSTOM_INPUT' : designation}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'CUSTOM_INPUT') {
                      setIsCustomMode(true);
                    } else {
                      setIsCustomMode(false);
                      setDesignation(val);
                    }
                  }}
                  className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 cursor-pointer font-medium"
                >
                  <option value="" disabled>
                    {isBn ? '-- পদবী নির্বাচন করুন --' : '-- Select Designation --'}
                  </option>
                  
                  {BANGLADESH_DESIGNATIONS_DATA.map((cat) => (
                    <optgroup
                      key={cat.categoryId}
                      label={`=== ${isBn ? cat.categoryTitleBn : cat.categoryTitleEn} ===`}
                      className="bg-[#0d1117] text-amber-400 font-bold py-1"
                    >
                      {cat.grades.map((grade) => (
                        <React.Fragment key={grade.gradeId}>
                          <option
                            disabled
                            value=""
                            className="bg-[#161b22] text-slate-400 font-semibold text-[11px]"
                          >
                            ── {isBn ? grade.gradeTitleBn : grade.gradeTitleEn} ──
                          </option>
                          {grade.items.map((item) => {
                            const optionValue = isBn ? item.nameBn : item.nameEn;
                            return (
                              <option
                                key={item.id}
                                value={optionValue}
                                className="bg-[#0d1117] text-white py-1 pl-4"
                              >
                                &nbsp;&nbsp;• {isBn ? item.nameBn : item.nameEn}
                              </option>
                            );
                          })}
                        </React.Fragment>
                      ))}
                    </optgroup>
                  ))}

                  <optgroup label={`=== ${isBn ? 'অন্যান্য / কাস্টম' : 'Custom / Other'} ===`} className="bg-[#0d1117] text-purple-400 font-bold">
                    <option value="CUSTOM_INPUT" className="bg-[#0d1117] text-purple-300 font-bold">
                      ✍️ {isBn ? 'অন্যান্য (নিজস্ব পদবী লিখুন...)' : 'Other (Type Custom Designation...)'}
                    </option>
                  </optgroup>
                </select>
              </div>

              {/* Custom Input Field if enabled */}
              {isCustomMode && (
                <div className="animate-in fade-in space-y-1">
                  <input
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder={isBn ? 'আপনার পদবী লিখুন (e.g. সিনিয়র সুপারভাইজার)...' : 'Enter your custom designation...'}
                    className="w-full bg-[#0d1117] border border-purple-500/50 rounded-2xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 font-medium"
                    autoFocus
                  />
                  <p className="text-[10px] text-purple-400">
                    {isBn ? '✍️ কাস্টম পদবী মোড সক্রিয়।' : '✍️ Custom designation mode active.'}
                  </p>
                </div>
              )}

              {/* Detected Badge & Meta Info */}
              {designationMeta && (
                <div className="p-2.5 rounded-2xl bg-[#161b22] border border-[#21262d] flex items-center justify-between text-xs animate-in fade-in">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-slate-400 block font-medium">
                      {designationMeta.categoryTitle}
                    </span>
                    <span className="text-xs font-bold text-slate-200 block">
                      {designationMeta.gradeTitle}
                    </span>
                  </div>
                  <span className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold border ${designationMeta.badgeColor}`}>
                    {designationMeta.badge}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: 3D Icon Packs & Custom Navigation Gallery */}
        {activeTab === 'icons' && (
          <div className="rounded-3xl bg-[#0d1117] border border-[#21262d] p-4 shadow-xl space-y-4 animate-in fade-in">
            {/* Section Header */}
            <div className="pb-3 border-b border-[#21262d] flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <Palette className="w-4 h-4" />
                {isBn ? 'বটম নেভিগেশন ৩ডি আইকন প্যাক গ্যালারি' : 'Bottom Navigation 3D Icon Packs Gallery'}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-extrabold text-emerald-400">
                LIVE 3D
              </span>
            </div>

            {/* Explanatory Banner */}
            <p className="text-xs text-slate-300 leading-relaxed bg-[#161b22] p-3 rounded-2xl border border-[#21262d]">
              {isBn 
                ? '✨ যেকোনো আইকন প্যাক সিলেক্ট করলে তা সাথে সাথে লাইভ বটম বারে পরিবর্তিত হবে। আপনি প্রতিটি বাটন পৃথকভাবেও পরিবর্তন করতে পারবেন।' 
                : '✨ Select any icon pack preset below to immediately see and apply physical 3D transformations to your Bottom Navigation bar.'}
            </p>

            {/* LIVE 3D PREVIEW BAR */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-blue-400" />
                  {isBn ? 'লাইভ ৩ডি প্রিভিউ (Live 3D Preview)' : 'Live 3D Physical Preview'}
                </span>
                <span className="text-[10px] text-emerald-400 font-semibold">
                  {isBn ? '● রিয়েলটাইম সক্রিয়' : '● Real-time Active'}
                </span>
              </div>

              {/* Simulated 3D Physical Bottom Bar Preview */}
              <div className="p-3 bg-gradient-to-b from-[#161b22] to-[#0a0d12] border border-[#21262d] rounded-2xl shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)] [perspective:1000px] overflow-hidden">
                <div className="flex items-center justify-around [transform-style:preserve-3d]">
                  {(['dashboard', 'duty', 'expense', 'analytics', 'settings'] as NavTab[]).map((tabKey, idx) => {
                    const iconKey = navIcons[tabKey] || 'LayoutDashboard';
                    const IconComp = ALL_NAV_ICONS_MAP[iconKey] || LayoutDashboard;
                    const isTabHighlighted = idx === 0; // highlight first for demo

                    const labelsBn: Record<NavTab, string> = {
                      dashboard: 'হোম',
                      duty: 'ডিউটি',
                      expense: 'খরচ',
                      analytics: 'হিসাব',
                      settings: 'সেটিংস',
                    };

                    const gradients: Record<NavTab, string> = {
                      dashboard: 'from-emerald-400 via-teal-500 to-cyan-600',
                      duty: 'from-blue-400 via-indigo-500 to-blue-600',
                      expense: 'from-amber-400 via-orange-500 to-rose-500',
                      analytics: 'from-purple-400 via-fuchsia-500 to-indigo-600',
                      settings: 'from-cyan-400 via-sky-500 to-blue-600',
                    };

                    return (
                      <div 
                        key={tabKey} 
                        className={`flex flex-col items-center justify-center transition-all ${
                          isTabHighlighted 
                            ? '-translate-y-1 scale-105 [transform:rotateX(6deg)_translateZ(6px)]' 
                            : 'hover:-translate-y-0.5'
                        }`}
                      >
                        <div 
                          className={`w-9 h-9 rounded-2xl flex items-center justify-center relative shadow-[0_6px_12px_rgba(0,0,0,0.5)] ${
                            isTabHighlighted 
                              ? 'border border-emerald-400/40 shadow-[0_6px_14px_rgba(16,185,129,0.4)]' 
                              : 'bg-[#1c2128] border border-[#30363d]'
                          }`}
                        >
                          {isTabHighlighted ? (
                            <div className={`absolute inset-0 rounded-2xl bg-gradient-to-b ${gradients[tabKey]} opacity-95 overflow-hidden flex items-center justify-center`}>
                              <div className="absolute inset-x-1 top-0.5 h-2.5 bg-gradient-to-b from-white/50 to-transparent rounded-t-xl"></div>
                              <IconComp className="relative z-10 w-4 h-4 text-slate-950 stroke-[2.75]" />
                            </div>
                          ) : (
                            <IconComp className="w-4 h-4 text-slate-300 stroke-[2]" />
                          )}
                        </div>
                        <span className={`text-[9px] mt-1 font-semibold ${isTabHighlighted ? 'text-white' : 'text-slate-400'}`}>
                          {labelsBn[tabKey]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* CURATED ICON PACKS GALLERY LIST */}
            <div className="space-y-2.5 pt-2">
              <span className="text-[11px] font-bold text-slate-300 block">
                {isBn ? '📦 প্রস্তুত আইকন প্যাকসমূহ (Select Curated Pack):' : '📦 Curated 3D Icon Packs:'}
              </span>

              <div className="space-y-2.5">
                {NAV_ICON_PACKS.map((pack) => {
                  const isSelected = activeNavIconPack === pack.id;

                  return (
                    <div
                      key={pack.id}
                      onClick={() => handleSelectIconPack(pack)}
                      className={`p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer text-left select-none relative overflow-hidden group ${
                        isSelected
                          ? 'bg-[#161b22] border-emerald-500/70 shadow-[0_0_20px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500/50'
                          : 'bg-[#12161c] border-[#21262d] hover:border-slate-600 hover:bg-[#161b22]'
                      }`}
                    >
                      {/* Top bar with pack badge & title */}
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold text-white group-hover:text-emerald-300 transition-colors">
                              {isBn ? pack.nameBn : pack.nameEn}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-[#21262d] text-[9px] font-black text-slate-300 border border-[#30363d]">
                              {pack.badge}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {isBn ? pack.descriptionBn : pack.descriptionEn}
                          </p>
                        </div>

                        {/* Selected Checkmark Indicator */}
                        <div className="flex-shrink-0 pt-0.5">
                          {isSelected ? (
                            <div className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shadow-md">
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </div>
                          ) : (
                            <div className="w-5 h-5 rounded-full border border-slate-600 group-hover:border-slate-400 flex items-center justify-center">
                              <div className="w-2 h-2 rounded-full bg-transparent group-hover:bg-slate-500/50"></div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Horizontal 5-Icon Preview strip in 3D boxes */}
                      <div className="flex items-center justify-between gap-1.5 p-2 bg-[#0d1117]/80 rounded-xl border border-[#21262d]">
                        {(['dashboard', 'duty', 'expense', 'analytics', 'settings'] as NavTab[]).map((tabKey) => {
                          const IconComponent = pack.previewIcons[tabKey];
                          const tabLabelsBn: Record<NavTab, string> = {
                            dashboard: 'হোম',
                            duty: 'ডিউটি',
                            expense: 'খরচ',
                            analytics: 'হিসাব',
                            settings: 'সেটিংস',
                          };

                          return (
                            <div key={tabKey} className="flex-1 flex flex-col items-center gap-1">
                              <div className={`w-8 h-8 rounded-xl flex items-center justify-center border shadow-sm transition-transform ${
                                isSelected 
                                  ? 'bg-gradient-to-b from-slate-700 to-slate-900 border-emerald-500/40 text-emerald-300' 
                                  : 'bg-[#161b22] border-[#21262d] text-slate-300 group-hover:border-slate-500'
                              }`}>
                                <IconComponent className="w-4 h-4" />
                              </div>
                              <span className="text-[8px] text-slate-400 font-medium truncate max-w-full">
                                {tabLabelsBn[tabKey]}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* INDIVIDUAL CUSTOM ICON SELECTORS */}
            <div className="space-y-3 pt-3 border-t border-[#21262d]">
              <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-indigo-400" />
                {isBn ? '⚙️ বাটন ভিত্তিক আইকন কাস্টমাইজেশন (Single Button Override):' : '⚙️ Custom Button-by-Button Override:'}
              </span>

              {(['dashboard', 'duty', 'expense', 'analytics', 'settings'] as NavTab[]).map((tabKey) => {
                const tabTitlesBn: Record<NavTab, string> = {
                  dashboard: 'হোম বাটন (Home / Dashboard)',
                  duty: 'ডিউটি ও ওটি বাটন (Duty & OT)',
                  expense: 'দৈনিক খরচ বাটন (Daily Expenses)',
                  analytics: 'হিসাব ও রিপোর্ট বাটন (Analytics & Report)',
                  settings: 'সেটিংস বাটন (App Settings)',
                };

                const currentSelectedIcon = navIcons[tabKey];
                const availableOptions = NAV_TAB_ICON_OPTIONS[tabKey] || [];

                return (
                  <div key={tabKey} className="p-3 bg-[#161b22] border border-[#21262d] rounded-2xl space-y-2">
                    <span className="text-[11px] font-bold text-slate-200 block">
                      {tabTitlesBn[tabKey]}
                    </span>

                    <div className="grid grid-cols-3 gap-1.5">
                      {availableOptions.map((opt) => {
                        const IconChoice = opt.icon;
                        const isChosen = currentSelectedIcon === opt.id;

                        return (
                          <button
                            type="button"
                            key={opt.id}
                            onClick={() => handleSelectIndividualIcon(tabKey, opt.id)}
                            className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all text-center cursor-pointer ${
                              isChosen
                                ? 'bg-blue-600/20 border-blue-500 text-blue-300 font-bold shadow-sm'
                                : 'bg-[#0d1117] border-[#21262d] text-slate-400 hover:text-slate-200 hover:border-slate-500'
                            }`}
                          >
                            <IconChoice className={`w-4 h-4 ${isChosen ? 'text-blue-400' : 'text-slate-300'}`} />
                            <span className="text-[9px] leading-tight line-clamp-1">
                              {isBn ? opt.nameBn : opt.nameEn}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: App Lock & Security Settings */}
        {activeTab === 'security' && (
          <div className="rounded-3xl bg-[#0d1117] border border-[#21262d] p-4 shadow-xl space-y-3.5 animate-in fade-in">
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-[#21262d]">
              <ShieldCheck className="w-4 h-4" />
              {isBn ? 'অ্যাপ নিরাপত্তা ও পিন লক সেটিংস' : 'App Security & PIN Lock'}
            </span>

            {/* PIN Lock Toggle */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-[#161b22] border border-[#21262d]">
              <div>
                <span className="text-xs font-bold text-white block">
                  {isBn ? '৪-সংখ্যার পিন লক সক্রিয় করুন' : 'Enable 4-Digit PIN Lock'}
                </span>
                <span className="text-[10px] text-slate-400">
                  {isBn ? 'অ্যাপ খুললে প্রতিবার পিন দিতে হবে' : 'Require PIN on app start'}
                </span>
              </div>
              <input
                type="checkbox"
                checked={isPinLockEnabled}
                onChange={(e) => setIsPinLockEnabled(e.target.checked)}
                className="w-5 h-5 text-blue-500 rounded bg-[#0d1117]"
              />
            </div>

            {/* 4 Digit PIN Input */}
            <div>
              <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                {isBn ? 'আপনার ৪-সংখ্যার গোপন পিন কোড' : 'Set 4-Digit Security PIN'}
              </label>
              <input
                type="password"
                maxLength={4}
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                placeholder="1234"
                className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-4 py-2.5 text-center text-lg font-mono tracking-widest text-emerald-400 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Biometric Unlock Toggle */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-[#161b22] border border-[#21262d]">
              <div className="flex items-center gap-2.5">
                <Fingerprint className="w-5 h-5 text-blue-400" />
                <div>
                  <span className="text-xs font-bold text-white block">
                    {isBn ? 'বায়োমেট্রিক / ফিঙ্গারপ্রিন্ট আনলক' : 'Biometric Fingerprint Unlock'}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {isBn ? 'দ্রুত ফিঙ্গারপ্রিন্ট দিয়ে আনলক করুন' : 'Quick touch unlock'}
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isBiometricEnabled}
                onChange={(e) => setIsBiometricEnabled(e.target.checked)}
                className="w-5 h-5 text-blue-500 rounded bg-[#0d1117]"
              />
            </div>
          </div>
        )}

        {/* TAB 4: Daily Reminder Notification */}
        {activeTab === 'reminder' && (
          <div className="rounded-3xl bg-[#0d1117] border border-[#21262d] p-4 shadow-xl space-y-3.5 animate-in fade-in">
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-[#21262d]">
              <Bell className="w-4 h-4" />
              {isBn ? 'দৈনিক রিমাইন্ডার অ্যালার্ট' : 'Daily Reminder Notification'}
            </span>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-[#161b22] border border-[#21262d]">
              <div>
                <span className="text-xs font-bold text-white block">
                  {isBn ? 'প্রতিদিনের রিমাইন্ডার চালু রাখুন' : 'Daily Reminder Alert'}
                </span>
                <span className="text-[10px] text-slate-400">
                  {isBn ? 'ডিউটি ও খরচ এন্ট্রি মনে করিয়ে দেবে' : 'Alerts you to log duties & expenses'}
                </span>
              </div>
              <input
                type="checkbox"
                checked={dailyReminderEnabled}
                onChange={(e) => setDailyReminderEnabled(e.target.checked)}
                className="w-5 h-5 text-blue-500 rounded bg-[#0d1117]"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                {isBn ? 'রিমাইন্ডারের নির্ধারিত সময়' : 'Reminder Time'}
              </label>
              <input
                type="time"
                value={dailyReminderTime}
                onChange={(e) => setDailyReminderTime(e.target.value)}
                className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2 text-sm font-bold text-white text-center focus:outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="button"
              onClick={handleTestReminder}
              className="w-full py-2.5 rounded-2xl bg-[#161b22] hover:bg-[#1c2128] border border-[#21262d] text-xs font-semibold text-blue-400 flex items-center justify-center gap-2"
            >
              <Bell className="w-3.5 h-3.5" />
              {isBn ? 'টেস্ট নোটিফিকেশন পাঠান' : 'Test Notification'}
            </button>
          </div>
        )}

        {/* TAB 5: Google Sheets Integration & Data Backup */}
        {activeTab === 'sheets' && (
          <div className="rounded-3xl bg-[#0d1117] border border-[#21262d] p-4 shadow-xl space-y-3.5 animate-in fade-in">
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-[#21262d]">
              <FileSpreadsheet className="w-4 h-4" />
              {isBn ? 'গুগল শীট ও ব্যাকআপ সেটিংস' : 'Google Sheets & Backup'}
            </span>

            <div className="p-3 bg-blue-500/10 rounded-2xl border border-blue-500/30 text-xs space-y-2">
              <p className="text-blue-200">
                {isBn
                  ? 'গুগল শীট ও Apps Script এর মাধ্যমে ব্যাকএন্ড ডাটাবেস সম্পূর্ণ বিনামূল্যে স্বয়ংক্রিয়ভাবে সিঙ্ক করুন।'
                  : 'Free automated live sync with Google Sheets via Google Apps Script.'}
              </p>
              <button
                type="button"
                onClick={onOpenSheetsModal}
                className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow"
              >
                <Code className="w-4 h-4" />
                {isBn ? 'Apps Script কোড ও সেটআপ গাইড' : 'Open Apps Script Code Setup'}
              </button>
            </div>

            {/* Manual JSON Export / Import */}
            <div className="pt-2 border-t border-[#21262d] space-y-2">
              <label className="text-xs font-bold text-white block">
                {isBn ? 'ম্যানুয়াল ব্যাকআপ ও রিস্টোর (JSON):' : 'Offline Backup & Restore:'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onExportData}
                  className="py-2.5 rounded-2xl bg-[#161b22] border border-[#21262d] hover:bg-[#1c2128] text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-blue-400" />
                  {isBn ? 'ডাটা ডাউনলোড' : 'Export JSON'}
                </button>

                <label className="py-2.5 rounded-2xl bg-[#161b22] border border-[#21262d] hover:bg-[#1c2128] text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer text-center">
                  <Upload className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{isBn ? 'ডাটা আপলোড' : 'Import JSON'}</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={onImportData}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Save Settings Button */}
        <button
          type="submit"
          id="settings-save-all-btn"
          className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-[0.98] text-white font-black rounded-2xl text-xs tracking-wide shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4 stroke-[3]" />
          {isBn ? 'সেটিংস সংরক্ষণ করুন (Save Settings)' : 'Save All Settings'}
        </button>

        {/* Account Logout & Switch Section */}
        {onLogout && (
          <div className="pt-2 border-t border-[#21262d] flex items-center justify-between">
            <div className="text-[11px] text-slate-400">
              <span className="block font-medium text-slate-300">
                {profile.email}
              </span>
              <span>{isBn ? 'সক্রিয় অ্যাকাউন্ট' : 'Active Account'}</span>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              {isBn ? 'অ্যাকাউন্ট লগআউট' : 'Sign Out'}
            </button>
          </div>
        )}

      </form>

      {/* Designation Search & Selection Modal */}
      {isDesignationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#0d1117] border border-[#21262d] rounded-3xl w-full max-w-md max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            
            {/* Modal Header */}
            <div className="p-4 border-b border-[#21262d] flex items-center justify-between bg-[#161b22]/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white">
                    {isBn ? 'পদবী নির্বাচন (তফসিল ‘ক’ ও ‘খ’)' : 'Select Official Designation'}
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    {isBn ? 'গার্মেন্টস ও শিল্প কারখানার অফিশিয়াল পদবী তালিকা' : 'Official RMG & Industrial Gazette list'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsDesignationModalOpen(false)}
                className="p-1.5 rounded-xl bg-[#21262d] text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search Bar */}
            <div className="p-3 border-b border-[#21262d] bg-[#0d1117] space-y-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={designationSearchQuery}
                  onChange={(e) => setDesignationSearchQuery(e.target.value)}
                  placeholder={isBn ? 'পদবীর নাম বা কীওয়ার্ড খুঁজুন (যেমন: অপারেটর, সুপারভাইজার)...' : 'Search designation or keyword...'}
                  className="w-full bg-[#161b22] border border-[#21262d] rounded-xl pl-9 pr-8 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  autoFocus
                />
                {designationSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setDesignationSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Schedule Category Filter Tabs */}
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
                <button
                  type="button"
                  onClick={() => setSelectedScheduleFilter('all')}
                  className={`px-2.5 py-1 rounded-xl text-[10px] font-bold whitespace-nowrap transition-all ${
                    selectedScheduleFilter === 'all'
                      ? 'bg-blue-600 text-white shadow'
                      : 'bg-[#161b22] text-slate-400 hover:text-slate-200 border border-[#21262d]'
                  }`}
                >
                  {isBn ? 'সবগুলো' : 'All'}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedScheduleFilter('schedule-ka')}
                  className={`px-2.5 py-1 rounded-xl text-[10px] font-bold whitespace-nowrap transition-all ${
                    selectedScheduleFilter === 'schedule-ka'
                      ? 'bg-amber-500 text-slate-950 shadow'
                      : 'bg-[#161b22] text-slate-400 hover:text-slate-200 border border-[#21262d]'
                  }`}
                >
                  {isBn ? 'তফসিল ‘ক’ (উৎপাদন)' : 'Schedule A (Production)'}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedScheduleFilter('schedule-kha')}
                  className={`px-2.5 py-1 rounded-xl text-[10px] font-bold whitespace-nowrap transition-all ${
                    selectedScheduleFilter === 'schedule-kha'
                      ? 'bg-indigo-600 text-white shadow'
                      : 'bg-[#161b22] text-slate-400 hover:text-slate-200 border border-[#21262d]'
                  }`}
                >
                  {isBn ? 'তফসিল ‘খ’ (কর্মকর্তা)' : 'Schedule B (Staff)'}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedScheduleFilter('general-industrial')}
                  className={`px-2.5 py-1 rounded-xl text-[10px] font-bold whitespace-nowrap transition-all ${
                    selectedScheduleFilter === 'general-industrial'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'bg-[#161b22] text-slate-400 hover:text-slate-200 border border-[#21262d]'
                  }`}
                >
                  {isBn ? 'অন্যান্য শিল্প' : 'Other Industrial'}
                </button>
              </div>
            </div>

            {/* Designations List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-4 max-h-[50vh]">
              {BANGLADESH_DESIGNATIONS_DATA
                .filter((cat) => selectedScheduleFilter === 'all' || cat.categoryId === selectedScheduleFilter)
                .map((cat) => {
                  // Filter grades and items matching search
                  const matchedGrades = cat.grades.map((grade) => {
                    const matchedItems = grade.items.filter((item) => {
                      if (!designationSearchQuery.trim()) return true;
                      const q = designationSearchQuery.toLowerCase();
                      return (
                        item.nameBn.toLowerCase().includes(q) ||
                        item.nameEn.toLowerCase().includes(q) ||
                        grade.gradeTitleBn.toLowerCase().includes(q) ||
                        grade.gradeTitleEn.toLowerCase().includes(q)
                      );
                    });
                    return { ...grade, items: matchedItems };
                  }).filter((g) => g.items.length > 0);

                  if (matchedGrades.length === 0) return null;

                  return (
                    <div key={cat.categoryId} className="space-y-2.5">
                      <div className="flex items-center justify-between sticky top-0 bg-[#0d1117]/95 backdrop-blur py-1 z-10">
                        <span className="text-[11px] font-extrabold text-white flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5 text-blue-400" />
                          {isBn ? cat.categoryTitleBn : cat.categoryTitleEn}
                        </span>
                        <span className={`px-2 py-0.5 rounded-lg text-[9px] font-bold border ${cat.badgeColor}`}>
                          {isBn ? cat.badgeBn : cat.badgeEn}
                        </span>
                      </div>

                      {matchedGrades.map((grade) => (
                        <div key={grade.gradeId} className="space-y-1 pl-1">
                          <span className="text-[10px] font-semibold text-slate-400 block pb-0.5 border-b border-[#21262d]">
                            {isBn ? grade.gradeTitleBn : grade.gradeTitleEn}
                          </span>

                          <div className="grid grid-cols-1 gap-1 pt-1">
                            {grade.items.map((item) => {
                              const itemText = isBn ? item.nameBn : item.nameEn;
                              const isSelected = designation === itemText || designation === item.nameEn || designation === item.nameBn;

                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => {
                                    setDesignation(itemText);
                                    setIsCustomMode(false);
                                    setIsDesignationModalOpen(false);
                                  }}
                                  className={`p-2 rounded-xl text-left text-xs transition-all flex items-center justify-between border ${
                                    isSelected
                                      ? 'bg-blue-500/20 border-blue-500 text-white font-bold'
                                      : 'bg-[#161b22] border-[#21262d] text-slate-300 hover:bg-[#1f242c] hover:text-white'
                                  }`}
                                >
                                  <div>
                                    <span className="block font-semibold text-white text-[11px]">
                                      {item.nameBn}
                                    </span>
                                    <span className="text-[10px] text-slate-400 block">
                                      {item.nameEn}
                                    </span>
                                  </div>

                                  {isSelected ? (
                                    <CheckCircle className="w-4 h-4 text-blue-400 shrink-0" />
                                  ) : (
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#0d1117] text-slate-500 border border-[#21262d]">
                                      নির্বাচন
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })}
            </div>

            {/* Modal Footer: Custom Designation Option */}
            <div className="p-3 border-t border-[#21262d] bg-[#161b22] flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setIsCustomMode(true);
                  setIsDesignationModalOpen(false);
                }}
                className="text-xs text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1.5"
              >
                ✍️ {isBn ? 'তালিকায় নেই? কাস্টম পদবী লিখুন' : 'Not in list? Enter Custom Title'}
              </button>

              <button
                type="button"
                onClick={() => setIsDesignationModalOpen(false)}
                className="px-3 py-1.5 rounded-xl bg-[#21262d] text-xs font-bold text-slate-300 hover:text-white"
              >
                {isBn ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
