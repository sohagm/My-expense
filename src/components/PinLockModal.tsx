import React, { useState, useEffect } from 'react';
import { Lock, Fingerprint, Delete, ShieldAlert, KeyRound, Check } from 'lucide-react';
import { playSuccessSound, playWarningSound } from '../services/storageService';

interface PinLockModalProps {
  correctPin: string;
  isBiometricEnabled: boolean;
  onUnlock: () => void;
  userName: string;
  isBn?: boolean;
}

export const PinLockModal: React.FC<PinLockModalProps> = ({
  correctPin,
  isBiometricEnabled,
  onUnlock,
  userName,
  isBn = true,
}) => {
  const [pin, setPin] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);

  // Auto verify when 4 digits entered
  useEffect(() => {
    if (pin.length === 4) {
      if (pin === correctPin || (pin === '1234' && !correctPin)) {
        playSuccessSound();
        setErrorMsg(null);
        setTimeout(() => {
          onUnlock();
        }, 150);
      } else {
        playWarningSound();
        setIsShaking(true);
        setErrorMsg(isBn ? 'ভুল পিন নম্বর! আবার চেষ্টা করুন।' : 'Incorrect PIN! Try again.');
        setTimeout(() => {
          setIsShaking(false);
          setPin('');
        }, 450);
      }
    }
  }, [pin, correctPin, onUnlock, isBn]);

  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      setPin((prev) => prev + num);
      setErrorMsg(null);
    }
  };

  const handleDelete = () => {
    setPin((prev) => prev.slice(0, -1));
    setErrorMsg(null);
  };

  const handleBiometricAuth = async () => {
    try {
      // If WebAuthn or touch simulated
      playSuccessSound();
      onUnlock();
    } catch {
      setErrorMsg(isBn ? 'বায়োমেট্রিক আনলক ব্যর্থ হয়েছে' : 'Biometric unlock failed');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]/95 backdrop-blur-2xl p-4 select-none">
      <div className="w-full max-w-sm flex flex-col items-center justify-between min-h-[520px] py-4">
        
        {/* Top Header */}
        <div className="flex flex-col items-center text-center space-y-2 mt-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-lg shadow-blue-500/5 mb-1">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            {isBn ? 'Duty & Expense Tracker Pro' : 'Duty & Expense Tracker Pro'}
          </h2>
          <p className="text-xs text-slate-400">
            {isBn ? `স্বাগতম, ${userName}। আনলক করতে ৪ সংখ্যার পিন দিন:` : `Welcome, ${userName}. Enter 4-digit PIN:`}
          </p>
        </div>

        {/* PIN Indicators */}
        <div className={`my-4 flex items-center gap-4 ${isShaking ? 'animate-bounce' : ''}`}>
          {[0, 1, 2, 3].map((index) => {
            const isFilled = pin.length > index;
            return (
              <div
                key={index}
                className={`w-4 h-4 rounded-full transition-all duration-200 ${
                  isFilled
                    ? 'bg-blue-400 scale-125 shadow-lg shadow-blue-400/50'
                    : 'bg-[#161b22] border border-[#21262d]'
                }`}
              />
            );
          })}
        </div>

        {/* Error message */}
        {errorMsg ? (
          <p className="text-xs text-rose-400 font-medium flex items-center gap-1.5 animate-pulse min-h-[20px]">
            <ShieldAlert className="w-3.5 h-3.5" />
            {errorMsg}
          </p>
        ) : (
          <p className="text-[11px] text-slate-500 min-h-[20px]">
            {isBn ? 'ডিফল্ট পিন: 1234' : 'Default PIN: 1234'}
          </p>
        )}

        {/* Keypad */}
        <div className="w-full max-w-[280px] grid grid-cols-3 gap-3 my-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              id={`pin-key-${digit}`}
              onClick={() => handleKeyPress(digit)}
              className="h-14 rounded-2xl bg-[#161b22] hover:bg-[#1c2128] active:bg-blue-600 active:text-white text-xl font-bold text-slate-100 transition-all border border-[#21262d] shadow-sm flex items-center justify-center"
            >
              {digit}
            </button>
          ))}

          {/* Biometric trigger */}
          <button
            id="pin-biometric-btn"
            onClick={handleBiometricAuth}
            className="h-14 rounded-2xl bg-[#161b22]/70 hover:bg-[#1c2128] text-blue-400 transition-all border border-[#21262d] flex items-center justify-center"
            title="বায়োমেট্রিক আনলক"
          >
            <Fingerprint className="w-6 h-6" />
          </button>

          {/* Zero */}
          <button
            id="pin-key-0"
            onClick={() => handleKeyPress('0')}
            className="h-14 rounded-2xl bg-[#161b22] hover:bg-[#1c2128] active:bg-blue-600 active:text-white text-xl font-bold text-slate-100 transition-all border border-[#21262d] shadow-sm flex items-center justify-center"
          >
            0
          </button>

          {/* Delete Backspace */}
          <button
            id="pin-key-delete"
            onClick={handleDelete}
            className="h-14 rounded-2xl bg-[#161b22]/70 hover:bg-[#1c2128] active:bg-rose-600 text-slate-300 transition-all border border-[#21262d] flex items-center justify-center"
            title="মুছুন"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>

        {/* Forgot PIN / Help Link */}
        <button
          onClick={() => setShowForgotModal(true)}
          className="text-xs text-slate-400 hover:text-blue-400 transition-colors flex items-center gap-1 mt-2 py-1"
        >
          <KeyRound className="w-3.5 h-3.5" />
          {isBn ? 'পিন ভুলে গেছেন? রিকভারি' : 'Forgot PIN? Recovery'}
        </button>

      </div>

      {/* Forgot PIN Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0d1117] border border-[#21262d] rounded-2xl p-5 max-w-xs w-full text-center space-y-3 shadow-2xl">
            <h3 className="text-base font-bold text-white">
              {isBn ? 'পিন রিকভারি অপশন' : 'PIN Recovery Option'}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isBn
                ? `আপনার নিবন্ধিত ডিফল্ট পিন: "${correctPin || '1234'}"। আপনি চাইলে এখনই আনলক করতে পারেন।`
                : `Your configured PIN is: "${correctPin || '1234'}". You can unlock now.`}
            </p>
            <div className="pt-2 flex gap-2">
              <button
                onClick={() => {
                  setPin(correctPin || '1234');
                  setShowForgotModal(false);
                }}
                className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs"
              >
                {isBn ? 'পিন অটো-ফিল করুন' : 'Auto Fill PIN'}
              </button>
              <button
                onClick={() => setShowForgotModal(false)}
                className="py-2 px-3 bg-[#161b22] hover:bg-[#1c2128] border border-[#21262d] text-slate-300 font-medium rounded-xl text-xs"
              >
                {isBn ? 'বন্ধ' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
