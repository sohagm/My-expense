import React from 'react';
import { 
  LayoutDashboard, 
  Clock, 
  Wallet, 
  BarChart3, 
  Settings 
} from 'lucide-react';
import { ALL_NAV_ICONS_MAP } from '../data/navIconOptions';

export type NavTab = 'dashboard' | 'duty' | 'expense' | 'analytics' | 'settings';

interface BottomNavBarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  customNavIcons?: Record<string, string>;
  isBn?: boolean;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  currentTab,
  onSelectTab,
  customNavIcons,
  isBn = true,
}) => {
  const tabs = [
    {
      id: 'dashboard' as NavTab,
      labelBn: 'হোম',
      labelEn: 'Home',
      iconKey: 'dashboard',
      defaultIcon: LayoutDashboard,
      activeBg: 'bg-emerald-500 text-slate-950 dark:bg-emerald-500 dark:text-slate-950',
      activeText: 'text-emerald-600 dark:text-emerald-400',
      activeBadge: 'bg-emerald-500',
    },
    {
      id: 'duty' as NavTab,
      labelBn: 'ডিউটি ও OT',
      labelEn: 'Duty & OT',
      iconKey: 'duty',
      defaultIcon: Clock,
      activeBg: 'bg-blue-600 text-white dark:bg-blue-500 dark:text-slate-950',
      activeText: 'text-blue-600 dark:text-blue-400',
      activeBadge: 'bg-blue-500',
    },
    {
      id: 'expense' as NavTab,
      labelBn: 'খরচ',
      labelEn: 'Expense',
      iconKey: 'expense',
      defaultIcon: Wallet,
      activeBg: 'bg-amber-500 text-slate-950 dark:bg-amber-500 dark:text-slate-950',
      activeText: 'text-amber-600 dark:text-amber-400',
      activeBadge: 'bg-amber-500',
    },
    {
      id: 'analytics' as NavTab,
      labelBn: 'হিসাব ও PDF',
      labelEn: 'Report',
      iconKey: 'analytics',
      defaultIcon: BarChart3,
      activeBg: 'bg-purple-600 text-white dark:bg-purple-500 dark:text-slate-950',
      activeText: 'text-purple-600 dark:text-purple-400',
      activeBadge: 'bg-purple-500',
    },
    {
      id: 'settings' as NavTab,
      labelBn: 'সেটিংস',
      labelEn: 'Settings',
      iconKey: 'settings',
      defaultIcon: Settings,
      activeBg: 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950',
      activeText: 'text-cyan-600 dark:text-cyan-400',
      activeBadge: 'bg-cyan-500',
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-[#0d1117]/95 border-t border-slate-200 dark:border-[#21262d] backdrop-blur-xl pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.06)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.4)] transition-colors">
      <div className="max-w-md mx-auto px-3 pt-1.5 pb-2 flex items-center justify-around">
        {tabs.map((tab) => {
          const configuredIconKey = customNavIcons?.[tab.iconKey];
          const Icon = (configuredIconKey && ALL_NAV_ICONS_MAP[configuredIconKey]) 
            ? ALL_NAV_ICONS_MAP[configuredIconKey] 
            : tab.defaultIcon;
          const isActive = currentTab === tab.id;

          return (
            <button
              key={tab.id}
              id={`tab-btn-${tab.id}`}
              onClick={() => onSelectTab(tab.id)}
              className="group flex-1 py-1 px-1 flex flex-col items-center justify-center rounded-2xl transition-all duration-200 ease-out select-none cursor-pointer focus:outline-none"
            >
              {/* Icon Container */}
              <div 
                className={`relative w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-200 ${
                  isActive
                    ? `${tab.activeBg} shadow-md scale-105`
                    : 'bg-slate-100 dark:bg-[#161b22] border border-slate-200/80 dark:border-[#21262d] text-slate-500 dark:text-slate-400 group-hover:bg-slate-200/70 dark:group-hover:bg-[#1c2128] group-hover:text-slate-900 dark:group-hover:text-slate-200'
                }`}
              >
                <Icon 
                  className={`w-5 h-5 transition-transform duration-200 ${
                    isActive 
                      ? 'stroke-[2.5]' 
                      : 'stroke-[1.8] group-hover:scale-110'
                  }`} 
                />
              </div>

              {/* Label */}
              <span 
                className={`text-[10px] mt-1 tracking-tight truncate max-w-[68px] transition-colors duration-200 ${
                  isActive 
                    ? `font-black ${tab.activeText}` 
                    : 'font-semibold text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200'
                }`}
              >
                {isBn ? tab.labelBn : tab.labelEn}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};


