export type ShiftType = 'Day' | 'Night';

export type AttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Leave';

export type PaymentMethod = 'Cash' | 'bKash' | 'Nagad' | 'Rocket' | 'Card' | 'Bank' | 'Other';

export interface LocationData {
  latitude: number;
  longitude: number;
  address?: string;
  timestamp: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  companyName?: string;
  designation?: string;
  avatarUrl?: string;
}

export interface UserSettings {
  monthlySalary: number;
  dailySalaryBasis: 30 | 26 | 28; // standard working days in month
  standardDutyHours: number; // e.g., 8 hours
  overtimeRatePerHour: number; // 0 = auto calculate from salary (Basic/30/8 * 1.5 or 2), or fixed Taka/hr
  isAutoOtRate: boolean;
  otMultiplier: number; // e.g. 1.5 or 2.0x
  nightShiftAllowance: number; // per night shift extra Taka
  monthlyHaziraBonus: number; // monthly attendance bonus (e.g. 800 Taka)
  enableHaziraBonus: boolean; // whether monthly hazira bonus is enabled
  haziraGraceMinutes: number; // grace period before marking late (e.g. 5 minutes)
  maxAllowedLateDays: number; // max allowed late days before deduction (e.g. 2 days; 3+ days deducts)
  maxAllowedAbsents: number; // max allowed unapproved absents before deduction (e.g. 0; 1+ deducts)
  dayShiftStartTime: string; // standard day shift in-time (e.g. "08:00")
  nightShiftStartTime: string; // standard night shift in-time (e.g. "20:00")
  haziraBonusPerDay?: number; // legacy compatibility
  monthlyBudgetLimit: number;
  currency: string; // '৳' or 'BDT'
  pinCode: string;
  isPinLockEnabled: boolean;
  isBiometricEnabled: boolean;
  dailyReminderEnabled: boolean;
  dailyReminderTime: string; // e.g., "20:00"
  gasWebAppUrl: string; // Google Apps Script Web App URL
  autoSyncWithSheets: boolean;
  lastSyncTimestamp?: string;
  language: 'bn' | 'en';
  activeNavIconPack?: string;
  navIcons?: {
    dashboard?: string;
    duty?: string;
    expense?: string;
    analytics?: string;
    settings?: string;
  };
}

export interface DutyRecord {
  id: string;
  date: string; // YYYY-MM-DD
  shift: ShiftType;
  inTime: string; // HH:mm
  outTime: string; // HH:mm
  breakMinutes: number;
  totalDutyHours: number;
  regularHours: number;
  overtimeHours: number;
  isHaziraGranted: boolean;
  isNightAllowanceGranted: boolean;
  isLate?: boolean;
  lateMinutes?: number;
  status?: AttendanceStatus;
  calculatedRegularPay: number;
  calculatedOvertimePay: number;
  calculatedAllowancePay: number;
  calculatedBonusPay: number;
  totalDailyEarnings: number;
  location?: LocationData;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseCategory {
  id: string;
  name: string;
  nameBn: string;
  icon: string;
  color: string;
  isCustom?: boolean;
}

export interface ExpenseRecord {
  id: string;
  date: string; // YYYY-MM-DD
  amount: number;
  categoryId: string;
  categoryName: string;
  description: string;
  paymentMethod: PaymentMethod;
  receiptImage?: string; // base64 or URL
  location?: LocationData;
  createdAt: string;
  updatedAt: string;
}

export interface IncomeRecord {
  id: string;
  date: string;
  amount: number;
  source: string;
  type: 'Salary' | 'Bonus' | 'Overtime' | 'Allowance' | 'Advance' | 'Other';
  note?: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'reminder';
  timestamp: string;
  read: boolean;
}

export interface MonthlyStats {
  monthKey: string; // YYYY-MM
  monthName: string;
  totalDutyDays: number;
  dayShiftCount: number;
  nightShiftCount: number;
  totalRegularHours: number;
  totalOvertimeHours: number;
  basicSalaryPortion: number;
  totalOvertimeEarnings: number;
  totalNightAllowanceEarnings: number;
  monthlyHaziraBonusAmount: number;
  isHaziraBonusQualified: boolean;
  isHaziraBonusGranted?: boolean;
  haziraBonusDeductionReason?: string;
  haziraDeductionReason?: string;
  totalLateDays: number;
  lateDaysCount?: number;
  totalAbsentDays: number;
  absentDaysCount?: number;
  totalHaziraBonusEarnings: number;
  grossDutyEarnings: number;
  totalExpenses: number;
  budgetLimit: number;
  budgetUsedPercent: number;
  isBudgetExceeded: boolean;
  netSavings: number;
  categoryExpenses: { [categoryId: string]: { name: string; amount: number; color: string; count: number } };
}

export interface DutyDraft {
  editingId?: string | null;
  date: string;
  status: AttendanceStatus;
  shift: ShiftType;
  inTime: string;
  outTime: string;
  breakMinutes: number;
  isNightAllowance: boolean;
  note: string;
  location?: LocationData;
  savedAt: string;
}

export interface ExpenseDraft {
  editingId?: string | null;
  amount: string;
  date: string;
  categoryId: string;
  description: string;
  paymentMethod: PaymentMethod;
  receiptImage?: string;
  location?: LocationData;
  savedAt: string;
}
