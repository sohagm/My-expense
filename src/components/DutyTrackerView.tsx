import React, { useState, useEffect, useMemo } from 'react';
import { 
  Clock, 
  Calendar, 
  Sun, 
  Moon, 
  MapPin, 
  Check, 
  AlertCircle, 
  Trash2, 
  Edit3, 
  Plus, 
  Sparkles,
  Info,
  ChevronDown,
  Navigation,
  FileSpreadsheet,
  Award,
  AlertTriangle,
  UserX,
  UserCheck,
  Clock3,
  Palmtree,
  ShieldAlert,
  Save,
  RotateCcw
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AttendanceStatus, DutyDraft, DutyRecord, LocationData, ShiftType, UserSettings } from '../types';
import { calculateDutyHours, computeDutyEarnings, formatCurrency, checkIsLate, calculateMonthlyStats } from '../services/calculationService';
import { getCurrentLocation, playSuccessSound, getStoredDutyDraft, saveStoredDutyDraft, clearStoredDutyDraft } from '../services/storageService';

interface DutyTrackerViewProps {
  duties: DutyRecord[];
  settings: UserSettings;
  onSaveDuty: (duty: DutyRecord) => Promise<void>;
  onDeleteDuty: (id: string) => Promise<void>;
  isBn?: boolean;
}

export const DutyTrackerView: React.FC<DutyTrackerViewProps> = ({
  duties,
  settings,
  onSaveDuty,
  onDeleteDuty,
  isBn = true,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [date, setDate] = useState<string>(todayStr);
  const [status, setStatus] = useState<AttendanceStatus>('Present');
  const [shift, setShift] = useState<ShiftType>('Day');
  const [inTime, setInTime] = useState<string>(settings.dayShiftStartTime || '08:00');
  const [outTime, setOutTime] = useState<string>('17:00');
  const [breakMinutes, setBreakMinutes] = useState<number>(60);
  const [isNightAllowance, setIsNightAllowance] = useState<boolean>(false);
  const [note, setNote] = useState<string>('');
  const [location, setLocation] = useState<LocationData | undefined>(undefined);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Draft Auto-Save State
  const [lastDraftSavedTime, setLastDraftSavedTime] = useState<string | null>(null);
  const [hasRestoredDraft, setHasRestoredDraft] = useState<boolean>(false);
  const [isDraftSaving, setIsDraftSaving] = useState<boolean>(false);

  // 1. Initial Draft Restoration on mount
  useEffect(() => {
    const draft = getStoredDutyDraft();
    if (draft && !editingId) {
      if (draft.date) setDate(draft.date);
      if (draft.status) setStatus(draft.status);
      if (draft.shift) setShift(draft.shift);
      if (draft.inTime) setInTime(draft.inTime);
      if (draft.outTime) setOutTime(draft.outTime);
      if (typeof draft.breakMinutes === 'number') setBreakMinutes(draft.breakMinutes);
      if (typeof draft.isNightAllowance === 'boolean') setIsNightAllowance(draft.isNightAllowance);
      if (draft.note) setNote(draft.note);
      if (draft.location) setLocation(draft.location);
      if (draft.editingId) setEditingId(draft.editingId);
      setHasRestoredDraft(true);
      if (draft.savedAt) {
        setLastDraftSavedTime(new Date(draft.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      }
    }
  }, []);

  // 2. 5-Second Interval Auto-Save & beforeunload
  useEffect(() => {
    const saveCurrentDraft = () => {
      const draftData: DutyDraft = {
        editingId,
        date,
        status,
        shift,
        inTime,
        outTime,
        breakMinutes,
        isNightAllowance,
        note,
        location,
        savedAt: new Date().toISOString(),
      };
      saveStoredDutyDraft(draftData);
      setIsDraftSaving(true);
      setLastDraftSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setTimeout(() => setIsDraftSaving(false), 1200);
    };

    // Auto-save every 5 seconds (5000ms)
    const interval = setInterval(() => {
      saveCurrentDraft();
    }, 5000);

    // Save immediately before window/tab unloads or closes
    const handleBeforeUnload = () => {
      saveCurrentDraft();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(interval);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [editingId, date, status, shift, inTime, outTime, breakMinutes, isNightAllowance, note, location]);

  const handleDiscardDraft = () => {
    clearStoredDutyDraft();
    setHasRestoredDraft(false);
    setLastDraftSavedTime(null);
    handleResetForm();
  };

  // Filter State
  const [filterMonth, setFilterMonth] = useState<string>('all');
  const [filterShift, setFilterShift] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Double Entry Detection: Check if a duty already exists on selected date
  const existingDutyForDate = duties.find((d) => d.date === date && d.id !== editingId);

  // Update default shift times when shift type changes
  const handleShiftChange = (newShift: ShiftType) => {
    setShift(newShift);
    if (newShift === 'Night') {
      const defaultStart = status === 'Late' ? '20:30' : (settings.nightShiftStartTime || '20:00');
      setInTime(defaultStart);
      setOutTime('06:00');
      setIsNightAllowance(true);
    } else {
      const defaultStart = status === 'Late' ? '08:30' : (settings.dayShiftStartTime || '08:00');
      setInTime(defaultStart);
      setOutTime('17:00');
      setIsNightAllowance(false);
    }
  };

  // Handle Attendance Check status changes
  const handleStatusChange = (newStatus: AttendanceStatus) => {
    setStatus(newStatus);
    if (newStatus === 'Late') {
      // If currently set to on-time, offset inTime by 20 mins as convenience
      const defaultStart = shift === 'Night' ? (settings.nightShiftStartTime || '20:00') : (settings.dayShiftStartTime || '08:00');
      const [h, m] = defaultStart.split(':').map(Number);
      const lateM = m + 20;
      const newH = String(h + Math.floor(lateM / 60)).padStart(2, '0');
      const newMStr = String(lateM % 60).padStart(2, '0');
      setInTime(`${newH}:${newMStr}`);
    } else if (newStatus === 'Present') {
      setInTime(shift === 'Night' ? (settings.nightShiftStartTime || '20:00') : (settings.dayShiftStartTime || '08:00'));
    }
  };

  // Calculate live late status
  const lateCheck = checkIsLate(inTime, shift, settings);
  const isConsideredLate = status === 'Late' || (status === 'Present' && lateCheck.isLate);

  // Calculate live preview metrics
  const isWorking = status === 'Present' || status === 'Late';
  const rawHours = isWorking 
    ? calculateDutyHours(inTime, outTime, breakMinutes)
    : { totalDutyHours: 0, regularHours: 0, overtimeHours: 0 };

  const earningsPreview = computeDutyEarnings(
    rawHours.totalDutyHours,
    shift,
    settings,
    !isConsideredLate,
    shift === 'Night' && isNightAllowance,
    status
  );

  // Month-to-date stats for active month
  const currentMonthKey = date.substring(0, 7);
  const currentMonthStats = useMemo(() => {
    return calculateMonthlyStats(currentMonthKey, duties, [], settings);
  }, [currentMonthKey, duties, settings]);

  // Load existing duty into form for editing
  const handleEditRecord = (record: DutyRecord) => {
    setEditingId(record.id);
    setDate(record.date);
    setStatus(record.status || (record.isLate ? 'Late' : 'Present'));
    setShift(record.shift);
    setInTime(record.inTime);
    setOutTime(record.outTime);
    setBreakMinutes(record.breakMinutes || 0);
    setIsNightAllowance(record.isNightAllowanceGranted);
    setNote(record.note || '');
    setLocation(record.location);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetForm = () => {
    clearStoredDutyDraft();
    setHasRestoredDraft(false);
    setLastDraftSavedTime(null);
    setEditingId(null);
    setDate(todayStr);
    setStatus('Present');
    setShift('Day');
    setInTime(settings.dayShiftStartTime || '08:00');
    setOutTime('17:00');
    setBreakMinutes(60);
    setIsNightAllowance(false);
    setNote('');
    setLocation(undefined);
  };

  const handleCaptureLocation = async () => {
    setIsFetchingLocation(true);
    try {
      const loc = await getCurrentLocation();
      if (loc) {
        setLocation(loc);
      }
    } finally {
      setIsFetchingLocation(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (existingDutyForDate && !editingId) {
      alert(isBn ? 'এই তারিখে ইতোমধ্যে একটি ডিউটি এন্ট্রি করা আছে! দয়া করে সেই রেকর্ডটি এডিট করুন।' : 'A duty entry already exists on this date! Please edit the existing record.');
      return;
    }

    setIsSaving(true);

    const isPresentOrLate = status === 'Present' || status === 'Late';
    const computedLate = isPresentOrLate ? checkIsLate(inTime, shift, settings) : { isLate: false, lateMinutes: 0 };
    const effectiveIsLate = status === 'Late' || computedLate.isLate;
    const effectiveLateMinutes = status === 'Late' && computedLate.lateMinutes === 0 ? 15 : computedLate.lateMinutes;

    const newRecord: DutyRecord = {
      id: editingId || `duty-${Date.now()}`,
      date,
      status,
      shift,
      inTime: isPresentOrLate ? inTime : '--:--',
      outTime: isPresentOrLate ? outTime : '--:--',
      breakMinutes: isPresentOrLate ? breakMinutes : 0,
      totalDutyHours: rawHours.totalDutyHours,
      regularHours: earningsPreview.regularHours,
      overtimeHours: earningsPreview.overtimeHours,
      isHaziraGranted: status === 'Present' && !effectiveIsLate,
      isLate: effectiveIsLate,
      lateMinutes: effectiveLateMinutes,
      isNightAllowanceGranted: isPresentOrLate && shift === 'Night' && isNightAllowance,
      calculatedRegularPay: earningsPreview.calculatedRegularPay,
      calculatedOvertimePay: earningsPreview.calculatedOvertimePay,
      calculatedAllowancePay: earningsPreview.calculatedAllowancePay,
      calculatedBonusPay: 0, // Monthly Hazira bonus handles bonus on aggregate
      totalDailyEarnings: earningsPreview.totalDailyEarnings,
      location,
      note: note.trim() || undefined,
      createdAt: editingId ? (duties.find(d => d.id === editingId)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await onSaveDuty(newRecord);
      clearStoredDutyDraft();
      setHasRestoredDraft(false);
      setLastDraftSavedTime(null);
      playSuccessSound();
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.8 } });
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
      handleResetForm();
    } finally {
      setIsSaving(false);
    }
  };

  // Filter list of duties
  const filteredDuties = duties.filter((d) => {
    if (filterShift !== 'all' && d.shift !== filterShift) return false;
    if (filterMonth !== 'all' && !d.date.startsWith(filterMonth)) return false;
    if (filterStatus !== 'all') {
      const itemStatus = d.status || (d.isLate ? 'Late' : 'Present');
      if (itemStatus !== filterStatus) return false;
    }
    return true;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Aggregate summary of filtered duties
  const filteredTotalDays = filteredDuties.length;
  const filteredTotalOT = filteredDuties.reduce((sum, d) => sum + (d.overtimeHours || 0), 0);
  const filteredTotalEarnings = filteredDuties.reduce((sum, d) => sum + (d.totalDailyEarnings || 0), 0);

  const currency = settings.currency || '৳';

  return (
    <div className="space-y-4 pb-20 max-w-md mx-auto px-3.5 pt-2 animate-in fade-in duration-200">
      
      {/* Toast Notification */}
      {showSuccessToast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-emerald-500 text-slate-950 px-4 py-2 rounded-2xl shadow-xl font-bold text-xs flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
          <Check className="w-4 h-4" />
          {isBn ? 'ডিউটি ও উপস্থিতি সফলভাবে সংরক্ষিত হয়েছে!' : 'Duty & Attendance saved successfully!'}
        </div>
      )}

      {/* Header Banner */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-400" />
            {isBn ? 'ডিউটি ও উপস্থিতি ট্র্যাকার' : 'Duty & Attendance Tracker'}
          </h2>
          <p className="text-xs text-slate-400">
            {isBn ? 'উপস্থিতি যাচাই (Present/Absent/Late), ইন/আউট ও বোনাস হিসাব' : 'Attendance check (Present/Absent/Late), shifts & bonus'}
          </p>
        </div>

        {editingId && (
          <button
            onClick={handleResetForm}
            className="px-2.5 py-1 text-xs font-bold rounded-xl bg-[#161b22] border border-[#21262d] text-amber-400 hover:bg-[#1c2128] transition-colors"
          >
            {isBn ? 'নতুন এন্ট্রি' : 'New Entry'}
          </button>
        )}
      </div>

      {/* Main Duty Entry Card */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-[#0d1117] border border-[#21262d] p-4 shadow-xl space-y-3.5 relative overflow-hidden"
      >
        <div className="flex items-center justify-between pb-2 border-b border-[#21262d]">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              {editingId ? (isBn ? 'ডিউটি রেকর্ড সম্পাদনা' : 'Edit Duty Record') : (isBn ? 'আজকের ডিউটি ও উপস্থিতি এন্ট্রি' : 'Daily Duty & Attendance Form')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {lastDraftSavedTime && (
              <span className="text-[10px] text-slate-400 flex items-center gap-1 bg-[#161b22] px-2 py-0.5 rounded-lg border border-[#21262d]" title="৫ সেকেন্ড পর পর ড্রাফট সেভ হয়">
                <Save className={`w-3 h-3 ${isDraftSaving ? 'text-emerald-400 animate-pulse' : 'text-blue-400'}`} />
                {isDraftSaving ? (isBn ? 'সেভ হচ্ছে...' : 'Saving...') : `${isBn ? 'ড্রাফট:' : 'Draft:'} ${lastDraftSavedTime}`}
              </span>
            )}
            {hasRestoredDraft && (
              <button
                type="button"
                onClick={handleDiscardDraft}
                className="text-[10px] text-rose-400 hover:text-rose-300 flex items-center gap-0.5 bg-rose-500/10 px-1.5 py-0.5 rounded-lg border border-rose-500/20 cursor-pointer"
                title={isBn ? 'ড্রাফট বাতিল করুন' : 'Discard Draft'}
              >
                <RotateCcw className="w-3 h-3" />
                {isBn ? 'মুছুন' : 'Discard'}
              </button>
            )}
            <span className="text-[10px] text-slate-400">
              {isBn ? `স্ট্যান্ডার্ড: ${settings.standardDutyHours} ঘণ্টা` : `Std: ${settings.standardDutyHours} hrs`}
            </span>
          </div>
        </div>

        {/* Double Entry Warning Banner if date already exists */}
        {existingDutyForDate && !editingId && (
          <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs space-y-1.5 animate-in fade-in">
            <div className="flex items-center gap-1.5 font-bold">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
              {isBn ? 'একদিনেই ডাবল এন্ট্রি রেস্ট্রিকশন!' : 'Same-Day Double Entry Restriction!'}
            </div>
            <p className="text-[11px] opacity-90">
              {isBn 
                ? `এই তারিখে (${date}) ইতোমধ্যে একটি ডিউটি এন্ট্রি আছে (${existingDutyForDate.shift} শিফট, ${existingDutyForDate.totalDutyHours} ঘণ্টা)।`
                : `A duty entry already exists on ${date} (${existingDutyForDate.shift} shift, ${existingDutyForDate.totalDutyHours}h).`}
            </p>
            <button
              type="button"
              onClick={() => handleEditRecord(existingDutyForDate)}
              className="mt-1 px-3 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1"
            >
              <Edit3 className="w-3 h-3" />
              {isBn ? 'পূর্ববর্তী রেকর্ডটি এডিট করুন' : 'Edit Existing Record'}
            </button>
          </div>
        )}

        {/* 1. ATTENDANCE CHECK SELECTOR (Present / Late / Absent / Leave) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
              {isBn ? 'উপস্থিতি যাচাই (Attendance Check)' : 'Attendance Check'}
            </label>
            <span className="text-[10px] text-slate-400">
              {isBn ? 'হাজিরা ও বোনাস নির্ধারণ' : 'Bonus criteria'}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5 bg-[#161b22] p-1.5 rounded-2xl border border-[#21262d]">
            {/* Present Button */}
            <button
              type="button"
              id="attendance-check-present"
              onClick={() => handleStatusChange('Present')}
              className={`py-2 px-1 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                status === 'Present'
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/25 scale-[1.02]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#1c2128]'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span className="text-[11px] leading-tight">{isBn ? 'উপস্থিত' : 'Present'}</span>
            </button>

            {/* Late Button */}
            <button
              type="button"
              id="attendance-check-late"
              onClick={() => handleStatusChange('Late')}
              className={`py-2 px-1 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                status === 'Late'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/25 scale-[1.02]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#1c2128]'
              }`}
            >
              <Clock3 className="w-4 h-4" />
              <span className="text-[11px] leading-tight">{isBn ? 'লেট' : 'Late'}</span>
            </button>

            {/* Absent Button */}
            <button
              type="button"
              id="attendance-check-absent"
              onClick={() => handleStatusChange('Absent')}
              className={`py-2 px-1 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                status === 'Absent'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/25 scale-[1.02]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#1c2128]'
              }`}
            >
              <UserX className="w-4 h-4" />
              <span className="text-[11px] leading-tight">{isBn ? 'অনুপস্থিত' : 'Absent'}</span>
            </button>

            {/* Leave Button */}
            <button
              type="button"
              id="attendance-check-leave"
              onClick={() => handleStatusChange('Leave')}
              className={`py-2 px-1 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                status === 'Leave'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25 scale-[1.02]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#1c2128]'
              }`}
            >
              <Palmtree className="w-4 h-4" />
              <span className="text-[11px] leading-tight">{isBn ? 'ছুটি' : 'Leave'}</span>
            </button>
          </div>
        </div>

        {/* ATTENDANCE CHECK NOTICES & HAZIRA BONUS DEDUCTION IMPACT */}
        {status === 'Absent' && (
          <div className="p-3 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs space-y-1.5 animate-in fade-in">
            <span className="font-bold flex items-center gap-1.5 text-rose-400 text-xs">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              {isBn ? 'অনুপস্থিতি (Absent) ও বোনাস কর্তন সতর্কতা:' : 'Absence Penalty & Bonus Deduction:'}
            </span>
            <p className="text-[11px] leading-relaxed text-rose-200">
              {isBn 
                ? `⚠️ ১ দিন অনুপস্থিতির কারণে চলতি মাসের সম্পূর্ণ মাসিক হাজিরা বোনাস (৳${settings.monthlyHaziraBonus || 800}) কর্তন করা হবে। আজকের দৈনিক কাজের ঘণ্টা ও আয়: ৳০।` 
                : `⚠️ 1 day absence will deduct the full monthly attendance bonus (৳${settings.monthlyHaziraBonus || 800}). Daily hours & earnings: ৳0.`}
            </p>
          </div>
        )}

        {status === 'Late' && (
          <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs space-y-1.5 animate-in fade-in">
            <span className="font-bold flex items-center gap-1.5 text-amber-400 text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {isBn ? 'দেরিতে উপস্থিতি (Late Entry) ও বোনাস নীতি:' : 'Late Entry Policy & Attendance Bonus:'}
            </span>
            <p className="text-[11px] leading-relaxed text-amber-200">
              {isBn 
                ? `⚠️ নির্ধারিত সময়ের (${shift === 'Night' ? (settings.nightShiftStartTime || '20:00') : (settings.dayShiftStartTime || '08:00')}) পরে আগমন রেকর্ড করা হয়েছে। নীতি অনুযায়ী মাসে ${settings.maxAllowedLateDays !== undefined ? settings.maxAllowedLateDays : 2} দিনের বেশি লেট হলে সম্পূর্ণ হাজিরা বোনাস (৳${settings.monthlyHaziraBonus || 800}) কাটা যাবে।`
                : `⚠️ Logged as late arrival. Exceeding ${settings.maxAllowedLateDays !== undefined ? settings.maxAllowedLateDays : 2} late days in a month deducts the monthly bonus (৳${settings.monthlyHaziraBonus || 800}).`}
            </p>
          </div>
        )}

        {status === 'Leave' && (
          <div className="p-3 rounded-2xl bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs space-y-1 animate-in fade-in">
            <span className="font-bold flex items-center gap-1.5 text-blue-400 text-xs">
              <Palmtree className="w-4 h-4 shrink-0" />
              {isBn ? 'অনুমোদিত ছুটি (Approved Leave):' : 'Approved Leave Record:'}
            </span>
            <p className="text-[11px] leading-relaxed text-blue-200">
              {isBn 
                ? '🏖️ অনুমোদিত ছুটির জন্য নিয়মিত বেসিক পে প্রযোজ্য থাকবে, কিন্তু ওভারটাইম বা অতিরিক্ত বোনাস নেই।' 
                : '🏖️ Regular basic pay applies, but no overtime or extra shift allowance.'}
            </p>
          </div>
        )}

        {/* Date & Shift Row */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* Date */}
          <div>
            <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
              {isBn ? 'তারিখ (Date)' : 'Date'}
            </label>
            <input
              type="date"
              id="duty-input-date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-medium"
            />
          </div>

          {/* Shift Selector */}
          <div>
            <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
              {isBn ? 'শিফট (Shift)' : 'Shift'}
            </label>
            <div className="grid grid-cols-2 gap-1 bg-[#161b22] p-1 rounded-2xl border border-[#21262d]">
              <button
                type="button"
                id="duty-shift-day-btn"
                onClick={() => handleShiftChange('Day')}
                disabled={status === 'Absent'}
                className={`py-1 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                  shift === 'Day'
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                {isBn ? 'ডে' : 'Day'}
              </button>

              <button
                type="button"
                id="duty-shift-night-btn"
                onClick={() => handleShiftChange('Night')}
                disabled={status === 'Absent'}
                className={`py-1 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                  shift === 'Night'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                {isBn ? 'নাইট' : 'Night'}
              </button>
            </div>
          </div>
        </div>

        {/* Time Inputs (For Present and Late) */}
        {isWorking && (
          <>
            <div className="grid grid-cols-3 gap-2">
              {/* In Time */}
              <div>
                <label className="text-[11px] font-semibold text-slate-300 mb-1 block flex items-center justify-between">
                  <span>{isBn ? 'ইন টাইম (In)' : 'In Time'}</span>
                  {status === 'Late' && <span className="text-[9px] text-amber-400 font-bold">Late</span>}
                </label>
                <input
                  type="time"
                  id="duty-input-in-time"
                  value={inTime}
                  onChange={(e) => setInTime(e.target.value)}
                  required
                  className={`w-full bg-[#161b22] border rounded-2xl px-2 py-2 text-xs text-white text-center focus:outline-none font-bold ${
                    isConsideredLate ? 'border-amber-500/60 text-amber-300' : 'border-[#21262d] focus:border-blue-500'
                  }`}
                />
              </div>

              {/* Out Time */}
              <div>
                <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                  {isBn ? 'আউট টাইম (Out)' : 'Out Time'}
                </label>
                <input
                  type="time"
                  id="duty-input-out-time"
                  value={outTime}
                  onChange={(e) => setOutTime(e.target.value)}
                  required
                  className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-2 py-2 text-xs text-white text-center focus:outline-none focus:border-blue-500 font-bold"
                />
              </div>

              {/* Break Duration */}
              <div>
                <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                  {isBn ? 'বিরতি (Break)' : 'Break'}
                </label>
                <select
                  id="duty-input-break"
                  value={breakMinutes}
                  onChange={(e) => setBreakMinutes(Number(e.target.value))}
                  className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-2 py-2 text-xs text-white text-center focus:outline-none focus:border-blue-500 font-medium"
                >
                  <option value={0}>{isBn ? 'নেই' : 'None'}</option>
                  <option value={30}>30 min</option>
                  <option value={45}>45 min</option>
                  <option value={60}>60 min (1h)</option>
                  <option value={90}>90 min (1.5h)</option>
                </select>
              </div>
            </div>

            {/* Live Late Detection Notice */}
            <div className="flex items-center justify-between text-xs px-1">
              {isConsideredLate ? (
                <span className="text-[11px] text-amber-400 font-bold bg-amber-500/10 border border-amber-500/25 px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 w-full">
                  <Clock3 className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                  {isBn 
                    ? `⚠️ ${lateCheck.lateMinutes > 0 ? `${lateCheck.lateMinutes} মিনিট লেট` : 'লেট উপস্থিতি'} (নির্ধারিত: ${shift === 'Night' ? (settings.nightShiftStartTime || '20:00') : (settings.dayShiftStartTime || '08:00')} + ${settings.haziraGraceMinutes || 5} মি. গ্রেস)` 
                    : `⚠️ ${lateCheck.lateMinutes > 0 ? `${lateCheck.lateMinutes} mins late` : 'Late arrival logged'}`}
                </span>
              ) : (
                <span className="text-[11px] text-emerald-400 font-medium bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 w-full">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  {isBn 
                    ? `✅ অন-টাইম উপস্থিতি (নির্ধারিত: ${shift === 'Night' ? (settings.nightShiftStartTime || '20:00') : (settings.dayShiftStartTime || '08:00')})` 
                    : '✅ On-Time Attendance Verified'}
                </span>
              )}
            </div>

            {/* Shift Allowance & Monthly Hazira Info */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="p-2 rounded-2xl bg-[#161b22] border border-amber-500/30 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="text-[10px] text-slate-400 block">{isBn ? 'হাজিরা বোনাস' : 'Hazira Bonus'}</span>
                  <span className="text-[11px] font-bold text-amber-300">
                    ৳{settings.monthlyHaziraBonus || 800} / {isBn ? 'মাসিক' : 'mo'}
                  </span>
                </div>
              </div>

              <label className={`flex items-center gap-2 p-2 rounded-2xl border cursor-pointer select-none ${
                shift === 'Night' ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-[#161b22]/50 border-[#21262d] opacity-60'
              }`}>
                <input
                  type="checkbox"
                  id="duty-check-night-allowance"
                  checked={isNightAllowance}
                  onChange={(e) => setIsNightAllowance(e.target.checked)}
                  disabled={shift !== 'Night'}
                  className="w-4 h-4 text-indigo-500 rounded bg-[#0d1117] border-[#30363d] focus:ring-indigo-500"
                />
                <span className="text-[11px] text-slate-300 font-medium">
                  {isBn ? `নাইট ভাতা (+৳${settings.nightShiftAllowance})` : `Night (+৳${settings.nightShiftAllowance})`}
                </span>
              </label>
            </div>
          </>
        )}

        {/* Live Automatic Overtime & Earnings Calculator Box */}
        <div className="p-3 rounded-2xl bg-[#161b22] border border-blue-500/30 shadow-inner space-y-2">
          <div className="flex items-center justify-between text-xs pb-1.5 border-b border-[#21262d]">
            <span className="font-bold text-slate-300 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-blue-400" />
              {isBn ? 'স্বয়ংক্রিয় ডিউটি ও OT হিসাব' : 'Calculated Duty & Overtime'}
            </span>
            <span className="font-extrabold text-blue-400">
              {rawHours.totalDutyHours} {isBn ? 'ঘণ্টা মোট' : 'hrs total'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 block">{isBn ? 'স্ট্যান্ডার্ড ডিউটি:' : 'Regular Hours:'}</span>
              <span className="font-semibold text-slate-200">{earningsPreview.regularHours} hrs (৳{earningsPreview.calculatedRegularPay})</span>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 block">{isBn ? 'ওভারটাইম (OT):' : 'Overtime Hours:'}</span>
              <span className="font-bold text-indigo-400">
                {earningsPreview.overtimeHours} hrs (৳{earningsPreview.calculatedOvertimePay})
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-[#21262d]">
            <span className="text-xs font-bold text-slate-300">
              {isBn ? 'আজকের আনুমানিক মোট আয়:' : "Day's Total Pay:"}
            </span>
            <span className="text-base font-black text-emerald-400">
              {formatCurrency(earningsPreview.totalDailyEarnings, currency)}
            </span>
          </div>
        </div>

        {/* Monthly Attendance Standing Health Chip */}
        {settings.enableHaziraBonus && (
          <div className="p-2.5 rounded-2xl bg-[#161b22] border border-[#21262d] text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 block">
                  {isBn ? 'চলতি মাসের হাজিরা স্ট্যাটাস:' : 'Monthly Attendance Standing:'}
                </span>
                <span className="text-[11px] font-bold text-slate-200">
                  {isBn 
                    ? `লেট: ${currentMonthStats.totalLateDays}/${settings.maxAllowedLateDays || 2} দিন • অনুপস্থিতি: ${currentMonthStats.totalAbsentDays}/${settings.maxAllowedAbsents || 0} দিন` 
                    : `Late: ${currentMonthStats.totalLateDays}/${settings.maxAllowedLateDays || 2}d • Absent: ${currentMonthStats.totalAbsentDays}/${settings.maxAllowedAbsents || 0}d`}
                </span>
              </div>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-xl font-bold border ${
              currentMonthStats.isHaziraBonusQualified
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
            }`}>
              {currentMonthStats.isHaziraBonusQualified ? (isBn ? 'বোনাস প্রাপ্য' : 'Bonus Safe') : (isBn ? 'বোনাস কাটা' : 'Deducted')}
            </span>
          </div>
        )}

        {/* Location & Work Note */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-blue-400" />
              {isBn ? 'লোকেশন ও কাজের বিবরণ (ঐচ্ছিক)' : 'Location & Work Note (Optional)'}
            </label>
            
            <button
              type="button"
              onClick={handleCaptureLocation}
              disabled={isFetchingLocation}
              className="text-[10px] font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1"
            >
              <Navigation className={`w-3 h-3 ${isFetchingLocation ? 'animate-spin' : ''}`} />
              {location ? (isBn ? 'লোকেশন যুক্ত হয়েছে' : 'Location tagged') : (isBn ? 'GPS লোকেশন নিন' : 'Tag GPS')}
            </button>
          </div>

          {location && (
            <p className="text-[10px] text-slate-400 bg-[#161b22] px-2 py-1 rounded-xl border border-[#21262d] truncate">
              📍 {location.address || `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`}
            </p>
          )}

          <input
            type="text"
            id="duty-input-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={isBn ? 'যেমন: বিশেষ প্রোডাকশন ব্যাচ / এক্সট্রা শিফট' : 'e.g., Special batch production support'}
            className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Submit Action Button */}
        <button
          type="submit"
          id="duty-submit-save-btn"
          disabled={isSaving}
          className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-[0.98] text-white font-black rounded-2xl text-xs tracking-wide shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {isSaving ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              <Check className="w-4 h-4 stroke-[3]" />
              {editingId ? (isBn ? 'রেকর্ড আপডেট করুন' : 'Update Record') : (isBn ? 'ইনস্ট্যান্ট সেভ করুন (Save Duty)' : 'Instant Save Duty')}
            </>
          )}
        </button>
      </form>

      {/* Filter & Past Duty History Section */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-blue-400" />
            {isBn ? 'ডিউটি ও হাজিরা হিস্ট্রি লগ' : 'Duty & Attendance Log'}
          </h3>
          <span className="text-[11px] font-bold text-slate-400">
            {filteredTotalDays} {isBn ? 'টি এন্ট্রি' : 'entries'}
          </span>
        </div>

        {/* Filter Pills */}
        <div className="space-y-1.5">
          {/* Shift Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {['all', 'Day', 'Night'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterShift(st)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  filterShift === st
                    ? 'bg-blue-600 text-white shadow'
                    : 'bg-[#161b22] border border-[#21262d] text-slate-400 hover:text-slate-200'
                }`}
              >
                {st === 'all' ? (isBn ? 'সব শিফট' : 'All Shifts') : st === 'Day' ? (isBn ? '☀️ ডে শিফট' : 'Day') : (isBn ? '🌙 নাইট শিফট' : 'Night')}
              </button>
            ))}
          </div>

          {/* Attendance Status Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {[
              { id: 'all', labelBn: 'সকল হাজিরা', labelEn: 'All Attendance' },
              { id: 'Present', labelBn: '✅ উপস্থিত', labelEn: 'Present' },
              { id: 'Late', labelBn: '⚠️ লেট', labelEn: 'Late' },
              { id: 'Absent', labelBn: '❌ অনুপস্থিত', labelEn: 'Absent' },
              { id: 'Leave', labelBn: '🏖️ ছুটি', labelEn: 'Leave' },
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setFilterStatus(st.id)}
                className={`px-2.5 py-1 rounded-xl text-[10px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  filterStatus === st.id
                    ? 'bg-slate-200 text-slate-950 shadow'
                    : 'bg-[#161b22] border border-[#21262d] text-slate-400 hover:text-slate-200'
                }`}
              >
                {isBn ? st.labelBn : st.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Summary Banner */}
        <div className="p-3 rounded-2xl bg-[#0d1117] border border-[#21262d] grid grid-cols-3 gap-2 text-center">
          <div>
            <span className="text-[10px] text-slate-400 block">{isBn ? 'মোট এন্ট্রি' : 'Total Days'}</span>
            <span className="text-xs font-bold text-white">{filteredTotalDays} days</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">{isBn ? 'মোট OT' : 'Total OT'}</span>
            <span className="text-xs font-bold text-indigo-400">{filteredTotalOT.toFixed(1)} hrs</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">{isBn ? 'মোট আয়' : 'Total Pay'}</span>
            <span className="text-xs font-bold text-emerald-400">{formatCurrency(filteredTotalEarnings, currency)}</span>
          </div>
        </div>

        {/* History Cards List */}
        <div className="space-y-2.5">
          {filteredDuties.length === 0 ? (
            <div className="p-8 text-center text-slate-400 bg-[#0d1117] rounded-3xl border border-[#21262d]">
              <Clock className="w-8 h-8 mx-auto mb-2 text-slate-600" />
              <p className="text-xs font-medium">{isBn ? 'কোনো ডিউটি রেকর্ড পাওয়া যায়নি' : 'No duty records found'}</p>
            </div>
          ) : (
            filteredDuties.map((d) => {
              const itemStatus: AttendanceStatus = d.status || (d.isLate ? 'Late' : 'Present');

              return (
                <div
                  key={d.id}
                  className="p-3.5 rounded-3xl bg-[#0d1117] border border-[#21262d] hover:border-[#30363d] shadow-md space-y-2.5 relative transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-2xl flex items-center justify-center font-bold text-xs ${
                        itemStatus === 'Absent'
                          ? 'bg-rose-500/20 text-rose-400'
                          : itemStatus === 'Late'
                          ? 'bg-amber-500/20 text-amber-400'
                          : itemStatus === 'Leave'
                          ? 'bg-blue-500/20 text-blue-400'
                          : d.shift === 'Night' 
                          ? 'bg-indigo-500/20 text-indigo-400' 
                          : 'bg-emerald-500/20 text-emerald-400'
                      }`}>
                        {itemStatus === 'Absent' ? '❌' : itemStatus === 'Late' ? '⚠️' : itemStatus === 'Leave' ? '🏖️' : d.shift === 'Night' ? '🌙' : '☀️'}
                      </div>
                      <div>
                        <span className="text-xs font-bold text-white block">
                          {new Date(d.date).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {itemStatus === 'Absent' 
                            ? (isBn ? 'অনুপস্থিত (Absent)' : 'Absent')
                            : itemStatus === 'Leave'
                            ? (isBn ? 'ছুটি (Leave)' : 'Leave')
                            : `${d.inTime} - ${d.outTime} • ${d.totalDutyHours} ${isBn ? 'ঘণ্টা' : 'hrs'}`}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-sm font-black text-emerald-400 block">
                        {formatCurrency(d.totalDailyEarnings, currency)}
                      </span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold inline-block border ${
                        itemStatus === 'Absent'
                          ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                          : itemStatus === 'Late'
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          : itemStatus === 'Leave'
                          ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                          : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                      }`}>
                        {itemStatus === 'Absent' 
                          ? (isBn ? 'অনুপস্থিত' : 'Absent') 
                          : itemStatus === 'Late' 
                          ? (isBn ? 'লেট উপস্থিতি' : 'Late Entry') 
                          : itemStatus === 'Leave' 
                          ? (isBn ? 'ছুটি' : 'Leave') 
                          : `${d.shift} Shift`}
                      </span>
                    </div>
                  </div>

                  {/* Overtime & Allowance Badges */}
                  <div className="flex items-center gap-1.5 flex-wrap text-[10px]">
                    {d.overtimeHours > 0 && (
                      <span className="px-2 py-0.5 rounded-xl bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30">
                        OT: {d.overtimeHours} hrs (+৳{d.calculatedOvertimePay})
                      </span>
                    )}
                    {(d.isLate || itemStatus === 'Late') && (
                      <span className="px-2 py-0.5 rounded-xl bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                        ⚠️ {d.lateMinutes || 5} মি. লেট (Late)
                      </span>
                    )}
                    {d.isNightAllowanceGranted && (
                      <span className="px-2 py-0.5 rounded-xl bg-purple-500/20 text-purple-300 font-semibold border border-purple-500/30">
                        নাইট ভাতা (+৳{d.calculatedAllowancePay})
                      </span>
                    )}
                  </div>

                  {/* Note / Location */}
                  {(d.note || d.location) && (
                    <div className="text-[11px] text-slate-400 bg-[#161b22] p-2 rounded-xl border border-[#21262d] space-y-0.5">
                      {d.note && <p className="italic font-normal">"{d.note}"</p>}
                      {d.location && <p className="text-[10px] text-slate-500">📍 {d.location.address || 'GPS Tagged'}</p>}
                    </div>
                  )}

                  {/* Card Actions: Edit & Delete */}
                  <div className="flex items-center justify-end gap-2 pt-1 border-t border-[#21262d]">
                    <button
                      onClick={() => handleEditRecord(d)}
                      className="p-1.5 px-2.5 rounded-xl bg-[#161b22] hover:bg-[#1c2128] border border-[#21262d] text-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3 text-blue-400" />
                      {isBn ? 'এডিট' : 'Edit'}
                    </button>

                    <button
                      onClick={() => {
                        if (confirm(isBn ? 'এই ডিউটি রেকর্ডটি মুছে ফেলতে চান?' : 'Delete this duty record?')) {
                          onDeleteDuty(d.id);
                        }
                      }}
                      className="p-1.5 px-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      {isBn ? 'মুছুন' : 'Delete'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

      </div>

    </div>
  );
};
