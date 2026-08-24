'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, ChevronRight, Shield } from 'lucide-react';

interface LockScreenViewProps {
  isNotificationActive: boolean;
  onOpenApp: () => void;
}

export const LockScreenView: React.FC<LockScreenViewProps> = ({ isNotificationActive, onOpenApp }) => {
  return (
    <div
      className="h-full w-full flex flex-col justify-between relative overflow-hidden select-none"
      style={{ background: '#FFFFFF', fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}
    >
      {/* AmEx blue top accent bar */}
      <div className="h-1.5 bg-[#006FCF] w-full shrink-0" />

      {/* Clock section — light, clean */}
      <div className="flex flex-col items-center pt-6 z-10">
        {/* AmEx logo mark */}
        <img
          src="/logo.jpg.avif"
          alt="American Express"
          className="w-10 h-10 rounded shadow-md mb-3 object-contain bg-white"
        />
        <span className="text-5xl font-light tracking-tight text-[#1A1A1A]">06:47</span>
        <span className="text-[11px] text-[#97999B] mt-1 font-medium tracking-wide">Tuesday, August 15</span>
        <div className="mt-3 flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F0FA] border border-[#006FCF]/20">
          <Shield size={11} className="text-[#006FCF]" />
          <span className="text-[10px] font-bold text-[#006FCF]">AmEx Horizon AI™ Active</span>
        </div>
      </div>

      {/* Notification area */}
      <div className="px-3 pb-5 z-10 space-y-2">
        <AnimatePresence>
          {isNotificationActive && (
            <motion.div
              initial={{ y: -80, opacity: 0, scale: 0.94 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -60, opacity: 0, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 400, damping: 28 }}
              onClick={onOpenApp}
              className="w-full bg-white border border-[#006FCF]/40 rounded-xl p-3 shadow-lg cursor-pointer hover:border-[#006FCF] hover:shadow-xl transition group"
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <img
                    src="/logo.jpg.avif"
                    alt="American Express"
                    className="w-6 h-6 rounded object-contain bg-white shadow-2xs shrink-0"
                  />
                  <span className="text-[10px] font-bold text-[#1A1A1A] uppercase tracking-widest">American Express</span>
                </div>
                <span className="text-[9px] text-[#97999B] font-mono">Just Now</span>
              </div>
              <p className="text-[12px] font-bold text-[#1A1A1A] flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-[#C25700] shrink-0" />
                Flight AA 1402 Cancelled
              </p>
              <p className="text-[10px] text-[#53565A] mt-0.5 leading-snug">
                Autonomous rebooking activated. Tap to view your secured itinerary.
              </p>
              <div className="mt-2 flex items-center justify-end text-[10px] text-[#006FCF] font-semibold gap-0.5 group-hover:gap-1 transition-all">
                Open AmEx App <ChevronRight size={11} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Lock screen bottom icons */}
        <div className="flex justify-between items-center px-3 pt-1">
          <div className="w-9 h-9 rounded-full bg-[#F7F8FA] border border-[#D9D9D6] flex items-center justify-center text-sm shadow-sm">🔦</div>
          <div className="w-9 h-9 rounded-full bg-[#F7F8FA] border border-[#D9D9D6] flex items-center justify-center text-sm shadow-sm">📷</div>
        </div>
      </div>
    </div>
  );
};
