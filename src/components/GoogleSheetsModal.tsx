import React, { useState } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  FileSpreadsheet, 
  ExternalLink, 
  Cloud, 
  CheckCircle2, 
  AlertCircle, 
  Layers, 
  Code, 
  Sparkles, 
  RefreshCw 
} from 'lucide-react';
import { GOOGLE_APPS_SCRIPT_CODE } from '../data/defaultData';
import { testGasConnection } from '../services/storageService';
import { UserSettings } from '../types';

interface GoogleSheetsModalProps {
  settings: UserSettings;
  onSaveUrl: (url: string) => void;
  onSyncAll: () => Promise<void>;
  isSyncing: boolean;
  onClose: () => void;
  isBn?: boolean;
}

export const GoogleSheetsModal: React.FC<GoogleSheetsModalProps> = ({
  settings,
  onSaveUrl,
  onSyncAll,
  isSyncing,
  onClose,
  isBn = true,
}) => {
  const [url, setUrl] = useState(settings.gasWebAppUrl || '');
  const [copiedCode, setCopiedCode] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [showCodeViewer, setShowCodeViewer] = useState(false);

  // Copy Code.gs
  const handleCopyCode = () => {
    navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 3000);
  };

  // Test Connection
  const handleTestConnection = async () => {
    if (!url.trim()) {
      setTestResult({ success: false, message: isBn ? 'দয়া করে Apps Script Web App URL দিন।' : 'Please enter Web App URL.' });
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    try {
      const res = await testGasConnection(url.trim());
      setTestResult(res);
      if (res.success) {
        onSaveUrl(url.trim());
      }
    } finally {
      setIsTesting(false);
    }
  };

  const handleSaveAndSync = async () => {
    onSaveUrl(url.trim());
    await onSyncAll();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-[#0d1117] border border-[#21262d] rounded-3xl max-w-lg w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="p-4 bg-[#0d1117] border-b border-[#21262d] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-blue-500/15 text-blue-400 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                {isBn ? 'Google Sheets ও Apps Script ব্যাকএন্ড সেটআপ' : 'Google Sheets & Apps Script Setup'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {isBn ? 'লাইভ ডাটা সিঙ্ক ও স্বয়ংক্রিয় ক্লাউড ব্যাকআপ' : 'Free cloud database & live sheet sync'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-[#161b22] hover:bg-[#1c2128] border border-[#21262d] text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs">
          
          {/* Step-by-Step Instructions */}
          <div className="p-3.5 bg-[#161b22] border border-[#21262d] rounded-2xl space-y-2.5">
            <span className="font-bold text-blue-400 flex items-center gap-1.5 text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              {isBn ? 'সহজ ৩-ধাপে সেটআপ নির্দেশিকা:' : 'Quick 3-Step Setup Guide:'}
            </span>

            <ol className="list-decimal list-inside space-y-1.5 text-slate-300 leading-relaxed text-[11px]">
              <li>
                {isBn ? (
                  <>
                    <a href="https://sheets.new" target="_blank" rel="noreferrer" className="text-blue-400 underline font-semibold inline-flex items-center gap-0.5">
                      sheets.new <ExternalLink className="w-2.5 h-2.5 inline" />
                    </a> তে গিয়ে একটি নতুন গুগল স্প্রেডশীট তৈরি করুন।
                  </>
                ) : (
                  <>
                    Open a new Google Sheet at <a href="https://sheets.new" target="_blank" rel="noreferrer" className="text-blue-400 underline">sheets.new</a>.
                  </>
                )}
              </li>
              <li>
                {isBn 
                  ? 'গুগল শীটের মেনু থেকে Extensions > Apps Script-এ যান এবং নিচের সম্পূর্ণ Code.gs কপি করে পেস্ট করুন।'
                  : 'Go to Extensions > Apps Script, replace all code with Code.gs below.'}
              </li>
              <li>
                {isBn 
                  ? 'ডানপাশে Deploy > New Deployment ক্লিক করুন, Type: Web App নির্বাচন করুন, Execute as: "Me", Who has access: "Anyone" দিয়ে Deploy করুন এবং Web App URL কপি করে নিচে পেস্ট করুন।'
                  : 'Click Deploy > New Deployment > Web app > Execute as "Me", Who has access "Anyone". Copy and paste the Web app URL below.'}
              </li>
            </ol>

            {/* Copy Code.gs Button */}
            <div className="pt-1 flex gap-2">
              <button
                onClick={handleCopyCode}
                className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow transition-all"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedCode ? (isBn ? 'কোড সফলভাবে কপি হয়েছে!' : 'Code Copied!') : (isBn ? 'সম্পূর্ণ Code.gs কপি করুন' : 'Copy Code.gs Script')}
              </button>

              <button
                onClick={() => setShowCodeViewer(!showCodeViewer)}
                className="py-2 px-3 bg-[#0d1117] hover:bg-[#161b22] border border-[#21262d] text-slate-200 font-semibold rounded-xl text-xs flex items-center gap-1 transition-all"
              >
                <Code className="w-3.5 h-3.5 text-blue-400" />
                {showCodeViewer ? (isBn ? 'হাইড করুন' : 'Hide') : (isBn ? 'কোড দেখুন' : 'View Code')}
              </button>
            </div>

            {/* Code Viewer Accordion */}
            {showCodeViewer && (
              <div className="mt-2 p-2.5 bg-[#050505] rounded-xl border border-[#21262d] max-h-48 overflow-y-auto font-mono text-[10px] text-emerald-300">
                <pre>{GOOGLE_APPS_SCRIPT_CODE}</pre>
              </div>
            )}
          </div>

          {/* Database 6 Sheets Overview */}
          <div className="p-3 bg-[#161b22]/70 border border-[#21262d] rounded-2xl space-y-1.5">
            <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-400" />
              {isBn ? 'স্বয়ংক্রিয় ডাটাবেস টেবিলসমূহ (Google Sheets):' : 'Automatic Database Sheets:'}
            </span>
            <div className="flex flex-wrap gap-1.5 text-[10px]">
              {['Users (ইউজার)', 'Settings (সেটিংস)', 'Duty (ডিউটি ও OT)', 'Expenses (দৈনিক খরচ)', 'Categories (ক্যাটাগরি)', 'Income (আয়)'].map((sheet) => (
                <span key={sheet} className="px-2 py-0.5 rounded-lg bg-[#0d1117] border border-[#21262d] text-slate-300 font-medium">
                  📄 {sheet}
                </span>
              ))}
            </div>
          </div>

          {/* Web App URL Form */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-white block">
              {isBn ? 'আপনার Google Apps Script Web App URL:' : 'Google Apps Script Web App URL:'}
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2.5 text-xs text-emerald-400 font-mono focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Test Connection Output */}
          {testResult && (
            <div className={`p-3 rounded-2xl border flex items-center gap-2.5 text-xs ${
              testResult.success
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
            }`}>
              {testResult.success ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              <span>{testResult.message}</span>
            </div>
          )}

          {/* Actions */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={handleTestConnection}
              disabled={isTesting}
              className="py-2.5 rounded-2xl bg-[#161b22] hover:bg-[#1c2128] border border-[#21262d] text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
              {isTesting ? (isBn ? 'টেস্ট হচ্ছে...' : 'Testing...') : (isBn ? 'কানেকশন টেস্ট' : 'Test Connection')}
            </button>

            <button
              onClick={handleSaveAndSync}
              disabled={isSyncing || !url.trim()}
              className="py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
              {isSyncing ? (isBn ? 'সিঙ্ক হচ্ছে...' : 'Syncing...') : (isBn ? 'এখনই সিঙ্ক করুন' : 'Sync All Data')}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
