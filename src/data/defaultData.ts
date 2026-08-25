import { ExpenseCategory, UserProfile, UserSettings, DutyRecord, ExpenseRecord } from '../types';

export const DEFAULT_CATEGORIES: ExpenseCategory[] = [
  { id: 'cat-food', name: 'Food & Meals', nameBn: 'খাবার ও নাস্তা', icon: 'Utensils', color: '#f97316' },
  { id: 'cat-grocery', name: 'Groceries & Bazar', nameBn: 'বাজার ও কাঁচাবাজার', icon: 'ShoppingCart', color: '#10b981' },
  { id: 'cat-transport', name: 'Transport & Travel', nameBn: 'যাতায়াত ও ভাড়া', icon: 'Bus', color: '#3b82f6' },
  { id: 'cat-bills', name: 'Utility & Rent', nameBn: 'বাড়ি ভাড়া ও বিল', icon: 'Zap', color: '#8b5cf6' },
  { id: 'cat-mobile', name: 'Mobile Recharge & Net', nameBn: 'মোবাইল রিচার্জ ও নেট', icon: 'Smartphone', color: '#06b6d4' },
  { id: 'cat-medical', name: 'Health & Medicine', nameBn: 'স্বাস্থ্য ও ওষুধ', icon: 'HeartPulse', color: '#ef4444' },
  { id: 'cat-shopping', name: 'Shopping & Clothes', nameBn: 'কেনাকাটা ও পোশাক', icon: 'ShoppingBag', color: '#ec4899' },
  { id: 'cat-personal', name: 'Personal & Tea', nameBn: 'ব্যক্তিগত ও চা-পানি', icon: 'Coffee', color: '#eab308' },
  { id: 'cat-other', name: 'Others', nameBn: 'অন্যান্য খরচ', icon: 'MoreHorizontal', color: '#64748b' },
];

export const DEFAULT_PROFILE: UserProfile = {
  id: 'usr-001',
  name: 'Md. Sohag Miah',
  email: 'sohagmiah422@gmail.com',
  phone: '01712345678',
  companyName: 'Prime Garments & Tech Ltd.',
  designation: 'Senior Shift Supervisor',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
};

export const DEFAULT_SETTINGS: UserSettings = {
  monthlySalary: 28000,
  dailySalaryBasis: 30,
  standardDutyHours: 8,
  overtimeRatePerHour: 175,
  isAutoOtRate: false,
  otMultiplier: 1.5,
  nightShiftAllowance: 250,
  monthlyHaziraBonus: 800, // Monthly Hazira (Attendance) Bonus (৳800)
  enableHaziraBonus: true,
  haziraGraceMinutes: 5, // 5 minutes late threshold
  maxAllowedLateDays: 2, // 3 days late (>=3) deducts bonus
  maxAllowedAbsents: 0, // 1 day absent (>=1) deducts bonus
  dayShiftStartTime: '08:00',
  nightShiftStartTime: '20:00',
  haziraBonusPerDay: 0,
  monthlyBudgetLimit: 15000,
  currency: '৳',
  pinCode: '1234',
  isPinLockEnabled: false,
  isBiometricEnabled: false,
  dailyReminderEnabled: true,
  dailyReminderTime: '21:00',
  gasWebAppUrl: '',
  autoSyncWithSheets: false,
  language: 'bn',
};

// Helper to format date strings for current month
const getRelativeDate = (offsetDays: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return d.toISOString().split('T')[0];
};

export const INITIAL_DUTY_RECORDS: DutyRecord[] = [
  {
    id: 'duty-01',
    date: getRelativeDate(0),
    shift: 'Day',
    inTime: '08:00',
    outTime: '19:00',
    breakMinutes: 60,
    totalDutyHours: 10,
    regularHours: 8,
    overtimeHours: 2,
    isHaziraGranted: true,
    isNightAllowanceGranted: false,
    calculatedRegularPay: 933.33,
    calculatedOvertimePay: 350,
    calculatedAllowancePay: 0,
    calculatedBonusPay: 50,
    totalDailyEarnings: 1333.33,
    location: { latitude: 23.8103, longitude: 90.4125, address: 'Gazipur Industrial Zone', timestamp: new Date().toISOString() },
    note: 'General shift + 2 hours urgent batch production overtime',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'duty-02',
    date: getRelativeDate(1),
    shift: 'Night',
    inTime: '20:00',
    outTime: '07:00',
    breakMinutes: 60,
    totalDutyHours: 10,
    regularHours: 8,
    overtimeHours: 2,
    isHaziraGranted: true,
    isNightAllowanceGranted: true,
    calculatedRegularPay: 933.33,
    calculatedOvertimePay: 350,
    calculatedAllowancePay: 250,
    calculatedBonusPay: 50,
    totalDailyEarnings: 1583.33,
    note: 'Night maintenance shift + special allowance',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'duty-03',
    date: getRelativeDate(2),
    shift: 'Day',
    inTime: '08:00',
    outTime: '20:30',
    breakMinutes: 60,
    totalDutyHours: 11.5,
    regularHours: 8,
    overtimeHours: 3.5,
    isHaziraGranted: true,
    isNightAllowanceGranted: false,
    calculatedRegularPay: 933.33,
    calculatedOvertimePay: 612.5,
    calculatedAllowancePay: 0,
    calculatedBonusPay: 50,
    totalDailyEarnings: 1595.83,
    note: 'Heavy shipment delivery support',
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    updatedAt: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: 'duty-04',
    date: getRelativeDate(3),
    shift: 'Day',
    inTime: '08:00',
    outTime: '17:00',
    breakMinutes: 60,
    totalDutyHours: 8,
    regularHours: 8,
    overtimeHours: 0,
    isHaziraGranted: true,
    isNightAllowanceGranted: false,
    calculatedRegularPay: 933.33,
    calculatedOvertimePay: 0,
    calculatedAllowancePay: 0,
    calculatedBonusPay: 50,
    totalDailyEarnings: 983.33,
    note: 'Regular 8 hour duty completed on time',
    createdAt: new Date(Date.now() - 259200000).toISOString(),
    updatedAt: new Date(Date.now() - 259200000).toISOString(),
  },
  {
    id: 'duty-05',
    date: getRelativeDate(4),
    shift: 'Night',
    inTime: '20:00',
    outTime: '08:00',
    breakMinutes: 60,
    totalDutyHours: 11,
    regularHours: 8,
    overtimeHours: 3,
    isHaziraGranted: true,
    isNightAllowanceGranted: true,
    calculatedRegularPay: 933.33,
    calculatedOvertimePay: 525,
    calculatedAllowancePay: 250,
    calculatedBonusPay: 50,
    totalDailyEarnings: 1758.33,
    note: 'Overnight assembly line supervisor',
    createdAt: new Date(Date.now() - 345600000).toISOString(),
    updatedAt: new Date(Date.now() - 345600000).toISOString(),
  }
];

export const INITIAL_EXPENSE_RECORDS: ExpenseRecord[] = [
  {
    id: 'exp-01',
    date: getRelativeDate(0),
    amount: 140,
    categoryId: 'cat-food',
    categoryName: 'খাবার ও নাস্তা',
    description: 'দুপুরের খাবার ও বিকালের চা-নাস্তা',
    paymentMethod: 'Cash',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'exp-02',
    date: getRelativeDate(0),
    amount: 60,
    categoryId: 'cat-transport',
    categoryName: 'যাতায়াত ও ভাড়া',
    description: 'রিকশা ও অটো ভাড়া (ফ্যাক্টরি যাওয়া-আসা)',
    paymentMethod: 'Cash',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'exp-03',
    date: getRelativeDate(1),
    amount: 750,
    categoryId: 'cat-grocery',
    categoryName: 'বাজার ও কাঁচাবাজার',
    description: 'সাপ্তাহিক মাছ, চাল ও সবজি বাজার',
    paymentMethod: 'bKash',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'exp-04',
    date: getRelativeDate(2),
    amount: 320,
    categoryId: 'cat-mobile',
    categoryName: 'মোবাইল রিচার্জ ও নেট',
    description: 'মাসিক ইন্টারনেট প্যাকেজ ও টকটাইম',
    paymentMethod: 'Nagad',
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    updatedAt: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: 'exp-05',
    date: getRelativeDate(3),
    amount: 450,
    categoryId: 'cat-medical',
    categoryName: 'স্বাস্থ্য ও ওষুধ',
    description: 'ঠাণ্ডা-জ্বরের সিরাপ ও প্যারাসিটামল',
    paymentMethod: 'Cash',
    createdAt: new Date(Date.now() - 259200000).toISOString(),
    updatedAt: new Date(Date.now() - 259200000).toISOString(),
  }
];

// Complete Google Apps Script (Code.gs) source code
export const GOOGLE_APPS_SCRIPT_CODE = `/**
 * =========================================================================
 * Duty & Expense Tracker Pro - Google Apps Script Backend (Code.gs)
 * =========================================================================
 * 
 * Instructions to Deploy:
 * 1. Open Google Sheets (https://sheets.new)
 * 2. Go to Extensions > Apps Script
 * 3. Replace all code in Code.gs with this entire code.
 * 4. Click "Deploy" > "New Deployment"
 * 5. Select Type: "Web app"
 * 6. Execute as: "Me (your email)"
 * 7. Who has access: "Anyone" (Required for web app communication)
 * 8. Click "Deploy", Authorize access, and copy the Web App URL!
 * 9. Paste the Web App URL into Duty & Expense Tracker Pro Settings.
 * =========================================================================
 */

function doGet(e) {
  var params = e ? e.parameter : {};
  var action = params.action || 'ping';
  
  if (action === 'ping') {
    return createJsonResponse({ status: 'success', message: 'Duty & Expense Tracker Pro API is active!', timestamp: new Date().toISOString() });
  }
  
  if (action === 'fetchData') {
    return createJsonResponse(getAllDataFromSheets());
  }
  
  return createJsonResponse({ status: 'error', message: 'Unknown GET action: ' + action });
}

function doPost(e) {
  try {
    var rawData = e.postData.contents;
    var data = JSON.parse(rawData);
    var action = data.action || 'syncAll';
    
    initializeSheetsIfMissing();
    
    if (action === 'syncAll') {
      var result = syncAllData(data.payload);
      return createJsonResponse({ status: 'success', message: 'All data synchronized successfully with Google Sheets', result: result });
    }
    
    if (action === 'addDuty' || action === 'updateDuty') {
      saveDutyRecord(data.record);
      return createJsonResponse({ status: 'success', message: 'Duty record saved to Google Sheets' });
    }
    
    if (action === 'deleteDuty') {
      deleteRecordById('Duty', data.id);
      return createJsonResponse({ status: 'success', message: 'Duty record deleted from Google Sheets' });
    }
    
    if (action === 'addExpense' || action === 'updateExpense') {
      saveExpenseRecord(data.record);
      return createJsonResponse({ status: 'success', message: 'Expense record saved to Google Sheets' });
    }
    
    if (action === 'deleteExpense') {
      deleteRecordById('Expenses', data.id);
      return createJsonResponse({ status: 'success', message: 'Expense record deleted from Google Sheets' });
    }
    
    if (action === 'saveSettings') {
      saveUserSettings(data.settings, data.profile);
      return createJsonResponse({ status: 'success', message: 'Settings saved to Google Sheets' });
    }
    
    return createJsonResponse({ status: 'error', message: 'Unhandled action: ' + action });
  } catch (err) {
    return createJsonResponse({ status: 'error', message: err.toString() });
  }
}

function createJsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function initializeSheetsIfMissing() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  
  var sheetsDef = [
    { name: 'Users', headers: ['ID', 'Name', 'Email', 'Phone', 'Company', 'Designation', 'AvatarUrl', 'UpdatedAt'] },
    { name: 'Settings', headers: ['Key', 'Value', 'UpdatedAt'] },
    { name: 'Duty', headers: ['ID', 'Date', 'Shift', 'InTime', 'OutTime', 'BreakMinutes', 'TotalHours', 'RegularHours', 'OvertimeHours', 'Hazira', 'NightAllowance', 'TotalEarnings', 'Note', 'Location', 'CreatedAt'] },
    { name: 'Expenses', headers: ['ID', 'Date', 'Amount', 'CategoryID', 'CategoryName', 'Description', 'PaymentMethod', 'ReceiptImage', 'Location', 'CreatedAt'] },
    { name: 'Categories', headers: ['ID', 'Name', 'NameBn', 'Icon', 'Color', 'IsCustom'] },
    { name: 'Income', headers: ['ID', 'Date', 'Amount', 'Source', 'Type', 'Note', 'CreatedAt'] }
  ];
  
  sheetsDef.forEach(function(item) {
    var sheet = ss.getSheetByName(item.name);
    if (!sheet) {
      sheet = ss.insertSheet(item.name);
      sheet.appendRow(item.headers);
      sheet.getRange(1, 1, 1, item.headers.length)
        .setFontWeight('bold')
        .setBackground('#1e293b')
        .setFontColor('#ffffff');
      sheet.setFrozenRows(1);
    }
  });
}

function syncAllData(payload) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  initializeSheetsIfMissing();
  
  if (payload.profile) {
    var uSheet = ss.getSheetByName('Users');
    uSheet.getRange('A2:H').clearContent();
    var p = payload.profile;
    uSheet.appendRow([p.id || 'usr-1', p.name || '', p.email || '', p.phone || '', p.companyName || '', p.designation || '', p.avatarUrl || '', new Date().toISOString()]);
  }
  
  if (payload.settings) {
    var sSheet = ss.getSheetByName('Settings');
    sSheet.getRange('A2:C').clearContent();
    var s = payload.settings;
    for (var key in s) {
      if (s.hasOwnProperty(key)) {
        sSheet.appendRow([key, JSON.stringify(s[key]), new Date().toISOString()]);
      }
    }
  }
  
  if (payload.duties && Array.isArray(payload.duties)) {
    var dSheet = ss.getSheetByName('Duty');
    dSheet.getRange('A2:O').clearContent();
    payload.duties.forEach(function(d) {
      dSheet.appendRow([
        d.id, d.date, d.shift, d.inTime, d.outTime, d.breakMinutes,
        d.totalDutyHours, d.regularHours, d.overtimeHours,
        d.isHaziraGranted ? 'YES' : 'NO',
        d.isNightAllowanceGranted ? 'YES' : 'NO',
        d.totalDailyEarnings, d.note || '',
        d.location ? (d.location.address || (d.location.latitude + ',' + d.location.longitude)) : '',
        d.createdAt || new Date().toISOString()
      ]);
    });
  }
  
  if (payload.expenses && Array.isArray(payload.expenses)) {
    var eSheet = ss.getSheetByName('Expenses');
    eSheet.getRange('A2:J').clearContent();
    payload.expenses.forEach(function(ex) {
      eSheet.appendRow([
        ex.id, ex.date, ex.amount, ex.categoryId, ex.categoryName,
        ex.description, ex.paymentMethod, ex.receiptImage ? 'Has Image' : '',
        ex.location ? (ex.location.address || (ex.location.latitude + ',' + ex.location.longitude)) : '',
        ex.createdAt || new Date().toISOString()
      ]);
    });
  }
  
  return { success: true, syncedAt: new Date().toISOString() };
}

function getAllDataFromSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  initializeSheetsIfMissing();
  
  var dSheet = ss.getSheetByName('Duty');
  var dData = dSheet.getDataRange().getValues();
  var duties = [];
  for (var i = 1; i < dData.length; i++) {
    var row = dData[i];
    if (row[0]) {
      duties.push({
        id: row[0],
        date: row[1],
        shift: row[2],
        inTime: row[3],
        outTime: row[4],
        breakMinutes: Number(row[5]) || 0,
        totalDutyHours: Number(row[6]) || 0,
        regularHours: Number(row[7]) || 0,
        overtimeHours: Number(row[8]) || 0,
        isHaziraGranted: row[9] === 'YES',
        isNightAllowanceGranted: row[10] === 'YES',
        totalDailyEarnings: Number(row[11]) || 0,
        note: row[12] || '',
        createdAt: row[14] || ''
      });
    }
  }
  
  var eSheet = ss.getSheetByName('Expenses');
  var eData = eSheet.getDataRange().getValues();
  var expenses = [];
  for (var j = 1; j < eData.length; j++) {
    var erow = eData[j];
    if (erow[0]) {
      expenses.push({
        id: erow[0],
        date: erow[1],
        amount: Number(erow[2]) || 0,
        categoryId: erow[3],
        categoryName: erow[4],
        description: erow[5],
        paymentMethod: erow[6],
        createdAt: erow[9] || ''
      });
    }
  }
  
  return { status: 'success', duties: duties, expenses: expenses, timestamp: new Date().toISOString() };
}

function deleteRecordById(sheetName, id) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return;
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][0] == id) {
      sheet.deleteRow(i + 1);
      break;
    }
  }
}
`;
