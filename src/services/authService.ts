import { UserProfile, UserSettings, DutyRecord, ExpenseRecord, ExpenseCategory, AppNotification } from '../types';
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS, INITIAL_DUTY_RECORDS, INITIAL_EXPENSE_RECORDS } from '../data/defaultData';

export interface AuthUserAccount {
  id: string;
  name: string;
  email: string;
  phone?: string;
  passwordHash: string; // stored hashed or encoded
  designation?: string;
  companyName?: string;
  avatarUrl?: string;
  createdAt: string;
  isVerified: boolean;
  duties: DutyRecord[];
  expenses: ExpenseRecord[];
  settings: UserSettings;
  categories: ExpenseCategory[];
  notifications: AppNotification[];
}

export interface OtpSession {
  email: string;
  otpCode: string;
  purpose: 'signup' | 'forgot_password';
  expiresAt: number; // timestamp
  tempUserData?: Partial<AuthUserAccount>;
}

const STORAGE_KEYS = {
  USERS_REGISTRY: 'det_registered_users_v2',
  CURRENT_USER_SESSION: 'det_active_user_session_v2',
  PENDING_OTP: 'det_pending_otp_session_v2',
};

// Seed initial default user if empty
function initializeUsersRegistry(): Record<string, AuthUserAccount> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS_REGISTRY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error loading users registry:', e);
  }

  // Create default admin/demo user account
  const defaultAccount: AuthUserAccount = {
    id: 'usr-001',
    name: 'Md. Sohag Miah',
    email: 'sohagmiah422@gmail.com',
    phone: '01712345678',
    passwordHash: '123456', // default password
    companyName: 'Prime Garments & Tech Ltd.',
    designation: 'কম্পিউটার অপারেটর (Computer Operator)',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    createdAt: new Date().toISOString(),
    isVerified: true,
    duties: INITIAL_DUTY_RECORDS,
    expenses: INITIAL_EXPENSE_RECORDS,
    settings: DEFAULT_SETTINGS,
    categories: DEFAULT_CATEGORIES,
    notifications: [
      {
        id: 'notif-welcome',
        title: 'স্বাগতম Duty & Expense Tracker Pro-তে!',
        message: 'আপনার অ্যাকাউন্ট সফলভাবে সক্রিয় হয়েছে।',
        type: 'success',
        timestamp: new Date().toISOString(),
        read: false,
      }
    ],
  };

  const initialRegistry: Record<string, AuthUserAccount> = {
    'sohagmiah422@gmail.com': defaultAccount,
  };

  localStorage.setItem(STORAGE_KEYS.USERS_REGISTRY, JSON.stringify(initialRegistry));
  // Auto activate initial account session if not logged in
  if (!localStorage.getItem(STORAGE_KEYS.CURRENT_USER_SESSION)) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_SESSION, JSON.stringify({ email: defaultAccount.email, userId: defaultAccount.id }));
  }

  return initialRegistry;
}

export function getAllUsers(): Record<string, AuthUserAccount> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS_REGISTRY);
    if (!raw) return initializeUsersRegistry();
    return JSON.parse(raw);
  } catch {
    return initializeUsersRegistry();
  }
}

export function saveAllUsers(users: Record<string, AuthUserAccount>): void {
  try {
    localStorage.setItem(STORAGE_KEYS.USERS_REGISTRY, JSON.stringify(users));
  } catch (e) {
    console.error('Failed to save users:', e);
  }
}

export function getActiveUserSession(): { email: string; userId: string } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_SESSION);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setActiveUserSession(email: string, userId: string): void {
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER_SESSION, JSON.stringify({ email, userId }));
}

export function clearActiveUserSession(): void {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_SESSION);
}

export function getCurrentUserAccount(): AuthUserAccount | null {
  const session = getActiveUserSession();
  if (!session) return null;
  const users = getAllUsers();
  return users[session.email.toLowerCase().trim()] || null;
}

export function updateCurrentUserAccount(updatedFields: Partial<AuthUserAccount>): boolean {
  const session = getActiveUserSession();
  if (!session) return false;
  const emailKey = session.email.toLowerCase().trim();
  const users = getAllUsers();
  if (!users[emailKey]) return false;

  users[emailKey] = {
    ...users[emailKey],
    ...updatedFields,
  };
  saveAllUsers(users);
  return true;
}

// --- OTP Management ---

export function generate6DigitOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function createOtpSession(
  email: string,
  purpose: 'signup' | 'forgot_password',
  tempUserData?: Partial<AuthUserAccount>
): OtpSession {
  const otpCode = generate6DigitOtp();
  const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes validity

  const session: OtpSession = {
    email: email.toLowerCase().trim(),
    otpCode,
    purpose,
    expiresAt,
    tempUserData,
  };

  localStorage.setItem(STORAGE_KEYS.PENDING_OTP, JSON.stringify(session));
  return session;
}

export function getPendingOtpSession(): OtpSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PENDING_OTP);
    if (!raw) return null;
    const session: OtpSession = JSON.parse(raw);
    if (Date.now() > session.expiresAt) {
      localStorage.removeItem(STORAGE_KEYS.PENDING_OTP);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function clearPendingOtpSession(): void {
  localStorage.removeItem(STORAGE_KEYS.PENDING_OTP);
}

export function verifyOtp(email: string, code: string): { success: boolean; message: string; session?: OtpSession } {
  const session = getPendingOtpSession();
  if (!session) {
    return { success: false, message: 'ওটিপি কোডের মেয়াদ শেষ হয়ে গেছে বা কোনো ওটিপি পাওয়া যায়নি। দয়া করে পুনরায় ওটিপি পাঠান।' };
  }

  if (session.email.toLowerCase().trim() !== email.toLowerCase().trim()) {
    return { success: false, message: 'ইমেইল ম্যাচ করেনি।' };
  }

  if (session.otpCode.trim() !== code.trim()) {
    return { success: false, message: 'ভুল ওটিপি কোড! অনুগ্রহ করে সঠিক ৬-সংখ্যার কোডটি লিখুন।' };
  }

  return { success: true, message: 'ওটিপি ভেরিফিকেশন সফল হয়েছে!', session };
}
