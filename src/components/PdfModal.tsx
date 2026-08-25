import React, { useRef } from 'react';
import { 
  X, 
  Printer, 
  Download, 
  Share2, 
  Check, 
  FileText, 
  Building, 
  User, 
  Calendar, 
  Clock, 
  Wallet,
  Sparkles,
  Send
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { DutyRecord, ExpenseRecord, MonthlyStats, UserProfile, UserSettings } from '../types';
import { formatCurrency, formatCurrencyDecimal } from '../services/calculationService';

interface PdfModalProps {
  stats: MonthlyStats;
  profile: UserProfile;
  settings: UserSettings;
  duties: DutyRecord[];
  expenses: ExpenseRecord[];
  onClose: () => void;
  isBn?: boolean;
}

export const PdfModal: React.FC<PdfModalProps> = ({
  stats,
  profile,
  settings,
  duties,
  expenses,
  onClose,
  isBn = true,
}) => {
  const printRef = useRef<HTMLDivElement>(null);
  const currency = settings.currency || '৳';

  // Filter items for the selected month
  const monthDuties = duties
    .filter((d) => d.date.startsWith(stats.monthKey))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const monthExpenses = expenses
    .filter((e) => e.date.startsWith(stats.monthKey))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Direct Browser Print
  const handlePrint = () => {
    window.print();
  };

  // Download PDF using jsPDF
  const handleDownloadPdf = () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'pt',
      format: 'a4',
    });

    // Clean plain text PDF representation
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('DUTY & EXPENSE TRACKER PRO', 40, 50);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text(`Monthly Salary, Duty & Expense Statement: ${stats.monthKey}`, 40, 70);

    // Employee & Company
    doc.setDrawColor(200, 200, 200);
    doc.line(40, 80, 555, 80);

    doc.setFontSize(10);
    doc.text(`Employee: ${profile.name}`, 40, 95);
    doc.text(`Designation: ${profile.designation || 'Staff'}`, 40, 110);
    doc.text(`Company: ${profile.companyName || 'N/A'}`, 320, 95);
    doc.text(`Phone: ${profile.phone}`, 320, 110);

    doc.line(40, 120, 555, 120);

    // Financial Summary
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('1. DUTY & INCOME BREAKDOWN', 40, 140);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Total Duty Days: ${stats.totalDutyDays} days (${stats.dayShiftCount} Day / ${stats.nightShiftCount} Night)`, 40, 155);
    doc.text(`Regular Basic Pay Portion: BDT ${stats.basicSalaryPortion}`, 40, 170);
    doc.text(`Overtime Hours: ${stats.totalOvertimeHours} hrs | OT Earnings: BDT ${stats.totalOvertimeEarnings}`, 40, 185);
    doc.text(`Night Shift Allowance: BDT ${stats.totalNightAllowanceEarnings}`, 40, 200);
    doc.text(`Hazira / Attendance Bonus: BDT ${stats.totalHaziraBonusEarnings}`, 40, 215);

    doc.setFont('helvetica', 'bold');
    doc.text(`TOTAL GROSS DUTY EARNINGS: BDT ${stats.grossDutyEarnings}`, 40, 235);

    // Expense Summary
    doc.line(40, 245, 555, 245);
    doc.setFontSize(12);
    doc.text('2. EXPENSE SUMMARY', 40, 265);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    let yPos = 280;
    const categoryList = Object.values(stats.categoryExpenses || {}) as Array<{ name: string; amount: number; color: string; count: number }>;
    categoryList.forEach((cat) => {
      doc.text(`• ${cat.name}: BDT ${cat.amount} (${cat.count} transactions)`, 40, yPos);
      yPos += 14;
    });

    doc.setFont('helvetica', 'bold');
    doc.text(`TOTAL MONTHLY EXPENSES: BDT ${stats.totalExpenses}`, 40, yPos + 10);

    // Net Balance
    yPos += 30;
    doc.line(40, yPos, 555, yPos);
    doc.setFontSize(14);
    doc.text(`NET MONTHLY SAVINGS / BALANCE: BDT ${stats.netSavings}`, 40, yPos + 20);

    // Footer
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.text(`Generated on ${new Date().toLocaleString()} by Duty & Expense Tracker Pro`, 40, 780);

    doc.save(`Duty_Expense_Report_${stats.monthKey}.pdf`);
  };

  // WhatsApp Share
  const handleShareWhatsApp = () => {
    const msg = `📊 *${profile.name} - মাসিক হিসাব স্টেটমেন্ট (${stats.monthName})*
🏢 কোম্পানি: ${profile.companyName || 'N/A'}

💼 *মোট ডিউটি আয়:* ${currency}${stats.grossDutyEarnings} (${stats.totalDutyDays} দিন, OT ${stats.totalOvertimeHours}h)
💸 *মোট খরচ:* ${currency}${stats.totalExpenses}
💰 *নিট সঞ্চয়:* ${currency}${stats.netSavings}

_Duty & Expense Tracker Pro PDF Report_`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-[#0d1117] border border-[#21262d] rounded-3xl max-w-lg w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Top Bar */}
        <div className="p-3.5 bg-[#0d1117] border-b border-[#21262d] flex items-center justify-between no-print">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white">
                {isBn ? 'পিডিএফ রিপোর্ট প্রিভিউ' : 'PDF Statement Preview'}
              </h3>
              <p className="text-[10px] text-slate-400">{stats.monthName} ({stats.monthKey})</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleDownloadPdf}
              className="p-1.5 px-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1 transition-all"
              title="পিডিএফ ডাউনলোড করুন"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isBn ? 'ডাউনলোড' : 'Save PDF'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="p-1.5 px-2 rounded-xl bg-[#161b22] hover:bg-[#1c2128] border border-[#21262d] text-slate-200 text-xs font-bold flex items-center gap-1 transition-all"
              title="প্রিন্ট করুন"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-[#161b22] hover:bg-[#1c2128] border border-[#21262d] text-slate-400 hover:text-white transition-colors ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable PDF Preview Container */}
        <div className="p-4 sm:p-6 overflow-y-auto bg-white text-slate-900 font-sans space-y-4" ref={printRef}>
          
          {/* Document Header */}
          <div className="border-b-2 border-slate-900 pb-3 flex items-start justify-between">
            <div>
              <h1 className="text-lg font-black text-slate-900 tracking-tight uppercase">
                Duty & Expense Tracker Pro
              </h1>
              <p className="text-xs text-slate-600 font-medium">
                {isBn ? 'মাসিক ডিউটি, ওভারটাইম ও খরচের পূর্ণাঙ্গ বিবরণী' : 'Monthly Duty, Overtime & Expense Statement'}
              </p>
            </div>

            <div className="text-right">
              <span className="text-xs font-bold bg-slate-900 text-white px-2 py-0.5 rounded">
                {stats.monthKey}
              </span>
              <p className="text-[10px] text-slate-500 mt-1">
                {new Date().toLocaleDateString('en-GB')}
              </p>
            </div>
          </div>

          {/* Employee & Company Info */}
          <div className="grid grid-cols-2 gap-3 p-3 bg-slate-100 rounded-xl text-xs">
            <div>
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">Employee Details</span>
              <span className="font-bold text-slate-900 block text-sm">{profile.name}</span>
              <span className="text-slate-700">{profile.designation || 'Supervisor'}</span>
              <p className="text-slate-500 text-[11px]">📱 {profile.phone}</p>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">Organization</span>
              <span className="font-bold text-slate-900 block text-sm">{profile.companyName || 'Pro Industrial Ltd.'}</span>
              <span className="text-slate-700">Email: {profile.email}</span>
              <p className="text-slate-500 text-[11px]">Basic Salary: {formatCurrency(settings.monthlySalary, currency)}</p>
            </div>
          </div>

          {/* 1. Duty & Earnings Summary Table */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1">
              <span>১. ডিউটি ও আয়ের বিবরণ (Duty & Earnings)</span>
            </h3>

            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-800 text-white text-[11px]">
                  <th className="p-1.5 pl-2 font-bold">বিবরণ / Item</th>
                  <th className="p-1.5 font-bold text-center">পরিমাণ / Hours</th>
                  <th className="p-1.5 pr-2 font-bold text-right">টাকা (BDT)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="p-1.5 pl-2">মোট ডিউটি উপস্থিতি (উপস্থিতির হার)</td>
                  <td className="p-1.5 text-center">{stats.totalDutyDays} দিন ({stats.dayShiftCount} ডে / {stats.nightShiftCount} নাইট)</td>
                  <td className="p-1.5 pr-2 text-right font-medium">{formatCurrency(stats.basicSalaryPortion, currency)}</td>
                </tr>
                <tr>
                  <td className="p-1.5 pl-2">ওভারটাইম আয় (OT Rate: ৳{settings.overtimeRatePerHour || 'Auto'}/hr)</td>
                  <td className="p-1.5 text-center font-bold text-indigo-700">{stats.totalOvertimeHours} ঘণ্টা</td>
                  <td className="p-1.5 pr-2 text-right font-bold text-indigo-700">{formatCurrency(stats.totalOvertimeEarnings, currency)}</td>
                </tr>
                <tr>
                  <td className="p-1.5 pl-2">নাইট শিফট অ্যালাউন্স (+৳{settings.nightShiftAllowance}/রাত)</td>
                  <td className="p-1.5 text-center">{stats.nightShiftCount} রাত</td>
                  <td className="p-1.5 pr-2 text-right font-medium">{formatCurrency(stats.totalNightAllowanceEarnings, currency)}</td>
                </tr>
                <tr>
                  <td className="p-1.5 pl-2">
                    মাসিক হাজিরা বোনাস {stats.isHaziraBonusQualified ? '(উপস্থিতি বজায় থাকায় প্রাপ্য)' : '(অনুপস্থিতি/লেটের কারণে কর্তন: ৳০)'}
                  </td>
                  <td className="p-1.5 text-center">
                    লেট: {stats.totalLateDays || 0}d | অনু: {stats.totalAbsentDays || 0}d
                  </td>
                  <td className={`p-1.5 pr-2 text-right font-bold ${stats.isHaziraBonusQualified ? 'text-emerald-700' : 'text-rose-600'}`}>
                    {formatCurrency(stats.totalHaziraBonusEarnings, currency)}
                  </td>
                </tr>
                <tr className="bg-emerald-100/70 font-black text-emerald-950">
                  <td className="p-2 pl-2" colSpan={2}>সর্বমোট অর্জিত আয় (Gross Earnings)</td>
                  <td className="p-2 pr-2 text-right text-sm">{formatCurrency(stats.grossDutyEarnings, currency)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* 2. Expense Breakdown Table */}
          <div className="space-y-1.5 pt-1">
            <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider">
              ২. মাসিক খরচের বিবরণ (Expense Breakdown)
            </h3>

            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-800 text-white text-[11px]">
                  <th className="p-1.5 pl-2 font-bold">ক্যাটাগরি</th>
                  <th className="p-1.5 font-bold text-center">লেনদেন সংখ্যা</th>
                  <th className="p-1.5 pr-2 font-bold text-right">মোট টাকা (BDT)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {(Object.values(stats.categoryExpenses || {}) as Array<{ name: string; amount: number; color: string; count: number }>).map((cat) => (
                  <tr key={cat.name}>
                    <td className="p-1.5 pl-2">{cat.name}</td>
                    <td className="p-1.5 text-center">{cat.count} বার</td>
                    <td className="p-1.5 pr-2 text-right font-medium text-rose-700">{formatCurrency(cat.amount, currency)}</td>
                  </tr>
                ))}
                <tr className="bg-rose-100/70 font-black text-rose-950">
                  <td className="p-2 pl-2" colSpan={2}>সর্বমোট মাসিক খরচ (Total Expenses)</td>
                  <td className="p-2 pr-2 text-right text-sm">{formatCurrency(stats.totalExpenses, currency)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* 3. Net Savings Final Summary Box */}
          <div className="p-3.5 bg-slate-900 text-white rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                {isBn ? 'নিট অবশিষ্ট ব্যালেন্স / সঞ্চয়' : 'Net Monthly Savings'}
              </span>
              <span className="text-xs text-slate-300">
                {isBn ? `(মোট আয় ৳${stats.grossDutyEarnings} - মোট খরচ ৳${stats.totalExpenses})` : `(Gross Income - Total Spent)`}
              </span>
            </div>

            <span className="text-lg font-black text-emerald-400">
              {formatCurrency(stats.netSavings, currency)}
            </span>
          </div>

          {/* Signature & Verification Footnote */}
          <div className="pt-6 grid grid-cols-2 gap-8 text-center text-xs text-slate-600">
            <div>
              <div className="border-t border-slate-400 pt-1 w-36 mx-auto">
                <span className="font-semibold">{profile.name}</span>
                <p className="text-[10px] text-slate-400">{isBn ? 'কর্মচারীর স্বাক্ষর' : 'Employee Signature'}</p>
              </div>
            </div>

            <div>
              <div className="border-t border-slate-400 pt-1 w-36 mx-auto">
                <span className="font-semibold">{profile.companyName || 'Authorizer'}</span>
                <p className="text-[10px] text-slate-400">{isBn ? 'অনুমোদনকারী স্বাক্ষর' : 'Authorized Signature'}</p>
              </div>
            </div>
          </div>

        </div>

        {/* Modal Bottom Actions */}
        <div className="p-3 bg-[#0d1117] border-t border-[#21262d] flex items-center justify-between no-print">
          <button
            onClick={handleShareWhatsApp}
            className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow"
          >
            <Send className="w-3.5 h-3.5 fill-slate-950" />
            {isBn ? 'WhatsApp-এ শেয়ার' : 'Share WhatsApp'}
          </button>

          <button
            onClick={onClose}
            className="py-2 px-4 rounded-xl bg-[#161b22] hover:bg-[#1c2128] border border-[#21262d] text-slate-200 text-xs font-semibold"
          >
            {isBn ? 'বন্ধ করুন' : 'Close Preview'}
          </button>
        </div>

      </div>
    </div>
  );
};
