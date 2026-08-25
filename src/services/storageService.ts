import {
  UserProfile,
  UserSettings,
  DutyRecord,
  ExpenseRecord,
  ExpenseCategory,
  AppNotification,
  LocationData,
  DutyDraft,
  ExpenseDraft
} from '../types';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  INITIAL_DUTY_RECORDS,
  INITIAL_EXPENSE_RECORDS
} from '../data/defaultData';
import {
  getCurrentUserAccount,
  updateCurrentUserAccount,
  getActiveUserSession,
  setActiveUserSession,
  clearActiveUserSession
} from './authService';

const KEYS = {
  PROFILE: 'det_user_profile_v1',
  SETTINGS: 'det_user_settings_v1',
  DUTIES: 'det_duty_records_v1',
  EXPENSES: 'det_expense_records_v1',
  CATEGORIES: 'det_categories_v1',
  NOTIFICATIONS: 'det_notifications_v1',
  AUTH_SESSION: 'det_auth_session_v1',
  THEME_MODE: 'det_theme_mode_v1',
  DUTY_DRAFT: 'det_duty_draft_v1',
  EXPENSE_DRAFT: 'det_expense_draft_v1',
};

// --- LocalStorage Handlers with User Account Sync ---

export function getStoredProfile(): UserProfile {
  const account = getCurrentUserAccount();
  if (account) {
    return {
      id: account.id,
      name: account.name,
      email: account.email,
      phone: account.phone || '',
      companyName: account.companyName || '',
      designation: account.designation || '',
      avatarUrl: account.avatarUrl || '',
    };
  }

  try {
    const data = localStorage.getItem(KEYS.PROFILE);
    return data ? JSON.parse(data) : DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveStoredProfile(profile: UserProfile): void {
  updateCurrentUserAccount({
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    companyName: profile.companyName,
    designation: profile.designation,
    avatarUrl: profile.avatarUrl,
  });
  localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
}

export function getStoredSettings(): UserSettings {
  const account = getCurrentUserAccount();
  if (account && account.settings) {
    return { ...DEFAULT_SETTINGS, ...account.settings };
  }

  try {
    const data = localStorage.getItem(KEYS.SETTINGS);
    return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveStoredSettings(settings: UserSettings): void {
  updateCurrentUserAccount({ settings });
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

export function getStoredDuties(): DutyRecord[] {
  const account = getCurrentUserAccount();
  if (account && Array.isArray(account.duties)) {
    return account.duties;
  }

  try {
    const data = localStorage.getItem(KEYS.DUTIES);
    return data ? JSON.parse(data) : INITIAL_DUTY_RECORDS;
  } catch {
    return INITIAL_DUTY_RECORDS;
  }
}

export function saveStoredDuties(duties: DutyRecord[]): void {
  updateCurrentUserAccount({ duties });
  localStorage.setItem(KEYS.DUTIES, JSON.stringify(duties));
}

export function getStoredExpenses(): ExpenseRecord[] {
  const account = getCurrentUserAccount();
  if (account && Array.isArray(account.expenses)) {
    return account.expenses;
  }

  try {
    const data = localStorage.getItem(KEYS.EXPENSES);
    return data ? JSON.parse(data) : INITIAL_EXPENSE_RECORDS;
  } catch {
    return INITIAL_EXPENSE_RECORDS;
  }
}

export function saveStoredExpenses(expenses: ExpenseRecord[]): void {
  updateCurrentUserAccount({ expenses });
  localStorage.setItem(KEYS.EXPENSES, JSON.stringify(expenses));
}

export function getStoredCategories(): ExpenseCategory[] {
  const account = getCurrentUserAccount();
  if (account && Array.isArray(account.categories)) {
    return account.categories;
  }

  try {
    const data = localStorage.getItem(KEYS.CATEGORIES);
    return data ? JSON.parse(data) : DEFAULT_CATEGORIES;
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export function saveStoredCategories(categories: ExpenseCategory[]): void {
  updateCurrentUserAccount({ categories });
  localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(categories));
}

export function getStoredNotifications(): AppNotification[] {
  const account = getCurrentUserAccount();
  if (account && Array.isArray(account.notifications)) {
    return account.notifications;
  }

  try {
    const data = localStorage.getItem(KEYS.NOTIFICATIONS);
    return data ? JSON.parse(data) : [
      {
        id: 'notif-welcome',
        title: 'স্বাগতম Duty & Expense Tracker Pro-তে!',
        message: 'আপনার ডিউটি, ওভারটাইম এবং দৈনিক খরচ নির্ভুলভাবে ট্র্যাক করুন।',
        type: 'success',
        timestamp: new Date().toISOString(),
        read: false,
      }
    ];
  } catch {
    return [];
  }
}

export function saveStoredNotifications(notifs: AppNotification[]): void {
  updateCurrentUserAccount({ notifications: notifs });
  localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(notifs));
}

export function getThemeMode(): 'dark' | 'light' {
  try {
    const val = localStorage.getItem(KEYS.THEME_MODE);
    return val === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveThemeMode(mode: 'dark' | 'light'): void {
  localStorage.setItem(KEYS.THEME_MODE, mode);
}

// --- Draft Auto-Save Handlers ---

export function getStoredDutyDraft(): DutyDraft | null {
  try {
    const raw = localStorage.getItem(KEYS.DUTY_DRAFT);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveStoredDutyDraft(draft: DutyDraft): void {
  try {
    localStorage.setItem(KEYS.DUTY_DRAFT, JSON.stringify(draft));
  } catch {
    // ignore quota error
  }
}

export function clearStoredDutyDraft(): void {
  try {
    localStorage.removeItem(KEYS.DUTY_DRAFT);
  } catch {
    // ignore
  }
}

export function getStoredExpenseDraft(): ExpenseDraft | null {
  try {
    const raw = localStorage.getItem(KEYS.EXPENSE_DRAFT);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveStoredExpenseDraft(draft: ExpenseDraft): void {
  try {
    localStorage.setItem(KEYS.EXPENSE_DRAFT, JSON.stringify(draft));
  } catch {
    // ignore quota error
  }
}

export function clearStoredExpenseDraft(): void {
  try {
    localStorage.removeItem(KEYS.EXPENSE_DRAFT);
  } catch {
    // ignore
  }
}

// --- Google Apps Script / Sheets Sync Service ---

export async function testGasConnection(url: string): Promise<{ success: boolean; message: string }> {
  if (!url || !url.startsWith('http')) {
    return { success: false, message: 'অনুগ্রহ করে সঠিক Google Apps Script Web App URL প্রদান করুন।' };
  }

  try {
    const pingUrl = `${url}${url.includes('?') ? '&' : '?'}action=ping`;
    const res = await fetch(pingUrl, { method: 'GET', mode: 'cors' });
    if (!res.ok) {
      throw new Error(`HTTP Error ${res.status}`);
    }
    const data = await res.json();
    return {
      success: data.status === 'success',
      message: data.message || 'Google Sheets সফলভাবে কানেক্ট হয়েছে!',
    };
  } catch (err: any) {
    // If CORS blocks direct json read, attempt no-cors verification or return informative prompt
    return {
      success: false,
      message: `কানেকশন ব্যর্থ: ${err.message || 'নেটওয়ার্ক এরর'}। নিশ্চিত করুন Apps Script "Anyone" এক্সেস সহ Deploy করা হয়েছে।`,
    };
  }
}

export async function syncAllToGoogleSheets(
  url: string,
  profile: UserProfile,
  settings: UserSettings,
  duties: DutyRecord[],
  expenses: ExpenseRecord[]
): Promise<{ success: boolean; message: string }> {
  if (!url || !url.startsWith('http')) {
    return { success: false, message: 'Google Apps Script Web App URL সেট করা নেই।' };
  }

  try {
    const payload = {
      action: 'syncAll',
      payload: {
        profile,
        settings,
        duties,
        expenses,
        syncedAt: new Date().toISOString(),
      },
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    return {
      success: data.status === 'success',
      message: data.message || 'Google Sheets-এ সম্পূর্ণ ডাটা সিঙ্ক সম্পন্ন হয়েছে!',
    };
  } catch (err: any) {
    return {
      success: false,
      message: `সিঙ্ক এরর: ${err.message || 'ডাটা পাঠাতে সমস্যা হয়েছে'}`,
    };
  }
}

// --- Geolocation Helper ---

export async function getCurrentLocation(): Promise<LocationData | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        let address = `${latitude.toFixed(4)}°, ${longitude.toFixed(4)}°`;
        
        try {
          // Reverse geocode via OpenStreetMap Nominatim for real readable address
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=16`);
          if (res.ok) {
            const data = await res.json();
            if (data && data.display_name) {
              // Extract concise address
              const parts = data.display_name.split(',');
              address = parts.slice(0, 3).join(',').trim();
            }
          }
        } catch {
          // fallback to coordinate string
        }

        resolve({
          latitude,
          longitude,
          address,
          timestamp: new Date().toISOString(),
        });
      },
      () => {
        resolve(null);
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  });
}

// --- Audio Sound Chime via Web Audio API ---

export function playSuccessSound() {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5

    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch {
    // ignore
  }
}

export function playWarningSound() {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(330, ctx.currentTime);
    osc.frequency.setValueAtTime(260, ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {
    // ignore
  }
}
