import React from 'react';
import {
  // Lucide Pack Icons
  LayoutDashboard,
  Home,
  Clock,
  CalendarCheck,
  Wallet,
  Receipt,
  BarChart3,
  TrendingUp,
  Settings,
  Sliders,
  Compass,
  Grid,
  Zap,
  Briefcase,
  Timer,
  Calendar,
  CircleDollarSign,
  CreditCard,
  PiggyBank,
  PieChart,
  FileSpreadsheet,
  LineChart,
  UserCheck,
  Shield,
  Layers,
  Sparkles,
  LucideIcon
} from 'lucide-react';
import { NavTab } from '../components/BottomNavBar';

export interface IconOptionItem {
  id: string;
  nameBn: string;
  nameEn: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface NavIconPackPreset {
  id: string;
  nameBn: string;
  nameEn: string;
  badge: string;
  packType: 'Lucide' | 'Heroicons' | 'Custom3D' | 'FinTech' | 'Minimalist';
  descriptionBn: string;
  descriptionEn: string;
  gradientTheme: string;
  previewIcons: Record<NavTab, React.ComponentType<{ className?: string }>>;
  iconKeys: Record<NavTab, string>;
}

// ----------------------------------------------------
// Custom SVG Icon Sets (Heroicons-inspired & 3D Filled)
// ----------------------------------------------------

// Heroicons Solid / Custom SVG Components
const HeroHome: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M11.47 3.84a.75.75 0 011.06 0l8.69 8.69a.75.75 0 101.06-1.06l-8.689-8.69a2.25 2.25 0 00-3.182 0l-8.69 8.69a.75.75 0 001.061 1.06l8.69-8.69z" />
    <path d="M12 5.432l8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 01-.75-.75v-4.5a.75.75 0 00-.75-.75h-3a.75.75 0 00-.75.75V21a.75.75 0 01-.75.75H5.625a1.875 1.875 0 01-1.875-1.875v-6.198a2.29 2.29 0 00.091-.086L12 5.432z" />
  </svg>
);

const HeroDuty: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 00-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 000-1.5h-3.75V6z" clipRule="evenodd" />
  </svg>
);

const HeroWallet: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M2.273 5.625A4.483 4.483 0 015.25 4.5h13.5c1.141 0 2.183.425 2.977 1.125A3 3 0 0018.75 3H5.25a3 3 0 00-2.977 2.625zM2.273 8.625A4.483 4.483 0 015.25 7.5h13.5c1.141 0 2.183.425 2.977 1.125A3 3 0 0018.75 6H5.25a3 3 0 00-2.977 2.625z" />
    <path fillRule="evenodd" d="M1.5 11.25A2.25 2.25 0 013.75 9h16.5A2.25 2.25 0 0122.5 11.25v7.5A2.25 2.25 0 0120.25 21H3.75A2.25 2.25 0 011.5 18.75v-7.5zm15 3a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" clipRule="evenodd" />
  </svg>
);

const HeroChart: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path fillRule="evenodd" d="M2.25 13.5a.75.75 0 000 1.5h19.5a.75.75 0 000-1.5H2.25zM6 10.5a.75.75 0 01.75-.75h1.5a.75.75 0 01.75.75v6a.75.75 0 01-.75.75h-1.5A.75.75 0 016 16.5v-6zm5.25-4.5a.75.75 0 01.75-.75h1.5a.75.75 0 01.75.75v10.5a.75.75 0 01-.75.75h-1.5a.75.75 0 01-.75-.75V6zm5.25 7.5a.75.75 0 01.75-.75h1.5a.75.75 0 01.75.75v3a.75.75 0 01-.75.75h-1.5a.75.75 0 01-.75-.75v-3z" clipRule="evenodd" />
  </svg>
);

const HeroSettings: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path fillRule="evenodd" d="M11.078 2.25c-.917 0-1.699.663-1.85 1.567L8.91 5.765a9.056 9.056 0 00-1.848.765l-1.748-.999a1.875 1.875 0 00-2.316.486L1.6 7.877a1.875 1.875 0 00.323 2.37l1.503 1.344a9.08 9.08 0 000 2.018l-1.503 1.344a1.875 1.875 0 00-.323 2.37l1.4 1.86a1.875 1.875 0 002.316.485l1.748-.998c.573.327 1.196.587 1.848.765l.317 1.948c.152.904.934 1.567 1.85 1.567h2.344c.917 0 1.699-.663 1.85-1.567l.318-1.948a9.056 9.056 0 001.848-.765l1.748.998a1.875 1.875 0 002.316-.485l1.4-1.86a1.875 1.875 0 00-.323-2.37l-1.503-1.344a9.08 9.08 0 000-2.018l1.503-1.344a1.875 1.875 0 00.323-2.37l-1.4-1.86a1.875 1.875 0 00-2.316-.486l-1.748.999a9.056 9.056 0 00-1.848-.765l-.318-1.948A1.875 1.875 0 0013.422 2.25h-2.344zM12 8.25a3.75 3.75 0 100 7.5 3.75 3.75 0 000-7.5z" clipRule="evenodd" />
  </svg>
);

// ----------------------------------------------------
// ICON PACK PRESETS GALLERY DEFINITION
// ----------------------------------------------------

export const NAV_ICON_PACKS: NavIconPackPreset[] = [
  {
    id: 'pack_lucide_3d_pro',
    nameBn: 'Lucide 3D স্টুডিও প্যাক',
    nameEn: 'Lucide 3D Studio Pack',
    badge: 'LUCIDE',
    packType: 'Lucide',
    descriptionBn: 'উচ্চমানের 3D লাইটিং, স্বচ্ছ গ্লাস ও নিখুঁত গ্রিড সম্বলিত আধুনিক আইকন সেট',
    descriptionEn: 'High-contrast 3D tactile icons with specular lighting & glow',
    gradientTheme: 'from-blue-600 to-indigo-600',
    previewIcons: {
      dashboard: LayoutDashboard,
      duty: Clock,
      expense: Wallet,
      analytics: BarChart3,
      settings: Settings,
    },
    iconKeys: {
      dashboard: 'LayoutDashboard',
      duty: 'Clock',
      expense: 'Wallet',
      analytics: 'BarChart3',
      settings: 'Settings',
    },
  },
  {
    id: 'pack_heroicons_solid',
    nameBn: 'HeroIcons সলিড গ্লিফ প্যাক',
    nameEn: 'HeroIcons Solid Glyph Pack',
    badge: 'HEROICONS',
    packType: 'Heroicons',
    descriptionBn: 'বোল্ড এবং স্পষ্ট সলিড শেপ যা মোবাইলে দ্রুত চোখে পড়ে',
    descriptionEn: 'Tailwind UI solid glyphs with bold fill and crisp geometry',
    gradientTheme: 'from-emerald-600 to-teal-700',
    previewIcons: {
      dashboard: HeroHome,
      duty: HeroDuty,
      expense: HeroWallet,
      analytics: HeroChart,
      settings: HeroSettings,
    },
    iconKeys: {
      dashboard: 'HeroHome',
      duty: 'HeroDuty',
      expense: 'HeroWallet',
      analytics: 'HeroChart',
      settings: 'HeroSettings',
    },
  },
  {
    id: 'pack_garments_industrial',
    nameBn: 'গার্মেন্টস ও কারখানা প্যাক (Industrial)',
    nameEn: 'Garments & Factory Pack',
    badge: 'FACTORY',
    packType: 'Custom3D',
    descriptionBn: 'পোশাক কারখানার শিফট, ওটি স্টপওয়াচ, ক্যাশ ভাউচার ও প্রডাকশন ট্র্যাকার',
    descriptionEn: 'Designed for garment shifts, OT timers, cash vouchers & machines',
    gradientTheme: 'from-amber-600 to-orange-700',
    previewIcons: {
      dashboard: Layers,
      duty: Timer,
      expense: Receipt,
      analytics: LineChart,
      settings: Sliders,
    },
    iconKeys: {
      dashboard: 'Layers',
      duty: 'Timer',
      expense: 'Receipt',
      analytics: 'LineChart',
      settings: 'Sliders',
    },
  },
  {
    id: 'pack_fintech_executive',
    nameBn: 'ফিনটেক ও এক্সিকিউটিভ (FinTech)',
    nameEn: 'FinTech & Executive Pack',
    badge: 'BUSINESS',
    packType: 'FinTech',
    descriptionBn: 'ব্যাংকিং, স্মার্ট কার্ড, এক্সেল স্প্রেডশিট ও সিকিউরিটি শিল্ড স্টাইল',
    descriptionEn: 'Tailored for financial ledgers, card expenses and spreadsheet analytics',
    gradientTheme: 'from-purple-600 to-pink-700',
    previewIcons: {
      dashboard: Grid,
      duty: Briefcase,
      expense: CreditCard,
      analytics: FileSpreadsheet,
      settings: Shield,
    },
    iconKeys: {
      dashboard: 'Grid',
      duty: 'Briefcase',
      expense: 'CreditCard',
      analytics: 'FileSpreadsheet',
      settings: 'Shield',
    },
  },
  {
    id: 'pack_minimalist_geometric',
    nameBn: 'মিনিমালিস্ট এসেনশিয়াল (Minimal)',
    nameEn: 'Clean Minimalist Pack',
    badge: 'MINIMAL',
    packType: 'Minimalist',
    descriptionBn: 'সহজ, হালকা এবং দৃষ্টি-বান্ধব ক্লাসিক হাউস ও ক্যালেন্ডার আইকন',
    descriptionEn: 'Simple, lightweight and distraction-free daily navigation',
    gradientTheme: 'from-sky-600 to-cyan-700',
    previewIcons: {
      dashboard: Home,
      duty: CalendarCheck,
      expense: CircleDollarSign,
      analytics: TrendingUp,
      settings: UserCheck,
    },
    iconKeys: {
      dashboard: 'Home',
      duty: 'CalendarCheck',
      expense: 'CircleDollarSign',
      analytics: 'TrendingUp',
      settings: 'UserCheck',
    },
  },
];

export const NAV_TAB_ICON_OPTIONS: Record<NavTab, IconOptionItem[]> = {
  dashboard: [
    { id: 'LayoutDashboard', nameBn: 'ড্যাশবোর্ড গ্রিড (Lucide)', nameEn: 'Dashboard Grid', icon: LayoutDashboard },
    { id: 'HeroHome', nameBn: 'সলিড হাউস (HeroIcons)', nameEn: 'Solid House', icon: HeroHome },
    { id: 'Home', nameBn: 'হোম হাউস (Lucide)', nameEn: 'Home House', icon: Home },
    { id: 'Grid', nameBn: 'মডার্ন গ্রিড', nameEn: 'Modern Grid', icon: Grid },
    { id: 'Compass', nameBn: 'কম্পাস গাইড', nameEn: 'Compass Navigator', icon: Compass },
    { id: 'Layers', nameBn: 'লেয়ার্স স্ট্যাক', nameEn: 'Layers Stack', icon: Layers },
    { id: 'Zap', nameBn: 'স্পিড এনার্জি', nameEn: 'Fast Energy', icon: Zap },
  ],
  duty: [
    { id: 'Clock', nameBn: 'ঘড়ি (Clock - Lucide)', nameEn: 'Classic Clock', icon: Clock },
    { id: 'HeroDuty', nameBn: 'সলিড ক্লক (HeroIcons)', nameEn: 'Solid Duty Clock', icon: HeroDuty },
    { id: 'Timer', nameBn: 'ওটি স্টপওয়াচ / টাইমার', nameEn: 'OT Stopwatch', icon: Timer },
    { id: 'CalendarCheck', nameBn: 'ক্যালেন্ডার চেক', nameEn: 'Calendar Checked', icon: CalendarCheck },
    { id: 'Briefcase', nameBn: 'অফিস ব্যাগ / ব্রিফকেস', nameEn: 'Work Briefcase', icon: Briefcase },
    { id: 'Calendar', nameBn: 'মাসিক ক্যালেন্ডার', nameEn: 'Monthly Calendar', icon: Calendar },
  ],
  expense: [
    { id: 'Wallet', nameBn: 'ওয়ালেট মানিব্যাগ (Lucide)', nameEn: 'Leather Wallet', icon: Wallet },
    { id: 'HeroWallet', nameBn: 'সলিড ওয়ালেট (HeroIcons)', nameEn: 'Solid Wallet', icon: HeroWallet },
    { id: 'Receipt', nameBn: 'ভাউচার রসিদ', nameEn: 'Receipt Voucher', icon: Receipt },
    { id: 'CreditCard', nameBn: 'ডিজিটাল কার্ড', nameEn: 'Card Payment', icon: CreditCard },
    { id: 'CircleDollarSign', nameBn: 'টাকা কয়েন', nameEn: 'Money Coin', icon: CircleDollarSign },
    { id: 'PiggyBank', nameBn: 'সঞ্চয় ব্যাংক', nameEn: 'Savings Bank', icon: PiggyBank },
  ],
  analytics: [
    { id: 'BarChart3', nameBn: 'বার চার্ট গ্রাফ (Lucide)', nameEn: 'Bar Chart', icon: BarChart3 },
    { id: 'HeroChart', nameBn: 'সলিড বার গ্রাফ (HeroIcons)', nameEn: 'Solid Chart', icon: HeroChart },
    { id: 'TrendingUp', nameBn: 'প্রবৃদ্ধি / ট্রেন্ডিং', nameEn: 'Growth Trending', icon: TrendingUp },
    { id: 'FileSpreadsheet', nameBn: 'এক্সেল স্প্রেডশিট', nameEn: 'Spreadsheet Matrix', icon: FileSpreadsheet },
    { id: 'LineChart', nameBn: 'লাইন গ্রাফ ট্র্যাক', nameEn: 'Line Track', icon: LineChart },
    { id: 'PieChart', nameBn: 'পাই চার্ট রেশিও', nameEn: 'Pie Analytics', icon: PieChart },
  ],
  settings: [
    { id: 'Settings', nameBn: 'গিয়ার চাকা (Lucide)', nameEn: 'Classic Cog', icon: Settings },
    { id: 'HeroSettings', nameBn: 'সলিড গিয়ার (HeroIcons)', nameEn: 'Solid Cog', icon: HeroSettings },
    { id: 'Sliders', nameBn: 'স্লাইডার কন্ট্রোল', nameEn: 'Sliders Control', icon: Sliders },
    { id: 'Shield', nameBn: 'সিকিউরিটি শিল্ড', nameEn: 'Security Shield', icon: Shield },
    { id: 'UserCheck', nameBn: 'ইউজার প্রোফাইল', nameEn: 'User Profile ID', icon: UserCheck },
  ],
};

export const ALL_NAV_ICONS_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  Home,
  Grid,
  Compass,
  Zap,
  Layers,
  Clock,
  CalendarCheck,
  Briefcase,
  Timer,
  Calendar,
  Wallet,
  Receipt,
  CircleDollarSign,
  CreditCard,
  PiggyBank,
  BarChart3,
  TrendingUp,
  PieChart,
  FileSpreadsheet,
  LineChart,
  Settings,
  Sliders,
  UserCheck,
  Shield,
  Sparkles,
  // Heroicons
  HeroHome,
  HeroDuty,
  HeroWallet,
  HeroChart,
  HeroSettings,
};
