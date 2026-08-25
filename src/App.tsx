import React, { useState, useEffect, useMemo } from 'react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { 
  getStoredProfile, 
  saveStoredProfile, 
  getStoredSettings, 
  saveStoredSettings, 
  getStoredDuties, 
  saveStoredDuties, 
  getStoredExpenses, 
  saveStoredExpenses, 
  getStoredCategories, 
  saveStoredCategories, 
  getStoredNotifications, 
  saveStoredNotifications, 
  getThemeMode, 
  saveThemeMode,
  syncAllToGoogleSheets,
  playSuccessSound
} from './services/storageService';
import { 
  getActiveUserSession, 
  clearActiveUserSession, 
  getCurrentUserAccount, 
  AuthUserAccount 
} from './services/authService';
import { 
  UserProfile, 
  UserSettings, 
  DutyRecord, 
  ExpenseRecord, 
  ExpenseCategory, 
  AppNotification, 
  MonthlyStats 
} from './types';
import { calculateMonthlyStats } from './services/calculationService';

import { NavbarHeader } from './components/NavbarHeader';
import { BottomNavBar, NavTab } from './components/BottomNavBar';
import { PinLockModal } from './components/PinLockModal';
import { AuthModal } from './components/AuthModal';
import { DashboardView } from './components/DashboardView';
import { DutyTrackerView } from './components/DutyTrackerView';
import { ExpenseTrackerView } from './components/ExpenseTrackerView';
import { AnalyticsReportView } from './components/AnalyticsReportView';
import { SettingsView } from './components/SettingsView';
import { PdfModal } from './components/PdfModal';
import { GoogleSheetsModal } from './components/GoogleSheetsModal';
import { ReceiptModal } from './components/ReceiptModal';

export default function App() {
  // Authentication State
  const [currentUser, setCurrentUser] = useState<AuthUserAccount | null>(getCurrentUserAccount);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(() => !getActiveUserSession());

  // Global State
  const [profile, setProfile] = useState<UserProfile>(getStoredProfile);
  const [settings, setSettings] = useState<UserSettings>(getStoredSettings);
  const [duties, setDuties] = useState<DutyRecord[]>(getStoredDuties);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(getStoredExpenses);
  const [categories, setCategories] = useState<ExpenseCategory[]>(getStoredCategories);
  const [notifications, setNotifications] = useState<AppNotification[]>(getStoredNotifications);
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>(getThemeMode);

  // App Lock State
  const [isLocked, setIsLocked] = useState<boolean>(() => settings.isPinLockEnabled);

  // Navigation State
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');

  // Modal States
  const [showPdfModal, setShowPdfModal] = useState<boolean>(false);
  const [showSheetsModal, setShowSheetsModal] = useState<boolean>(false);
  const [activeReceiptUrl, setActiveReceiptUrl] = useState<string | null>(null);

  // Sync State
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncSuccess, setSyncSuccess] = useState<boolean | null>(null);

  // Reload current user state on login / account switch
  const reloadUserData = () => {
    const userAcc = getCurrentUserAccount();
    setCurrentUser(userAcc);
    setProfile(getStoredProfile());
    setSettings(getStoredSettings());
    setDuties(getStoredDuties());
    setExpenses(getStoredExpenses());
    setCategories(getStoredCategories());
    setNotifications(getStoredNotifications());
  };

  const handleLoginSuccess = (account: AuthUserAccount) => {
    setCurrentUser(account);
    setIsAuthModalOpen(false);
    reloadUserData();
  };

  const handleLogout = () => {
    clearActiveUserSession();
    setCurrentUser(null);
    setIsAuthModalOpen(true);
  };

  // Synchronize Theme with Body Class
  useEffect(() => {
    saveThemeMode(themeMode);
    if (themeMode === 'light') {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
      document.body.className = 'bg-slate-100 text-slate-900 antialiased font-sans';
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
      document.body.className = 'bg-[#050505] text-slate-100 antialiased font-sans';
    }
  }, [themeMode]);

  // Current Month Stats calculation for Dashboard
  const currentMonthKey = new Date().toISOString().substring(0, 7);
  const stats: MonthlyStats = useMemo(() => {
    return calculateMonthlyStats(currentMonthKey, duties, expenses, settings);
  }, [currentMonthKey, duties, expenses, settings]);

  // Today's Duty record if any
  const todayStr = new Date().toISOString().split('T')[0];
  const todayDuty = duties.find((d) => d.date === todayStr);

  // Toggle Dark/Light Theme
  const handleToggleTheme = () => {
    setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Toggle Bengali/English Language
  const handleToggleLanguage = () => {
    const nextLang = settings.language === 'bn' ? 'en' : 'bn';
    const updated = { ...settings, language: nextLang as 'bn' | 'en' };
    setSettings(updated);
    saveStoredSettings(updated);
  };

  // Lock App
  const handleLockApp = () => {
    setIsLocked(true);
  };

  // Save or Update Duty
  const handleSaveDuty = async (newDuty: DutyRecord) => {
    setDuties((prev) => {
      const existsIndex = prev.findIndex((d) => d.id === newDuty.id);
      let updated: DutyRecord[];
      if (existsIndex >= 0) {
        updated = [...prev];
        updated[existsIndex] = newDuty;
      } else {
        updated = [newDuty, ...prev];
      }
      saveStoredDuties(updated);
      return updated;
    });

    // Add Notification
    addNotification({
      title: settings.language === 'bn' ? 'ডিউটি এন্ট্রি সংরক্ষিত' : 'Duty Logged',
      message: `${newDuty.date} (${newDuty.shift} শিফট): ${newDuty.totalDutyHours} ঘণ্টা ডিউটি সম্পন্ন।`,
      type: 'success',
    });

    // Optional Background Sync with Google Sheets
    if (settings.gasWebAppUrl && settings.autoSyncWithSheets) {
      triggerBackgroundSync();
    }
  };

  // Delete Duty
  const handleDeleteDuty = async (id: string) => {
    setDuties((prev) => {
      const updated = prev.filter((d) => d.id !== id);
      saveStoredDuties(updated);
      return updated;
    });
  };

  // Save or Update Expense
  const handleSaveExpense = async (newExp: ExpenseRecord) => {
    setExpenses((prev) => {
      const existsIndex = prev.findIndex((e) => e.id === newExp.id);
      let updated: ExpenseRecord[];
      if (existsIndex >= 0) {
        updated = [...prev];
        updated[existsIndex] = newExp;
      } else {
        updated = [newExp, ...prev];
      }
      saveStoredExpenses(updated);
      return updated;
    });

    // Add Notification
    addNotification({
      title: settings.language === 'bn' ? 'খরচ রেকর্ড সম্পন্ন' : 'Expense Recorded',
      message: `${newExp.description}: ${settings.currency || '৳'}${newExp.amount} (${newExp.categoryName})`,
      type: 'info',
    });

    // Check budget alert
    const newTotal = expenses.reduce((s, e) => (e.date.startsWith(currentMonthKey) ? s + e.amount : s), 0) + newExp.amount;
    if (settings.monthlyBudgetLimit > 0 && newTotal > settings.monthlyBudgetLimit) {
      addNotification({
        title: settings.language === 'bn' ? '⚠️ বাজেট অতিক্রম সতর্কতা!' : '⚠️ Budget Exceeded Alert!',
        message: `আপনার নির্ধারিত মাসিক বাজেট সীমা (${settings.currency || '৳'}${settings.monthlyBudgetLimit}) অতিক্রম করেছে!`,
        type: 'warning',
      });
    }

    // Background Sync
    if (settings.gasWebAppUrl && settings.autoSyncWithSheets) {
      triggerBackgroundSync();
    }
  };

  // Delete Expense
  const handleDeleteExpense = async (id: string) => {
    setExpenses((prev) => {
      const updated = prev.filter((e) => e.id !== id);
      saveStoredExpenses(updated);
      return updated;
    });
  };

  // Save Category
  const handleSaveCategory = (newCat: ExpenseCategory) => {
    setCategories((prev) => {
      const updated = [...prev, newCat];
      saveStoredCategories(updated);
      return updated;
    });
  };

  // Delete Category
  const handleDeleteCategory = (id: string) => {
    setCategories((prev) => {
      const updated = prev.filter((c) => c.id !== id);
      saveStoredCategories(updated);
      return updated;
    });
  };

  // Save Profile
  const handleSaveProfile = (newProfile: UserProfile) => {
    setProfile(newProfile);
    saveStoredProfile(newProfile);
  };

  // Save Settings
  const handleSaveSettings = (newSettings: UserSettings) => {
    setSettings(newSettings);
    saveStoredSettings(newSettings);
  };

  // Add Notification Helper
  const addNotification = (notif: { title: string; message: string; type: AppNotification['type'] }) => {
    const item: AppNotification = {
      id: `notif-${Date.now()}`,
      title: notif.title,
      message: notif.message,
      type: notif.type,
      timestamp: new Date().toISOString(),
      read: false,
    };
    setNotifications((prev) => {
      const updated = [item, ...prev].slice(0, 30);
      saveStoredNotifications(updated);
      return updated;
    });
  };

  // Mark Notification Read
  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      saveStoredNotifications(updated);
      return updated;
    });
  };

  // Clear all notifications
  const handleClearNotifications = () => {
    setNotifications([]);
    saveStoredNotifications([]);
  };

  // Google Sheets Full Sync Handler
  const handleSyncAll = async () => {
    if (!settings.gasWebAppUrl) {
      setShowSheetsModal(true);
      return;
    }

    setIsSyncing(true);
    try {
      const res = await syncAllToGoogleSheets(
        settings.gasWebAppUrl,
        profile,
        settings,
        duties,
        expenses
      );

      setSyncSuccess(res.success);
      if (res.success) {
        playSuccessSound();
        addNotification({
          title: 'Google Sheets সিঙ্ক সফল!',
          message: res.message,
          type: 'success',
        });
      } else {
        addNotification({
          title: 'Google Sheets সিঙ্ক ব্যর্থ',
          message: res.message,
          type: 'warning',
        });
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const triggerBackgroundSync = () => {
    if (settings.gasWebAppUrl) {
      syncAllToGoogleSheets(settings.gasWebAppUrl, profile, settings, duties, expenses)
        .then((res) => setSyncSuccess(res.success))
        .catch(() => setSyncSuccess(false));
    }
  };

  // Export JSON Backup
  const handleExportData = () => {
    const backup = {
      profile,
      settings,
      duties,
      expenses,
      categories,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Duty_Expense_Tracker_Backup_${todayStr}.json`;
    a.click();
    playSuccessSound();
  };

  // Import JSON Backup
  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result as string);
          if (parsed.profile) setProfile(parsed.profile);
          if (parsed.settings) setSettings(parsed.settings);
          if (parsed.duties) setDuties(parsed.duties);
          if (parsed.expenses) setExpenses(parsed.expenses);
          if (parsed.categories) setCategories(parsed.categories);

          saveStoredProfile(parsed.profile || profile);
          saveStoredSettings(parsed.settings || settings);
          saveStoredDuties(parsed.duties || duties);
          saveStoredExpenses(parsed.expenses || expenses);
          saveStoredCategories(parsed.categories || categories);

          playSuccessSound();
          alert('ডাটা সফলভাবে রিস্টোর হয়েছে!');
        } catch {
          alert('ভুল ফরম্যাটের ফাইল! অনুগ্রহ করে সঠিক JSON ব্যাকআপ ফাইল নির্বাচন করুন।');
        }
      };
      reader.readAsText(file);
    }
  };

  const isBn = settings.language === 'bn';

  return (
    <div className="min-h-screen bg-slate-950 dark:bg-slate-950 text-slate-100 selection:bg-emerald-500 selection:text-slate-950">
      
      {/* PIN Lock Screen Modal (if app is locked) */}
      {isLocked && settings.isPinLockEnabled && (
        <PinLockModal
          correctPin={settings.pinCode || '1234'}
          isBiometricEnabled={settings.isBiometricEnabled}
          onUnlock={() => setIsLocked(false)}
          userName={profile.name}
          isBn={isBn}
        />
      )}

      {/* Main Mobile App Frame */}
      <div className="max-w-md mx-auto min-h-screen flex flex-col bg-[#050505] dark:bg-[#050505] light:bg-slate-50 border-x border-[#21262d] dark:border-[#21262d] light:border-slate-200 shadow-2xl relative">
        
        {/* Top App Header */}
        <NavbarHeader
          profile={profile}
          settings={settings}
          themeMode={themeMode}
          notifications={notifications}
          isSyncing={isSyncing}
          syncSuccess={syncSuccess}
          onToggleTheme={handleToggleTheme}
          onToggleLanguage={handleToggleLanguage}
          onLockApp={handleLockApp}
          onOpenSheetsModal={() => setShowSheetsModal(true)}
          onOpenProfile={() => setCurrentTab('settings')}
          onClearNotifications={handleClearNotifications}
          onMarkNotificationRead={handleMarkNotificationRead}
          onLogout={handleLogout}
        />

        {/* Dynamic Screen View Content */}
        <main className="flex-1 w-full overflow-x-hidden">
          {currentTab === 'dashboard' && (
            <DashboardView
              profile={profile}
              settings={settings}
              stats={stats}
              todayDuty={todayDuty}
              recentDuties={duties}
              recentExpenses={expenses}
              onNavigateTab={(tab) => setCurrentTab(tab)}
              onOpenSheetsModal={() => setShowSheetsModal(true)}
              onOpenPdfModal={() => setShowPdfModal(true)}
              isBn={isBn}
            />
          )}

          {currentTab === 'duty' && (
            <DutyTrackerView
              duties={duties}
              settings={settings}
              onSaveDuty={handleSaveDuty}
              onDeleteDuty={handleDeleteDuty}
              isBn={isBn}
            />
          )}

          {currentTab === 'expense' && (
            <ExpenseTrackerView
              expenses={expenses}
              categories={categories}
              settings={settings}
              onSaveExpense={handleSaveExpense}
              onDeleteExpense={handleDeleteExpense}
              onSaveCategory={handleSaveCategory}
              onDeleteCategory={handleDeleteCategory}
              onViewReceipt={(url) => setActiveReceiptUrl(url)}
              isBn={isBn}
            />
          )}

          {currentTab === 'analytics' && (
            <AnalyticsReportView
              duties={duties}
              expenses={expenses}
              categories={categories}
              settings={settings}
              profile={profile}
              onOpenPdfModal={() => setShowPdfModal(true)}
              isBn={isBn}
            />
          )}

          {currentTab === 'settings' && (
            <SettingsView
              profile={profile}
              settings={settings}
              onSaveProfile={handleSaveProfile}
              onSaveSettings={handleSaveSettings}
              onOpenSheetsModal={() => setShowSheetsModal(true)}
              onExportData={handleExportData}
              onImportData={handleImportData}
              onLogout={handleLogout}
              isBn={isBn}
            />
          )}
        </main>

        {/* Mobile App Bottom Sticky Navigation Bar */}
        <BottomNavBar
          currentTab={currentTab}
          onSelectTab={(tab) => setCurrentTab(tab)}
          customNavIcons={settings.navIcons}
          isBn={isBn}
        />

      </div>

      {/* Authentication (Login / Signup / OTP / Forgot Password) Modal */}
      {isAuthModalOpen && (
        <AuthModal
          isOpen={isAuthModalOpen}
          onLoginSuccess={handleLoginSuccess}
          isBn={isBn}
        />
      )}

      {/* PDF Preview & Export Modal */}
      {showPdfModal && (
        <PdfModal
          stats={stats}
          profile={profile}
          settings={settings}
          duties={duties}
          expenses={expenses}
          onClose={() => setShowPdfModal(false)}
          isBn={isBn}
        />
      )}

      {/* Google Sheets & Apps Script Setup Modal */}
      {showSheetsModal && (
        <GoogleSheetsModal
          settings={settings}
          onSaveUrl={(url) => {
            const updated = { ...settings, gasWebAppUrl: url };
            setSettings(updated);
            saveStoredSettings(updated);
          }}
          onSyncAll={handleSyncAll}
          isSyncing={isSyncing}
          onClose={() => setShowSheetsModal(false)}
          isBn={isBn}
        />
      )}

      {/* Fullscreen Receipt Viewer Modal */}
      {activeReceiptUrl && (
        <ReceiptModal
          imageUrl={activeReceiptUrl}
          onClose={() => setActiveReceiptUrl(null)}
          isBn={isBn}
        />
      )}

      {/* Vercel Speed Insights */}
      <SpeedInsights />

    </div>
  );
}
