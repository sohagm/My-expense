import { AttendanceStatus, DutyRecord, ExpenseRecord, MonthlyStats, UserSettings } from '../types';

/**
 * Calculates duty duration in hours considering overnight shifts and break deduction.
 */
export function calculateDutyHours(inTime: string, outTime: string, breakMinutes: number = 0): {
  totalDutyHours: number;
  regularHours: number;
  overtimeHours: number;
} {
  if (!inTime || !outTime) {
    return { totalDutyHours: 0, regularHours: 0, overtimeHours: 0 };
  }

  const [inH, inM] = inTime.split(':').map(Number);
  const [outH, outM] = outTime.split(':').map(Number);

  let inMinutes = inH * 60 + inM;
  let outMinutes = outH * 60 + outM;

  // If outTime is smaller or equal to inTime, it spanned overnight
  if (outMinutes <= inMinutes) {
    outMinutes += 24 * 60;
  }

  const grossMinutes = Math.max(0, outMinutes - inMinutes);
  const netMinutes = Math.max(0, grossMinutes - (breakMinutes || 0));
  const totalDutyHours = Number((netMinutes / 60).toFixed(2));

  return {
    totalDutyHours,
    regularHours: 0, // will be computed in computeDutyEarnings
    overtimeHours: 0,
  };
}

/**
 * Checks whether an in-time is considered Late according to scheduled start time and grace minutes
 */
export function checkIsLate(
  inTime: string,
  shift: 'Day' | 'Night',
  settings: UserSettings
): { isLate: boolean; lateMinutes: number; scheduledTime: string; graceMinutes: number } {
  const scheduledTime = shift === 'Night' 
    ? (settings.nightShiftStartTime || '20:00') 
    : (settings.dayShiftStartTime || '08:00');

  const graceMinutes = settings.haziraGraceMinutes !== undefined ? Number(settings.haziraGraceMinutes) : 5;

  if (!inTime || inTime === '--:--') {
    return { isLate: false, lateMinutes: 0, scheduledTime, graceMinutes };
  }

  const [inH, inM] = inTime.split(':').map(Number);
  const [schH, schM] = scheduledTime.split(':').map(Number);

  const inMinutes = inH * 60 + inM;
  const schMinutes = schH * 60 + schM;

  let lateMinutes = 0;
  if (inMinutes > schMinutes) {
    lateMinutes = inMinutes - schMinutes;
  }

  const isLate = lateMinutes >= graceMinutes;

  return { isLate, lateMinutes, scheduledTime, graceMinutes };
}

/**
 * Computes exact earnings for a duty record based on Attendance Status & User Settings
 */
export function computeDutyEarnings(
  dutyHours: number,
  shift: 'Day' | 'Night',
  settings: UserSettings,
  isHazira: boolean = true,
  isNightAllowance: boolean = true,
  status: AttendanceStatus = 'Present'
) {
  const standardHours = settings.standardDutyHours || 8;
  const dailyBasicRate = (settings.monthlySalary || 0) / (settings.dailySalaryBasis || 30);

  // If status is Absent, user earns 0 for the day
  if (status === 'Absent') {
    return {
      regularHours: 0,
      overtimeHours: 0,
      otRate: 0,
      calculatedRegularPay: 0,
      calculatedOvertimePay: 0,
      calculatedAllowancePay: 0,
      calculatedBonusPay: 0,
      totalDailyEarnings: 0,
    };
  }

  // If status is Leave (Paid leave standard)
  if (status === 'Leave') {
    const calculatedRegularPay = Number(dailyBasicRate.toFixed(2));
    return {
      regularHours: standardHours,
      overtimeHours: 0,
      otRate: 0,
      calculatedRegularPay,
      calculatedOvertimePay: 0,
      calculatedAllowancePay: 0,
      calculatedBonusPay: 0,
      totalDailyEarnings: calculatedRegularPay,
    };
  }

  // Status is Present or Late
  const regularHours = Math.min(dutyHours, standardHours);
  const overtimeHours = Math.max(0, Number((dutyHours - standardHours).toFixed(2)));
  const calculatedRegularPay = Number(dailyBasicRate.toFixed(2));

  // Determine OT Hourly Rate
  let otRate = settings.overtimeRatePerHour;
  if (settings.isAutoOtRate || !otRate || otRate <= 0) {
    const hourlyBase = dailyBasicRate / standardHours;
    otRate = hourlyBase * (settings.otMultiplier || 1.5);
  }

  const calculatedOvertimePay = Number((overtimeHours * otRate).toFixed(2));
  const calculatedAllowancePay = (shift === 'Night' && isNightAllowance) ? (settings.nightShiftAllowance || 0) : 0;
  // Daily bonus pay is 0 as Hazira Bonus is calculated on a Monthly Basis
  const calculatedBonusPay = 0;

  const totalDailyEarnings = Number(
    (calculatedRegularPay + calculatedOvertimePay + calculatedAllowancePay + calculatedBonusPay).toFixed(2)
  );

  return {
    regularHours,
    overtimeHours,
    otRate,
    calculatedRegularPay,
    calculatedOvertimePay,
    calculatedAllowancePay,
    calculatedBonusPay,
    totalDailyEarnings,
  };
}

/**
 * Calculates comprehensive stats for a given month with Attendance Check & Hazira Bonus rules:
 * - Absent days > maxAllowedAbsents (e.g. >= 1) => Hazira Bonus Deducted
 * - Late days > maxAllowedLateDays (e.g. >= 3) => Hazira Bonus Deducted
 */
export function calculateMonthlyStats(
  yearMonth: string, // format "YYYY-MM"
  duties: DutyRecord[],
  expenses: ExpenseRecord[],
  settings: UserSettings
): MonthlyStats {
  const [year, month] = yearMonth.split('-');
  const dateObj = new Date(Number(year), Number(month) - 1, 1);
  const monthName = dateObj.toLocaleDateString('bn-BD', { month: 'long', year: 'numeric' });

  // Filter duties for this month
  const monthDuties = duties.filter((d) => d.date.startsWith(yearMonth));
  const monthExpenses = expenses.filter((e) => e.date.startsWith(yearMonth));

  let totalDutyDays = 0;
  let totalAbsentDays = 0;
  let totalLateDays = 0;
  let dayShiftCount = 0;
  let nightShiftCount = 0;
  let totalRegularHours = 0;
  let totalOvertimeHours = 0;
  let basicSalaryPortion = 0;
  let totalOvertimeEarnings = 0;
  let totalNightAllowanceEarnings = 0;

  monthDuties.forEach((d) => {
    if (d.status === 'Absent') {
      totalAbsentDays++;
      return;
    }

    totalDutyDays++;

    if (d.shift === 'Night') nightShiftCount++;
    else dayShiftCount++;

    totalRegularHours += d.regularHours || 0;
    totalOvertimeHours += d.overtimeHours || 0;
    basicSalaryPortion += d.calculatedRegularPay || 0;
    totalOvertimeEarnings += d.calculatedOvertimePay || 0;
    totalNightAllowanceEarnings += d.calculatedAllowancePay || 0;

    // Check if late (either explicitly logged as Late status or calculated late)
    const lateCheck = checkIsLate(d.inTime, d.shift, settings);
    if (d.status === 'Late' || d.isLate || lateCheck.isLate) {
      totalLateDays++;
    }
  });

  // Calculate Monthly Hazira Bonus qualification & deductions
  const isEnabled = settings.enableHaziraBonus !== false;
  const monthlyHaziraBonusAmount = settings.monthlyHaziraBonus !== undefined 
    ? Number(settings.monthlyHaziraBonus) 
    : (settings.haziraBonusPerDay ? settings.haziraBonusPerDay * 20 : 800);

  const maxAllowedLate = settings.maxAllowedLateDays !== undefined ? Number(settings.maxAllowedLateDays) : 2;
  const maxAllowedAbsent = settings.maxAllowedAbsents !== undefined ? Number(settings.maxAllowedAbsents) : 0;
  const graceMins = settings.haziraGraceMinutes !== undefined ? Number(settings.haziraGraceMinutes) : 5;

  let isHaziraBonusQualified = false;
  let haziraBonusDeductionReason: string | undefined = undefined;
  let totalHaziraBonusEarnings = 0;

  if (!isEnabled) {
    isHaziraBonusQualified = false;
    totalHaziraBonusEarnings = 0;
    haziraBonusDeductionReason = 'হাজিরা বোনাস নিষ্ক্রিয় করা আছে';
  } else if (totalAbsentDays > maxAllowedAbsent && totalLateDays > maxAllowedLate) {
    isHaziraBonusQualified = false;
    totalHaziraBonusEarnings = 0;
    haziraBonusDeductionReason = `${totalAbsentDays} দিন অনুপস্থিতি এবং ${totalLateDays} দিন লেট থাকার কারণে হাজিরা বোনাস কর্তন করা হয়েছে (৳০)`;
  } else if (totalAbsentDays > maxAllowedAbsent) {
    isHaziraBonusQualified = false;
    totalHaziraBonusEarnings = 0;
    haziraBonusDeductionReason = `${totalAbsentDays} দিন অনুপস্থিতির কারণে হাজিরা বোনাস কর্তন করা হয়েছে (৳০)`;
  } else if (totalLateDays > maxAllowedLate) {
    isHaziraBonusQualified = false;
    totalHaziraBonusEarnings = 0;
    haziraBonusDeductionReason = `${totalLateDays} দিন (${graceMins}+ মিনিট) লেট থাকার কারণে হাজিরা বোনাস কর্তন করা হয়েছে (৳০)`;
  } else {
    isHaziraBonusQualified = true;
    totalHaziraBonusEarnings = monthlyHaziraBonusAmount;
    haziraBonusDeductionReason = undefined;
  }

  const grossDutyEarnings = Number(
    (basicSalaryPortion + totalOvertimeEarnings + totalNightAllowanceEarnings + totalHaziraBonusEarnings).toFixed(2)
  );

  // Calculate expenses
  let totalExpenses = 0;
  const categoryExpenses: MonthlyStats['categoryExpenses'] = {};

  monthExpenses.forEach((exp) => {
    totalExpenses += exp.amount;
    if (!categoryExpenses[exp.categoryId]) {
      categoryExpenses[exp.categoryId] = {
        name: exp.categoryName,
        amount: 0,
        color: '#6366f1',
        count: 0,
      };
    }
    categoryExpenses[exp.categoryId].amount += exp.amount;
    categoryExpenses[exp.categoryId].count += 1;
  });

  const budgetLimit = settings.monthlyBudgetLimit || 15000;
  const budgetUsedPercent = budgetLimit > 0 ? Math.min(200, Math.round((totalExpenses / budgetLimit) * 100)) : 0;
  const isBudgetExceeded = totalExpenses > budgetLimit;
  const netSavings = Number((grossDutyEarnings - totalExpenses).toFixed(2));

  return {
    monthKey: yearMonth,
    monthName,
    totalDutyDays,
    dayShiftCount,
    nightShiftCount,
    totalRegularHours: Number(totalRegularHours.toFixed(1)),
    totalOvertimeHours: Number(totalOvertimeHours.toFixed(1)),
    basicSalaryPortion: Number(basicSalaryPortion.toFixed(2)),
    totalOvertimeEarnings: Number(totalOvertimeEarnings.toFixed(2)),
    totalNightAllowanceEarnings: Number(totalNightAllowanceEarnings.toFixed(2)),
    monthlyHaziraBonusAmount,
    isHaziraBonusQualified,
    isHaziraBonusGranted: isHaziraBonusQualified,
    haziraBonusDeductionReason,
    haziraDeductionReason: haziraBonusDeductionReason,
    totalLateDays,
    lateDaysCount: totalLateDays,
    totalAbsentDays,
    absentDaysCount: totalAbsentDays,
    totalHaziraBonusEarnings: Number(totalHaziraBonusEarnings.toFixed(2)),
    grossDutyEarnings,
    totalExpenses: Number(totalExpenses.toFixed(2)),
    budgetLimit,
    budgetUsedPercent,
    isBudgetExceeded,
    netSavings,
    categoryExpenses,
  };
}

/**
 * Format currency with symbol
 */
export function formatCurrency(amount: number, currency: string = '৳'): string {
  const formatted = Math.round(amount).toLocaleString('en-IN');
  return `${currency} ${formatted}`;
}

/**
 * Format decimal currency
 */
export function formatCurrencyDecimal(amount: number, currency: string = '৳'): string {
  const formatted = amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${currency} ${formatted}`;
}

/**
 * Format Bengali numerals
 */
export function toBengaliNumerals(num: number | string): string {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/[0-9]/g, (w) => bnDigits[+w]);
}
