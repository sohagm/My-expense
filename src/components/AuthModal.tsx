import React, { useState, useEffect } from 'react';
import { 
  Lock, 
  Mail, 
  User, 
  ArrowRight, 
  KeyRound, 
  ShieldCheck, 
  RotateCcw, 
  Eye, 
  EyeOff, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Building2, 
  Briefcase, 
  Smartphone,
  Layers,
  ChevronDown
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { 
  getAllUsers, 
  saveAllUsers, 
  createOtpSession, 
  getPendingOtpSession, 
  verifyOtp, 
  clearPendingOtpSession, 
  setActiveUserSession,
  AuthUserAccount,
  OtpSession
} from '../services/authService';
import { BANGLADESH_DESIGNATIONS_DATA } from '../data/designationsData';
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS, INITIAL_DUTY_RECORDS, INITIAL_EXPENSE_RECORDS } from '../data/defaultData';
import { playSuccessSound, playWarningSound } from '../services/storageService';

type AuthViewMode = 'login' | 'signup' | 'otp_verify' | 'forgot_password' | 'reset_password';

interface AuthModalProps {
  isOpen: boolean;
  onLoginSuccess: (account: AuthUserAccount) => void;
  isBn?: boolean;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onLoginSuccess,
  isBn = true,
}) => {
  const [mode, setMode] = useState<AuthViewMode>('login');
  
  // Login Form States
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Signup Form States
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupCompanyName, setSignupCompanyName] = useState('');
  const [signupDesignation, setSignupDesignation] = useState('কম্পিউটার অপারেটর (Computer Operator)');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');

  // OTP Verification States
  const [otpValue, setOtpValue] = useState(['', '', '', '', '', '']);
  const [activeOtpSession, setActiveOtpSession] = useState<OtpSession | null>(null);
  const [otpTimer, setOtpTimer] = useState<number>(60);
  const [demoBannerOtp, setDemoBannerOtp] = useState<string | null>(null);

  // Forgot / Reset Password States
  const [forgotEmail, setForgotEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Status & Error States
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Countdown timer for OTP
  useEffect(() => {
    let interval: any = null;
    if (mode === 'otp_verify' && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [mode, otpTimer]);

  if (!isOpen) return null;

  const resetAllFields = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setOtpValue(['', '', '', '', '', '']);
  };

  // Switch Mode Helper
  const switchMode = (newMode: AuthViewMode) => {
    resetAllFields();
    setMode(newMode);
  };

  // --- 1. Handle Login ---
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const emailTrim = loginEmail.toLowerCase().trim();
    if (!emailTrim || !loginPassword) {
      setErrorMessage(isBn ? 'অনুগ্রহ করে ইমেইল ও পাসওয়ার্ড প্রদান করুন।' : 'Please provide email and password.');
      playWarningSound();
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const users = getAllUsers();
      const user = users[emailTrim];

      if (!user) {
        setErrorMessage(
          isBn 
            ? 'এই ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি। অনুগ্রহ করে সঠিক ইমেইল দিন বা নতুন অ্যাকাউন্ট তৈরি করুন।' 
            : 'No account found with this email. Please sign up or check email.'
        );
        playWarningSound();
        return;
      }

      if (user.passwordHash !== loginPassword) {
        setErrorMessage(isBn ? 'ভুল পাসওয়ার্ড! অনুগ্রহ করে সঠিক পাসওয়ার্ড দিন।' : 'Incorrect password. Please try again.');
        playWarningSound();
        return;
      }

      // Successful Login
      setActiveUserSession(user.email, user.id);
      playSuccessSound();
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
      onLoginSuccess(user);
    }, 400);
  };

  // --- 2. Handle Signup Initiate (Trigger OTP) ---
  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const nameTrim = signupName.trim();
    const emailTrim = signupEmail.toLowerCase().trim();

    if (!nameTrim || !emailTrim || !signupPassword) {
      setErrorMessage(isBn ? 'অনুগ্রহ করে প্রয়োজনীয় সব ঘর পূরণ করুন।' : 'Please fill all required fields.');
      playWarningSound();
      return;
    }

    if (!emailTrim.includes('@') || !emailTrim.includes('.')) {
      setErrorMessage(isBn ? 'সঠিক ইমেইল এড্রেস লিখুন (যেমন: name@example.com)' : 'Please enter a valid email address.');
      playWarningSound();
      return;
    }

    if (signupPassword.length < 6) {
      setErrorMessage(isBn ? 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' : 'Password must be at least 6 characters.');
      playWarningSound();
      return;
    }

    if (signupPassword !== signupConfirmPassword) {
      setErrorMessage(isBn ? 'পাসওয়ার্ড ও নিশ্চিতকরণ পাসওয়ার্ড মেলেনি।' : 'Passwords do not match.');
      playWarningSound();
      return;
    }

    const users = getAllUsers();
    if (users[emailTrim]) {
      setErrorMessage(
        isBn 
          ? 'এই ইমেইল দিয়ে ইতোমধ্যে একটি অ্যাকাউন্ট রয়েছে। সরাসরি লগইন করুন।' 
          : 'An account with this email already exists. Please login.'
      );
      playWarningSound();
      return;
    }

    // Create Temporary User Data and Generate OTP
    const newUserId = 'usr-' + Date.now();
    const tempUser: Partial<AuthUserAccount> = {
      id: newUserId,
      name: nameTrim,
      email: emailTrim,
      phone: signupPhone.trim(),
      passwordHash: signupPassword,
      companyName: signupCompanyName.trim() || 'Prime Apparels Ltd.',
      designation: signupDesignation,
      avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(nameTrim)}`,
      createdAt: new Date().toISOString(),
      isVerified: false,
      duties: INITIAL_DUTY_RECORDS,
      expenses: INITIAL_EXPENSE_RECORDS,
      settings: DEFAULT_SETTINGS,
      categories: DEFAULT_CATEGORIES,
      notifications: [
        {
          id: 'notif-welcome',
          title: isBn ? 'স্বাগতম!' : 'Welcome!',
          message: isBn ? 'আপনার নতুন অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে।' : 'Your account has been created.',
          type: 'success',
          timestamp: new Date().toISOString(),
          read: false,
        }
      ],
    };

    const session = createOtpSession(emailTrim, 'signup', tempUser);
    setActiveOtpSession(session);
    setDemoBannerOtp(session.otpCode);
    setOtpTimer(60);
    setOtpValue(['', '', '', '', '', '']);
    setSuccessMessage(
      isBn 
        ? `আমরা ${emailTrim} ঠিকানায় ৬-সংখ্যার ওটিপি কোড পাঠিয়েছি।` 
        : `We sent a 6-digit OTP to ${emailTrim}.`
    );
    setMode('otp_verify');
    playSuccessSound();
  };

  // --- 3. Handle Forgot Password Initiate (Trigger OTP) ---
  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const emailTrim = forgotEmail.toLowerCase().trim();
    if (!emailTrim) {
      setErrorMessage(isBn ? 'আপনার নিবন্ধিত ইমেইল ঠিকানা দিন।' : 'Please enter your registered email.');
      playWarningSound();
      return;
    }

    const users = getAllUsers();
    if (!users[emailTrim]) {
      setErrorMessage(
        isBn 
          ? 'এই ইমেইলে কোনো রেজিস্টার্ড অ্যাকাউন্ট পাওয়া যায়নি।' 
          : 'No registered account found with this email.'
      );
      playWarningSound();
      return;
    }

    const session = createOtpSession(emailTrim, 'forgot_password');
    setActiveOtpSession(session);
    setDemoBannerOtp(session.otpCode);
    setOtpTimer(60);
    setOtpValue(['', '', '', '', '', '']);
    setSuccessMessage(
      isBn 
        ? `পাসওয়ার্ড রিসেটের জন্য ${emailTrim} এ ওটিপি কোড পাঠানো হয়েছে।` 
        : `Password reset OTP has been sent to ${emailTrim}.`
    );
    setMode('otp_verify');
    playSuccessSound();
  };

  // --- 4. Handle OTP Code Input & Verification ---
  const handleOtpDigitChange = (index: number, val: string) => {
    if (val.length > 1) {
      // Pasted full OTP code
      const digits = val.replace(/\D/g, '').slice(0, 6).split('');
      const newOtp = [...otpValue];
      digits.forEach((d, i) => {
        if (i < 6) newOtp[i] = d;
      });
      setOtpValue(newOtp);
      return;
    }

    const newOtp = [...otpValue];
    newOtp[index] = val.replace(/\D/g, '');
    setOtpValue(newOtp);

    // Auto focus next input
    if (val && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpValue[index] && index > 0) {
      const prevInput = document.getElementById(`otp-input-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const enteredCode = otpValue.join('');
    if (enteredCode.length !== 6) {
      setErrorMessage(isBn ? 'সম্পূর্ণ ৬-সংখ্যার ওটিপি কোড লিখুন।' : 'Please enter complete 6-digit OTP.');
      playWarningSound();
      return;
    }

    const targetEmail = activeOtpSession?.email || (mode === 'signup' ? signupEmail : forgotEmail);
    const result = verifyOtp(targetEmail, enteredCode);

    if (!result.success) {
      setErrorMessage(result.message);
      playWarningSound();
      return;
    }

    // OTP is valid
    if (activeOtpSession?.purpose === 'signup' && activeOtpSession.tempUserData) {
      // Register New User in Storage
      const newUserAccount: AuthUserAccount = {
        ...(activeOtpSession.tempUserData as AuthUserAccount),
        isVerified: true,
      };

      const users = getAllUsers();
      users[newUserAccount.email.toLowerCase().trim()] = newUserAccount;
      saveAllUsers(users);

      clearPendingOtpSession();
      setActiveUserSession(newUserAccount.email, newUserAccount.id);

      playSuccessSound();
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.5 } });
      onLoginSuccess(newUserAccount);
    } else if (activeOtpSession?.purpose === 'forgot_password') {
      // Proceed to Set New Password
      clearPendingOtpSession();
      setSuccessMessage(isBn ? 'ওটিপি ভেরিফিকেশন সফল! এবার নতুন পাসওয়ার্ড সেট করুন।' : 'OTP verified! Enter new password.');
      setMode('reset_password');
      playSuccessSound();
    }
  };

  const handleResendOtp = () => {
    if (otpTimer > 0) return;
    const targetEmail = activeOtpSession?.email || forgotEmail || signupEmail;
    const session = createOtpSession(
      targetEmail, 
      activeOtpSession?.purpose || 'signup', 
      activeOtpSession?.tempUserData
    );
    setActiveOtpSession(session);
    setDemoBannerOtp(session.otpCode);
    setOtpTimer(60);
    setOtpValue(['', '', '', '', '', '']);
    setSuccessMessage(isBn ? 'নতুন ওটিপি কোড পাঠানো হয়েছে!' : 'New OTP code sent!');
    playSuccessSound();
  };

  // --- 5. Handle Reset Password Finalize ---
  const handleResetPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (newPassword.length < 6) {
      setErrorMessage(isBn ? 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' : 'Password must be at least 6 characters.');
      playWarningSound();
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setErrorMessage(isBn ? 'উভয় পাসওয়ার্ড হুবহু এক হতে হবে।' : 'Passwords do not match.');
      playWarningSound();
      return;
    }

    const emailTrim = (activeOtpSession?.email || forgotEmail).toLowerCase().trim();
    const users = getAllUsers();
    if (!users[emailTrim]) {
      setErrorMessage(isBn ? 'ইউজার ডাটা পাওয়া যায়নি।' : 'User data not found.');
      return;
    }

    users[emailTrim].passwordHash = newPassword;
    saveAllUsers(users);

    setActiveUserSession(users[emailTrim].email, users[emailTrim].id);
    playSuccessSound();
    confetti({ particleCount: 70, spread: 60, origin: { y: 0.5 } });
    onLoginSuccess(users[emailTrim]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3.5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      
      {/* Container Box */}
      <div className="bg-[#0d1117] border border-[#21262d] rounded-3xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Top Floating Simulated Notification for OTP demo convenience */}
        {demoBannerOtp && mode === 'otp_verify' && (
          <div className="bg-amber-500/15 border-b border-amber-500/30 p-2.5 px-4 flex items-center justify-between text-xs text-amber-300 animate-in slide-in-from-top duration-300">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                {isBn ? 'আপনার ওটিপি (OTP) কোড:' : 'Your OTP Code:'} <strong className="text-white text-sm tracking-widest font-mono bg-black/40 px-2 py-0.5 rounded border border-amber-500/40">{demoBannerOtp}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                const digits = demoBannerOtp.split('');
                setOtpValue(digits);
              }}
              className="text-[10px] bg-amber-500 text-slate-950 font-bold px-2 py-1 rounded hover:bg-amber-400"
            >
              {isBn ? 'অটো-ফিল' : 'Auto-Fill'}
            </button>
          </div>
        )}

        {/* Header Branding */}
        <div className="p-5 border-b border-[#21262d] bg-[#161b22]/70 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-1.5">
              Duty & Expense Tracker
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 font-bold">
                PRO
              </span>
            </h2>
            <p className="text-[11px] text-slate-400">
              {mode === 'login' && (isBn ? 'আপনার অ্যাকাউন্টে লগইন করুন' : 'Sign in to your account')}
              {mode === 'signup' && (isBn ? 'নতুন কর্মী/ইউজার অ্যাকাউন্ট তৈরি করুন' : 'Create new employee account')}
              {mode === 'otp_verify' && (isBn ? 'ওটিপি ভেরিফিকেশন ও অ্যাকাউন্ট সক্রিয়করণ' : 'OTP Verification & Activation')}
              {mode === 'forgot_password' && (isBn ? 'পাসওয়ার্ড পুনরুদ্ধার করুন' : 'Recover forgotten password')}
              {mode === 'reset_password' && (isBn ? 'নতুন পাসওয়ার্ড নির্ধারণ করুন' : 'Set your new password')}
            </p>
          </div>
        </div>

        {/* Body Content with Scroll if needed */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          
          {/* Alerts */}
          {errorMessage && (
            <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-start gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-start gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* VIEW 1: LOGIN FORM */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">
                  {isBn ? 'ইমেইল এড্রেস (যেকোনো ইমেইল)' : 'Email Address'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="e.g. user@gmail.com, mail@yahoo.com"
                    required
                    className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl pl-9 pr-3 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-300">
                    {isBn ? 'পাসওয়ার্ড' : 'Password'}
                  </label>
                  <button
                    type="button"
                    onClick={() => switchMode('forgot_password')}
                    className="text-[11px] text-blue-400 hover:text-blue-300 font-medium"
                  >
                    {isBn ? 'পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot Password?'}
                  </button>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl pl-9 pr-10 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Quick Demo Credential Pill */}
              <div className="p-2.5 rounded-xl bg-[#161b22] border border-[#21262d] flex items-center justify-between text-[11px] text-slate-400">
                <span>
                  {isBn ? 'ডেমো অ্যাকাউন্ট:' : 'Demo Account:'} <strong className="text-slate-200">sohagmiah422@gmail.com</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setLoginEmail('sohagmiah422@gmail.com');
                    setLoginPassword('123456');
                  }}
                  className="text-blue-400 hover:underline font-bold text-[10px]"
                >
                  {isBn ? 'অটো-ফিল' : 'Auto-fill'}
                </button>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <span>{isBn ? 'লগইন হচ্ছে...' : 'Signing in...'}</span>
                ) : (
                  <>
                    <span>{isBn ? 'লগইন করুন' : 'Sign In'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="pt-2 text-center">
                <p className="text-xs text-slate-400">
                  {isBn ? 'অ্যাকাউন্ট নেই?' : "Don't have an account?"}{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="text-blue-400 hover:text-blue-300 font-bold ml-1 underline"
                  >
                    {isBn ? 'নতুন অ্যাকাউন্ট খুলুন (Sign Up)' : 'Create Account'}
                  </button>
                </p>
              </div>
            </form>
          )}

          {/* VIEW 2: SIGNUP FORM */}
          {mode === 'signup' && (
            <form onSubmit={handleSignupSubmit} className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                  {isBn ? 'আপনার পুরো নাম' : 'Full Name'} *
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="e.g. Md. Sohag Miah"
                    required
                    className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                  {isBn ? 'ইমেইল এড্রেস (যেকোনো ভ্যালিড মেইল)' : 'Email Address'} *
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="e.g. name@company.com, user@gmail.com"
                    required
                    className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                    {isBn ? 'মোবাইল নম্বর (ঐচ্ছিক)' : 'Phone (Optional)'}
                  </label>
                  <div className="relative">
                    <Smartphone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={signupPhone}
                      onChange={(e) => setSignupPhone(e.target.value)}
                      placeholder="017xxxxxxxx"
                      className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                    {isBn ? 'কোম্পানি / কারখানা' : 'Company Name'}
                  </label>
                  <div className="relative">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={signupCompanyName}
                      onChange={(e) => setSignupCompanyName(e.target.value)}
                      placeholder="Prime Apparels Ltd."
                      className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Designation Selector */}
              <div>
                <label className="text-[11px] font-semibold text-slate-300 mb-1 block flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5 text-amber-400" />
                  {isBn ? 'পদবী নির্বাচন (তফসিল ক ও খ)' : 'Official Designation'}
                </label>
                <select
                  value={signupDesignation}
                  onChange={(e) => setSignupDesignation(e.target.value)}
                  className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  {BANGLADESH_DESIGNATIONS_DATA.map((cat) => (
                    <optgroup
                      key={cat.categoryId}
                      label={`=== ${isBn ? cat.categoryTitleBn : cat.categoryTitleEn} ===`}
                      className="bg-[#0d1117] text-amber-400 font-bold"
                    >
                      {cat.grades.map((grade) => (
                        <React.Fragment key={grade.gradeId}>
                          {grade.items.map((item) => (
                            <option
                              key={item.id}
                              value={isBn ? item.nameBn : item.nameEn}
                              className="bg-[#0d1117] text-white py-1"
                            >
                              {isBn ? item.nameBn : item.nameEn}
                            </option>
                          ))}
                        </React.Fragment>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                    {isBn ? 'পাসওয়ার্ড (কমপক্ষে ৬)' : 'Password'} *
                  </label>
                  <input
                    type="password"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
                    {isBn ? 'পাসওয়ার্ড নিশ্চিত' : 'Confirm'} *
                  </label>
                  <input
                    type="password"
                    value={signupConfirmPassword}
                    onChange={(e) => setSignupConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{isBn ? 'ওটিপি কোড পাঠান ও যাচাই করুন' : 'Send OTP & Verify'}</span>
              </button>

              <div className="text-center pt-1">
                <p className="text-xs text-slate-400">
                  {isBn ? 'ইতোমধ্যে অ্যাকাউন্ট আছে?' : 'Already have an account?'}{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="text-blue-400 hover:text-blue-300 font-bold ml-1 underline"
                  >
                    {isBn ? 'লগইন করুন' : 'Sign In'}
                  </button>
                </p>
              </div>
            </form>
          )}

          {/* VIEW 3: OTP VERIFICATION FORM */}
          {mode === 'otp_verify' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="text-center space-y-1 py-1">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto mb-2">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-white">
                  {isBn ? '৬-সংখ্যার ওটিপি (OTP) কোড দিন' : 'Enter 6-Digit OTP Code'}
                </h3>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  {isBn 
                    ? `${activeOtpSession?.email || signupEmail || forgotEmail} এ প্রেরিত ভেরিফিকেশন কোডটি নিচে লিখুন:`
                    : `Enter code sent to ${activeOtpSession?.email || signupEmail || forgotEmail}`}
                </p>
              </div>

              {/* 6 OTP Input Boxes */}
              <div className="flex justify-center gap-2 pt-1">
                {otpValue.map((digit, idx) => (
                  <input
                    key={idx}
                    id={`otp-input-${idx}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="w-10 h-12 bg-[#161b22] border border-[#21262d] rounded-xl text-center text-lg font-mono font-bold text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow"
                    autoFocus={idx === 0}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between text-xs px-2 pt-1">
                <span className="text-slate-400">
                  {otpTimer > 0 ? (
                    <span>{isBn ? `পুনরায় কোড পাঠাতে অপেক্ষা করুন:` : 'Resend in:'} <strong className="text-amber-400">{otpTimer}s</strong></span>
                  ) : (
                    <span className="text-emerald-400 font-semibold">{isBn ? 'কোড পাননি?' : 'Did not receive?'}</span>
                  )}
                </span>

                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={otpTimer > 0}
                  className="text-blue-400 hover:text-blue-300 font-bold disabled:opacity-40 disabled:hover:text-blue-400 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  {isBn ? 'পুনরায় ওটিপি পাঠান' : 'Resend OTP'}
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isBn ? 'ওটিপি নিশ্চিত করুন ও চালু করুন' : 'Confirm OTP & Proceed'}</span>
              </button>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  {isBn ? '← লগইন স্ক্রিনে ফিরে যান' : '← Back to Login'}
                </button>
              </div>
            </form>
          )}

          {/* VIEW 4: FORGOT PASSWORD (EMAIL INPUT) */}
          {mode === 'forgot_password' && (
            <form onSubmit={handleForgotSubmit} className="space-y-3.5">
              <div className="text-center space-y-1 py-1">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-2">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-white">
                  {isBn ? 'পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot Password?'}
                </h3>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  {isBn 
                    ? 'আপনার নিবন্ধিত ইমেইল ঠিকানা দিন। আমরা পাসওয়ার্ড রিসেট করার জন্য ৬-সংখ্যার ওটিপি কোড পাঠাবো।' 
                    : 'Enter your registered email. We will send an OTP verification code to reset.'}
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">
                  {isBn ? 'নিবন্ধিত ইমেইল ঠিকানা' : 'Registered Email Address'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="e.g. user@gmail.com"
                    required
                    className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl pl-9 pr-3 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                    autoFocus
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <span>{isBn ? 'রিসেট ওটিপি কোড পাঠান' : 'Send Reset OTP'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  {isBn ? '← লগইন স্ক্রিনে ফিরে যান' : '← Back to Login'}
                </button>
              </div>
            </form>
          )}

          {/* VIEW 5: RESET PASSWORD (NEW PASSWORD INPUT) */}
          {mode === 'reset_password' && (
            <form onSubmit={handleResetPasswordSubmit} className="space-y-3.5">
              <div className="text-center space-y-1 py-1">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-2">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-white">
                  {isBn ? 'নতুন পাসওয়ার্ড তৈরি করুন' : 'Create New Password'}
                </h3>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  {isBn 
                    ? 'আপনার অ্যাকাউন্টের জন্য নতুন একটি নিরাপদ পাসওয়ার্ড দিন।' 
                    : 'Set a secure new password for your account.'}
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">
                  {isBn ? 'নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)' : 'New Password'} *
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  autoFocus
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">
                  {isBn ? 'পাসওয়ার্ড নিশ্চিত করুন' : 'Confirm New Password'} *
                </label>
                <input
                  type="password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-[#161b22] border border-[#21262d] rounded-2xl px-3 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isBn ? 'পাসওয়ার্ড সংরক্ষণ ও লগইন করুন' : 'Save Password & Sign In'}</span>
              </button>
            </form>
          )}

        </div>

      </div>

    </div>
  );
};
