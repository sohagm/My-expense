import React from 'react';
import { X, ZoomIn, Download } from 'lucide-react';

interface ReceiptModalProps {
  imageUrl: string;
  onClose: () => void;
  isBn?: boolean;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  imageUrl,
  onClose,
  isBn = true,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div className="relative max-w-sm sm:max-w-md w-full bg-[#0d1117] border border-[#21262d] rounded-3xl overflow-hidden shadow-2xl flex flex-col items-center">
        
        {/* Header */}
        <div className="w-full p-3 bg-[#0d1117] border-b border-[#21262d] flex items-center justify-between">
          <span className="text-xs font-bold text-white flex items-center gap-1.5">
            <ZoomIn className="w-3.5 h-3.5 text-blue-400" />
            {isBn ? 'খরচের বিল / রসিদ' : 'Receipt Image Preview'}
          </span>
          <button
            onClick={onClose}
            className="p-1 rounded-xl bg-[#161b22] hover:bg-[#1c2128] border border-[#21262d] text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Image Display */}
        <div className="p-3 max-h-[70vh] overflow-auto flex items-center justify-center bg-[#050505]">
          <img
            src={imageUrl}
            alt="Full Receipt"
            className="max-h-[65vh] w-auto object-contain rounded-2xl border border-[#21262d]"
          />
        </div>

        {/* Footer */}
        <div className="w-full p-3 bg-[#0d1117] border-t border-[#21262d] flex items-center justify-end">
          <a
            href={imageUrl}
            download="receipt.jpg"
            className="py-1.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white flex items-center gap-1.5 shadow"
          >
            <Download className="w-3.5 h-3.5" />
            {isBn ? 'ছবি সেভ করুন' : 'Save Image'}
          </a>
        </div>
      </div>
    </div>
  );
};
