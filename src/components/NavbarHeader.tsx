import React, { useState } from 'react';
import { 
  Sun, 
  Moon, 
  Lock, 
  Bell, 
  Cloud, 
  CloudCheck, 
  CloudAlert, 
  Check, 
  Trash2,
  FileSpreadsheet,
  LogOut,
  UserCheck
} from 'lucide-react';
import { UserProfile, UserSettings, AppNotification } from '../types';

interface NavbarHeaderProps {
  profile: UserProfile;
  settings: UserSettings;
  themeMode: 'dark' | 'light';
  notifications: AppNotification[];
  isSyncing: boolean;
  syncSuccess: boolean | null;
  onToggleTheme: () => void;
  onToggleLanguage: () => void;
  onLockApp: () => void;
  onOpenSheetsModal: () => void;
  onOpenProfile: () => void;
  onClearNotifications: () => void;
  onMarkNotificationRead: (id: string) => void;
  onLogout: () => void;
}

export const NavbarHeader: React.FC<NavbarHeaderProps> = ({
  profile,
  settings,
  themeMode,
  notifications,
  isSyncing,
  syncSuccess,
  onToggleTheme,
  onToggleLanguage,
  onLockApp,
  onOpenSheetsModal,
  onOpenProfile,
  onClearNotifications,
  onMarkNotificationRead,
  onLogout,
}) => {
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const isBn = settings.language === 'bn';

  return (
    <header className="sticky top-0 z-30 w-full backdrop-blur-md bg-white/95 dark:bg-[#0d1117]/95 border-b border-slate-200 dark:border-[#21262d] transition-colors shadow-sm">
      <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
        
        {/* Left: User Avatar & App Brand */}
        <div className="flex items-center gap-2.5">
          <button
            id="nav-profile-avatar-btn"
            onClick={onOpenProfile}
            className="relative group focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-full"
            title="প্রোফাইল সেটিংস"
          >
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-blue-500/80 p-0.5 bg-slate-100 dark:bg-[#161b22]">
              <img
                src={profile.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-[#0d1117] rounded-full"></span>
          </button>

          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white leading-none">
                {isBn ? 'ডিউটি ও খরচ প্রো' : 'Duty & Expense Pro'}
              </h1>
            </div>
            <p className="text-xs text-blue-600 dark:text-blue-400 font-medium truncate max-w-[140px] mt-0.5">
              {profile.name}
            </p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1 sm:gap-1.5">
          {/* Google Sheets Sync Indicator Button */}
          <button
            id="nav-sheets-sync-btn"
            onClick={onOpenSheetsModal}
            className={`p-2 rounded-xl transition-all relative flex items-center justify-center border ${
              settings.gasWebAppUrl
                ? syncSuccess === true
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-500/25'
                  : syncSuccess === false
                  ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-300 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/25'
                  : 'bg-blue-50 dark:bg-blue-500/15 border-blue-300 dark:border-blue-500/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-500/25'
                : 'bg-slate-100 dark:bg-[#161b22] border-slate-200 dark:border-[#21262d] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#1c2128]'
            }`}
            title={settings.gasWebAppUrl ? 'Google Sheets সংযুক্ত আছে (ক্লিক করুন)' : 'Google Sheets কানেক্ট করুন'}
          >
            {isSyncing ? (
              <Cloud className="w-4 h-4 animate-spin text-blue-500" />
            ) : settings.gasWebAppUrl ? (
              syncSuccess === false ? (
                <CloudAlert className="w-4 h-4 text-rose-500" />
              ) : (
                <CloudCheck className="w-4 h-4 text-emerald-500" />
              )
            ) : (
              <FileSpreadsheet className="w-4 h-4" />
            )}
          </button>

          {/* Notifications Bell */}
          <div className="relative">
            <button
              id="nav-notifications-btn"
              onClick={() => setShowNotifMenu(!showNotifMenu)}
              className="p-2 rounded-xl bg-slate-100 dark:bg-[#161b22] hover:bg-slate-200 dark:hover:bg-[#1c2128] border border-slate-200 dark:border-[#21262d] text-slate-700 dark:text-slate-300 transition-colors relative"
              title="নোটিফিকেশন"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-[10px] font-bold text-white rounded-full flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown */}
            {showNotifMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-[#0d1117]/95 border border-slate-200 dark:border-[#30363d] rounded-2xl shadow-2xl z-50 p-3 backdrop-blur-xl animate-in fade-in zoom-in duration-150 text-slate-900 dark:text-slate-100">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-[#21262d]">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {isBn ? 'নোটিফিকেশন' : 'Notifications'}
                  </span>
                  {notifications.length > 0 && (
                    <button
                      onClick={onClearNotifications}
                      className="text-[11px] text-slate-500 hover:text-rose-500 flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> {isBn ? 'মুছে ফেলুন' : 'Clear all'}
                    </button>
                  )}
                </div>

                <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-[#21262d]/70 mt-1 no-scrollbar">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-4">
                      {isBn ? 'কোনো নতুন নোটিফিকেশন নেই' : 'No notifications'}
                    </p>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => onMarkNotificationRead(notif.id)}
                        className={`py-2 px-2 text-xs cursor-pointer hover:bg-slate-100 dark:hover:bg-[#161b22] rounded-lg transition-colors ${
                          !notif.read ? 'bg-blue-50 dark:bg-blue-500/10' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`font-semibold ${notif.type === 'warning' ? 'text-amber-600 dark:text-amber-400' : notif.type === 'success' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-200'}`}>
                            {notif.title}
                          </span>
                          {!notif.read && <span className="w-2 h-2 rounded-full bg-blue-500"></span>}
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">
                          {notif.message}
                        </p>
                        <span className="text-[9px] text-slate-400 dark:text-slate-500 mt-1 block">
                          {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Theme Mode Toggle (Dark/Light) */}
          <button
            id="nav-theme-toggle-btn"
            onClick={onToggleTheme}
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#161b22] hover:bg-slate-200 dark:hover:bg-[#1c2128] border border-slate-200 dark:border-[#21262d] text-amber-500 dark:text-amber-400 transition-colors"
            title={themeMode === 'dark' ? 'লাইট মোড চালু করুন' : 'ডার্ক মোড চালু করুন'}
          >
            {themeMode === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {/* Language Toggle (বাং / EN) */}
          <button
            id="nav-lang-toggle-btn"
            onClick={onToggleLanguage}
            className="px-2 py-1 text-xs font-bold rounded-xl bg-slate-100 dark:bg-[#161b22] hover:bg-slate-200 dark:hover:bg-[#1c2128] text-blue-600 dark:text-blue-400 border border-blue-300 dark:border-blue-500/30 transition-colors"
            title="ভাষা পরিবর্তন"
          >
            {isBn ? 'EN' : 'বাং'}
          </button>

          {/* Logout Button */}
          <button
            id="nav-logout-btn"
            onClick={onLogout}
            className="p-2 rounded-xl bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20 transition-all flex items-center justify-center group"
            title={isBn ? 'লগআউট করুন' : 'Logout'}
          >
            <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform" />
          </button>

        </div>
      </div>
    </header>
  );
};
