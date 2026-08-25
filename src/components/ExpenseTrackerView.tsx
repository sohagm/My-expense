import React, { useState, useRef } from 'react';
import { 
  Wallet, 
  Plus, 
  Calendar, 
  Camera, 
  Image as ImageIcon, 
  MapPin, 
  Check, 
  Trash2, 
  Edit3, 
  AlertTriangle, 
  Search, 
  Filter, 
  X, 
  Sparkles, 
  Navigation,
  DollarSign,
  Receipt,
  Utensils,
  ShoppingCart,
  Bus,
  Zap,
  Smartphone,
  HeartPulse,
  ShoppingBag,
  Coffee,
  MoreHorizontal
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ExpenseCategory, ExpenseRecord, LocationData, PaymentMethod, UserSettings } from '../types';
import { formatCurrency } from '../services/calculationService';
import { getCurrentLocation, playSuccessSound, playWarningSound } from '../services/storageService';

// Icon resolver helper
export const renderCategoryIcon = (iconName: string, className = "w-4 h-4") => {
  switch (iconName) {
    case 'Utensils': return <Utensils className={className} />;
    case 'ShoppingCart': return <ShoppingCart className={className} />;
    case 'Bus': return <Bus className={className} />;
    case 'Zap': return <Zap className={className} />;
    case 'Smartphone': return <Smartphone className={className} />;
    case 'HeartPulse': return <HeartPulse className={className} />;
    case 'ShoppingBag': return <ShoppingBag className={className} />;
    case 'Coffee': return <Coffee className={className} />;
    default: return <MoreHorizontal className={className} />;
  }
};

interface ExpenseTrackerViewProps {
  expenses: ExpenseRecord[];
  categories: ExpenseCategory[];
  settings: UserSettings;
  onSaveExpense: (expense: ExpenseRecord) => Promise<void>;
  onDeleteExpense: (id: string) => Promise<void>;
  onSaveCategory: (category: ExpenseCategory) => void;
  onDeleteCategory: (id: string) => void;
  onViewReceipt: (imageUrl: string) => void;
  isBn?: boolean;
}

export const ExpenseTrackerView: React.FC<ExpenseTrackerViewProps> = ({
  expenses,
  categories,
  settings,
  onSaveExpense,
  onDeleteExpense,
  onSaveCategory,
  onDeleteCategory,
  onViewReceipt,
  isBn = true,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [amount, setAmount] = useState<string>('');
  const [date, setDate] = useState<string>(todayStr);
  const [categoryId, setCategoryId] = useState<string>(categories[0]?.id || 'cat-food');
  const [description, setDescription] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [receiptImage, setReceiptImage] = useState<string | undefined>(undefined);
  const [location, setLocation] = useState<LocationData | undefined>(undefined);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Category Manager Modal State
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatNameBn, setNewCatNameBn] = useState('');
  const [newCatColor, setNewCatColor] = useState('#10b981');
  const [newCatIcon, setNewCatIcon] = useState('ShoppingCart');

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCatFilter, setSelectedCatFilter] = useState('all');

  // Total month's expenses calculation
  const currentMonthKey = todayStr.substring(0, 7);
  const monthExpenses = expenses.filter((e) => e.date.startsWith(currentMonthKey));
  const totalMonthExpense = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const budgetLimit = settings.monthlyBudgetLimit || 15000;
  const budgetPercent = budgetLimit > 0 ? Math.round((totalMonthExpense / budgetLimit) * 100) : 0;

  // Handle Receipt Upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setReceiptImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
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

  const handleEditRecord = (exp: ExpenseRecord) => {
    setEditingId(exp.id);
    setAmount(exp.amount.toString());
    setDate(exp.date);
    setCategoryId(exp.categoryId);
    setDescription(exp.description);
    setPaymentMethod(exp.paymentMethod);
    setReceiptImage(exp.receiptImage);
    setLocation(exp.location);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetForm = () => {
    setEditingId(null);
    setAmount('');
    setDate(todayStr);
    setCategoryId(categories[0]?.id || 'cat-food');
    setDescription('');
    setPaymentMethod('Cash');
    setReceiptImage(undefined);
    setLocation(undefined);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      alert(isBn ? 'সঠিক খরচের পরিমাণ দিন' : 'Enter valid expense amount');
      return;
    }

    setIsSaving(true);
    const selectedCategory = categories.find((c) => c.id === categoryId);

    const newRecord: ExpenseRecord = {
      id: editingId || `exp-${Date.now()}`,
      date,
      amount: numAmount,
      categoryId,
      categoryName: isBn ? (selectedCategory?.nameBn || selectedCategory?.name || 'অন্যান্য') : (selectedCategory?.name || 'Others'),
      description: description.trim() || (isBn ? 'দৈনিক খরচ' : 'Daily Expense'),
      paymentMethod,
      receiptImage,
      location,
      createdAt: editingId ? (expenses.find(x => x.id === editingId)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await onSaveExpense(newRecord);
      playSuccessSound();
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.8 } });
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
      handleResetForm();
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateNewCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const newCategory: ExpenseCategory = {
      id: `cat-custom-${Date.now()}`,
      name: newCatName.trim(),
      nameBn: newCatNameBn.trim() || newCatName.trim(),
      icon: newCatIcon,
      color: newCatColor,
      isCustom: true,
    };

    onSaveCategory(newCategory);
    setCategoryId(newCategory.id);
    setNewCatName('');
    setNewCatNameBn('');
    setShowCategoryModal(false);
    playSuccessSound();
  };

  // Filtered expenses list
  const filteredExpenses = expenses.filter((e) => {
    if (selectedCatFilter !== 'all' && e.categoryId !== selectedCatFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        e.description.toLowerCase().includes(q) ||
        e.categoryName.toLowerCase().includes(q) ||
        e.amount.toString().includes(q)
      );
    }
    return true;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const currency = settings.currency || '৳';

  return (
    <div className="space-y-4 pb-20 max-w-md mx-auto px-3.5 pt-2 animate-in fade-in duration-200">
      
      {/* Toast Notification */}
      {showSuccessToast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-rose-500 text-white px-4 py-2 rounded-2xl shadow-xl font-bold text-xs flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
          <Check className="w-4 h-4" />
          {isBn ? 'খরচ সফলভাবে সংরক্ষিত হয়েছে!' : 'Expense saved successfully!'}
        </div>
      )}

      {/* Header Banner */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold text-white flex items-center gap-2">
            <Wallet className="w-5 h-5 text-rose-400" />
            {isBn ? 'দৈনিক খরচ ও রসিদ ট্র্যাকার' : 'Daily Expense Tracker'}
          </h2>
          <p className="text-xs text-slate-400">
            {isBn ? 'বিল, বাজার, রসিদ ও ক্যাটাগরি খরচ হিসাব' : 'Track daily expenses, receipts & budget limit'}
          </p>
        </div>

        <button
          onClick={() => setShowCategoryModal(true)}
          className="px-2.5 py-1 text-xs font-bold rounded-xl bg-[#161b22] border border-[#21262d] text-emerald-400 hover:bg-[#1c2128] transition-colors flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          {isBn ? 'ক্যাটাগরি' : 'Category'}
        </button>
      </div>

      {/* Budget Progress Meter */}
      <div className="p-3.5 rounded-3xl bg-[#0d1117] border border-[#21262d] shadow-lg space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-300">
            {isBn ? 'চলতি মাসের বাজেট ও খরচ:' : 'Monthly Budget Progress:'}
          </span>
          <span className={`font-black ${budgetPercent > 100 ? 'text-rose-400 animate-pulse' : budgetPercent > 80 ? 'text-amber-400' : 'text-emerald-400'}`}>
            {formatCurrency(totalMonthExpense, currency)} / {formatCurrency(budgetLimit, currency)} ({budgetPercent}%)
          </span>
        </div>

        <div className="w-full bg-[#161b22] rounded-full h-2.5 overflow-hidden p-0.5 border border-[#21262d]">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              budgetPercent > 100 ? 'bg-rose-500' : budgetPercent > 80 ? 'bg-amber-500' : 'bg-gradient-to-r from-emerald-500 to-teal-400'
            }`}
            style={{ width: `${Math.min(100, budgetPercent)}%` }}
          />
        </div>

        {budgetPercent >= 100 && (
          <p className="text-[11px] text-rose-400 font-bold flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            {isBn ? 'সতর্কতা: আপনার নির্ধারিত মাসিক বাজেট শেষ হয়ে গেছে!' : 'Alert: You have reached or exceeded your budget!'}
          </p>
        )}
      </div>

      {/* Main Expense Entry Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-[#0d1117] border border-[#21262d] p-4 shadow-xl space-y-3.5"
      >
        <div className="flex items-center justify-between pb-2 border-b border-[#21262d]">
          <span className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            {editingId ? (isBn ? 'খরচ রেকর্ড সম্পাদনা' : 'Edit Expense') : (isBn ? 'নতুন খরচ এন্ট্রি' : 'New Expense Entry')}
          </span>
          {editingId && (
            <button
              type="button"
              onClick={handleResetForm}
              className="text-[11px] text-amber-400 font-bold hover:underline"
            >
              {isBn ? 'বাতিল' : 'Cancel'}
            </button>
          )}
        </div>

        {/* Amount Input with Quick Presets */}
        <div>
          <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
            {isBn ? 'খরচের পরিমাণ (Amount in Taka)' : 'Amount (৳)'}
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg font-black text-rose-400">
              {currency}
            </span>
            <input
              type="number"
              id="expense-input-amount"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
              className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl pl-8 pr-4 py-2.5 text-lg font-black text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          {/* Quick preset amount chips */}
          <div className="flex items-center gap-1.5 mt-2 overflow-x-auto no-scrollbar">
            {[50, 100, 200, 500, 1000].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setAmount(val.toString())}
                className="px-2.5 py-1 rounded-xl bg-[#161b22] hover:bg-[#1c2128] text-slate-300 text-xs font-semibold border border-[#21262d] transition-colors shrink-0"
              >
                +৳{val}
              </button>
            ))}
          </div>
        </div>

        {/* Date & Payment Method */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* Date */}
          <div>
            <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
              {isBn ? 'তারিখ' : 'Date'}
            </label>
            <input
              type="date"
              id="expense-input-date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500 font-medium"
            />
          </div>

          {/* Payment Method */}
          <div>
            <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
              {isBn ? 'পেমেন্ট মাধ্যম' : 'Payment Method'}
            </label>
            <select
              id="expense-input-payment-method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-2 py-2 text-xs text-white focus:outline-none focus:border-rose-500 font-medium"
            >
              <option value="Cash">{isBn ? '💵 নগদ (Cash)' : 'Cash'}</option>
              <option value="bKash">{isBn ? '📱 বিকাশ (bKash)' : 'bKash'}</option>
              <option value="Nagad">{isBn ? '📱 নগদ (Nagad)' : 'Nagad'}</option>
              <option value="Rocket">{isBn ? '📱 রকেট (Rocket)' : 'Rocket'}</option>
              <option value="Card">{isBn ? '💳 কার্ড (Card)' : 'Card'}</option>
              <option value="Bank">{isBn ? '🏦 ব্যাংক (Bank)' : 'Bank'}</option>
              <option value="Other">{isBn ? 'অন্যান্য' : 'Other'}</option>
            </select>
          </div>
        </div>

        {/* Category Grid */}
        <div>
          <label className="text-[11px] font-semibold text-slate-300 mb-1.5 block">
            {isBn ? 'ক্যাটাগরি নির্বাচন করুন' : 'Select Category'}
          </label>
          <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto no-scrollbar p-1">
            {categories.map((cat) => {
              const isSelected = categoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryId(cat.id)}
                  className={`p-2 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all ${
                    isSelected
                      ? 'border-rose-500 bg-rose-500/20 text-white shadow-md scale-[1.02]'
                      : 'border-[#21262d] bg-[#161b22] text-slate-300 hover:bg-[#1c2128]'
                  }`}
                >
                  <div
                    className="w-7 h-7 rounded-xl flex items-center justify-center text-white"
                    style={{ backgroundColor: `${cat.color}33` }}
                  >
                    <span style={{ color: cat.color }}>
                      {renderCategoryIcon(cat.icon, "w-4 h-4")}
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold truncate w-full text-center">
                    {isBn ? cat.nameBn : cat.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Description Input */}
        <div>
          <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
            {isBn ? 'খরচের বিবরণ / উদ্দেশ্য' : 'Description / Note'}
          </label>
          <input
            type="text"
            id="expense-input-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={isBn ? 'যেমন: ফ্যাক্টরি বাজার / বিকালের নাস্তা' : 'e.g., Grocery shopping / Tea & snacks'}
            className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
          />
        </div>

        {/* Receipt Scan / Upload & Location Capture */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          
          {/* Receipt Upload button & preview */}
          <div>
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              capture="environment"
              onChange={handleImageUpload}
              className="hidden"
            />
            {receiptImage ? (
              <div className="relative rounded-2xl overflow-hidden border border-rose-500/40 h-12 bg-[#161b22] flex items-center p-1">
                <img
                  src={receiptImage}
                  alt="Receipt"
                  onClick={() => onViewReceipt(receiptImage)}
                  className="w-10 h-10 object-cover rounded-xl cursor-pointer"
                />
                <span 
                  onClick={() => onViewReceipt(receiptImage)}
                  className="text-[10px] text-emerald-400 font-semibold ml-2 cursor-pointer truncate"
                >
                  {isBn ? 'রসিদ যুক্ত হয়েছে' : 'Receipt added'}
                </span>
                <button
                  type="button"
                  onClick={() => setReceiptImage(undefined)}
                  className="absolute right-1 top-1 p-1 bg-[#21262d] text-rose-400 rounded-full hover:bg-rose-600 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-12 rounded-2xl bg-[#161b22] hover:bg-[#1c2128] border border-[#21262d] text-slate-300 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Camera className="w-4 h-4 text-rose-400" />
                {isBn ? 'রসিদ ছবি তুলুন' : 'Attach Receipt'}
              </button>
            )}
          </div>

          {/* Location Button */}
          <div>
            <button
              type="button"
              onClick={handleCaptureLocation}
              disabled={isFetchingLocation}
              className={`w-full h-12 rounded-2xl border text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                location
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                  : 'bg-[#161b22] hover:bg-[#1c2128] border-[#21262d] text-slate-300'
              }`}
            >
              <MapPin className={`w-4 h-4 ${isFetchingLocation ? 'animate-spin' : ''}`} />
              <span className="truncate max-w-[120px]">
                {location ? (isBn ? 'লোকেশন সেভড' : 'Location Saved') : (isBn ? 'লোকেশন যুক্ত করুন' : 'Tag Location')}
              </span>
            </button>
          </div>

        </div>

        {/* Submit Button */}
        <button
          type="submit"
          id="expense-submit-save-btn"
          disabled={isSaving}
          className="w-full py-3 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 active:scale-[0.98] text-white font-black rounded-2xl text-xs tracking-wide shadow-lg shadow-rose-500/20 transition-all flex items-center justify-center gap-2"
        >
          {isSaving ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              <Check className="w-4 h-4 stroke-[3]" />
              {editingId ? (isBn ? 'খরচ আপডেট করুন' : 'Update Expense') : (isBn ? 'ইনস্ট্যান্ট সেভ করুন (Save Expense)' : 'Instant Save Expense')}
            </>
          )}
        </button>
      </form>

      {/* Expense History List with Search & Category Filter */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
            <Receipt className="w-3.5 h-3.5 text-rose-400" />
            {isBn ? 'দৈনিক খরচের হিস্ট্রি' : 'Expense Records'}
          </h3>
          <span className="text-[11px] font-bold text-rose-400">
            {filteredExpenses.length} {isBn ? 'টি খরচ' : 'items'}
          </span>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isBn ? 'বিবরণ বা ক্যাটাগরি দিয়ে খুঁজুন...' : 'Search by description or category...'}
            className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl pl-8 pr-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => setSelectedCatFilter('all')}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold whitespace-nowrap transition-colors ${
              selectedCatFilter === 'all' ? 'bg-rose-500 text-white' : 'bg-[#161b22] border border-[#21262d] text-slate-400 hover:text-slate-200'
            }`}
          >
            {isBn ? 'সব ক্যাটাগরি' : 'All Categories'}
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCatFilter(c.id)}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold whitespace-nowrap transition-colors ${
                selectedCatFilter === c.id ? 'bg-rose-500 text-white' : 'bg-[#161b22] border border-[#21262d] text-slate-400 hover:text-slate-200'
              }`}
            >
              {isBn ? c.nameBn : c.name}
            </button>
          ))}
        </div>

        {/* History List */}
        <div className="space-y-2.5">
          {filteredExpenses.length === 0 ? (
            <div className="p-8 text-center text-slate-400 bg-[#0d1117] rounded-3xl border border-[#21262d]">
              <Wallet className="w-8 h-8 mx-auto mb-2 text-slate-600" />
              <p className="text-xs font-medium">{isBn ? 'কোনো খরচের রেকর্ড পাওয়া যায়নি' : 'No expense records found'}</p>
            </div>
          ) : (
            filteredExpenses.map((exp) => (
              <div
                key={exp.id}
                className="p-3.5 rounded-3xl bg-[#0d1117] border border-[#21262d] hover:border-[#30363d] shadow-md space-y-2 relative transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    {exp.receiptImage ? (
                      <img
                        src={exp.receiptImage}
                        alt="Receipt"
                        onClick={() => onViewReceipt(exp.receiptImage!)}
                        className="w-10 h-10 object-cover rounded-2xl border border-[#30363d] cursor-pointer"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-2xl bg-rose-500/15 text-rose-400 flex items-center justify-center font-bold">
                        <Receipt className="w-5 h-5" />
                      </div>
                    )}
                    <div>
                      <span className="text-xs font-bold text-white block">
                        {exp.description}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {exp.categoryName} • <span className="text-emerald-400">{exp.paymentMethod}</span>
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-sm font-black text-rose-400 block">
                      -{formatCurrency(exp.amount, currency)}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(exp.date).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                </div>

                {exp.location && (
                  <p className="text-[10px] text-slate-500 bg-[#161b22] px-2 py-1 rounded-xl border border-[#21262d] truncate">
                    📍 {exp.location.address || 'Location Tagged'}
                  </p>
                )}

                {/* Card Actions: Edit, Delete */}
                <div className="flex items-center justify-end gap-2 pt-1 border-t border-[#21262d]">
                  <button
                    onClick={() => handleEditRecord(exp)}
                    className="p-1.5 px-2.5 rounded-xl bg-[#161b22] hover:bg-[#1c2128] border border-[#21262d] text-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    <Edit3 className="w-3 h-3 text-blue-400" />
                    {isBn ? 'এডিট' : 'Edit'}
                  </button>

                  <button
                    onClick={() => {
                      if (confirm(isBn ? 'এই খরচের রেকর্ডটি মুছে ফেলতে চান?' : 'Delete this expense record?')) {
                        onDeleteExpense(exp.id);
                      }
                    }}
                    className="p-1.5 px-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                    {isBn ? 'মুছুন' : 'Delete'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </div>

      {/* Category Manager Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0d1117] border border-[#21262d] rounded-3xl p-5 max-w-sm w-full space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-[#21262d]">
              <h3 className="text-sm font-bold text-white">
                {isBn ? 'ক্যাটাগরি ম্যানেজমেন্ট' : 'Category Management'}
              </h3>
              <button onClick={() => setShowCategoryModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Existing Categories List */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">
                {isBn ? 'বিদ্যমান ক্যাটাগরি তালিকা:' : 'Existing Categories:'}
              </label>
              <div className="space-y-1.5 max-h-40 overflow-y-auto no-scrollbar">
                {categories.map((c) => (
                  <div key={c.id} className="p-2 rounded-2xl bg-[#161b22] border border-[#21262d] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${c.color}33`, color: c.color }}>
                        {renderCategoryIcon(c.icon, "w-3.5 h-3.5")}
                      </div>
                      <span className="text-xs text-white font-medium">{isBn ? c.nameBn : c.name}</span>
                    </div>
                    {c.isCustom && (
                      <button
                        onClick={() => onDeleteCategory(c.id)}
                        className="p-1 text-rose-400 hover:text-rose-300"
                        title="মুছুন"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Add New Custom Category Form */}
            <form onSubmit={handleCreateNewCategory} className="space-y-3 pt-2 border-t border-[#21262d]">
              <span className="text-xs font-bold text-emerald-400 block">
                {isBn ? '+ নতুন ক্যাটাগরি যোগ করুন' : '+ Add New Category'}
              </span>

              <div>
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder={isBn ? 'নাম (ইংরেজি) e.g. Snacks' : 'Category Name (English)'}
                  required
                  className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <input
                  type="text"
                  value={newCatNameBn}
                  onChange={(e) => setNewCatNameBn(e.target.value)}
                  placeholder={isBn ? 'নাম (বাংলা) যেমন: নাস্তা ও বিস্কুট' : 'Name in Bengali'}
                  className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                {/* Color */}
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">{isBn ? 'রং (Color)' : 'Color'}</label>
                  <input
                    type="color"
                    value={newCatColor}
                    onChange={(e) => setNewCatColor(e.target.value)}
                    className="w-full h-8 rounded-xl bg-[#161b22] border border-[#21262d] cursor-pointer"
                  />
                </div>

                {/* Icon */}
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">{isBn ? 'আইকন' : 'Icon'}</label>
                  <select
                    value={newCatIcon}
                    onChange={(e) => setNewCatIcon(e.target.value)}
                    className="w-full bg-[#161b22] border border-[#21262d] rounded-xl px-2 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Utensils">Utensils (খাবার)</option>
                    <option value="ShoppingCart">Cart (বাজার)</option>
                    <option value="Bus">Bus (যাতায়াত)</option>
                    <option value="Zap">Zap (বিল)</option>
                    <option value="Coffee">Coffee (চা/নাস্তা)</option>
                    <option value="ShoppingBag">Bag (শপিং)</option>
                    <option value="HeartPulse">Medical (ওষুধ)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-2xl text-xs transition-colors"
              >
                {isBn ? 'ক্যাটাগরি সংরক্ষণ করুন' : 'Save Category'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
