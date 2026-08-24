'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ShieldCheck } from 'lucide-react';

interface FaceIdSimulationProps {
  isOpen: boolean;
  title?: string;
  subtitle?: string;
  onComplete?: () => void;
}

export const FaceIdSimulation: React.FC<FaceIdSimulationProps> = ({
  isOpen,
  title = 'Face ID',
  subtitle = 'AmEx Cardholder Authorization',
  onComplete,
}) => {
  const [stage, setStage] = useState<'scanning' | 'verifying' | 'success'>('scanning');

  useEffect(() => {
    if (!isOpen) {
      setStage('scanning');
      return;
    }

    setStage('scanning');

    // Stage 1 -> 2: Scanning to Verifying (at 900ms)
    const timer1 = setTimeout(() => {
      setStage('verifying');
    }, 900);

    // Stage 2 -> 3: Verifying to Success Checkmark (at 1800ms)
    const timer2 = setTimeout(() => {
      setStage('success');
    }, 1800);

    // Stage 3 -> Complete Callback (at 2700ms - allows full 900ms to see the checkmark & success)
    const timer3 = setTimeout(() => {
      if (onComplete) onComplete();
    }, 2700);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [isOpen, onComplete]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="absolute -top-2 -bottom-2 -left-3 -right-3 z-50 bg-black/65 backdrop-blur-md flex flex-col items-center justify-center p-6 select-none"
        >
          {/* iOS Face ID Modal Card */}
          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="w-60 bg-[#00175A]/95 border border-white/20 rounded-3xl p-5 shadow-2xl flex flex-col items-center text-center relative overflow-hidden backdrop-blur-xl"
          >
            {/* Ambient Back Glow */}
            <div
              className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${
                stage === 'success' ? 'bg-emerald-500/15' : 'bg-[#006FCF]/15'
              }`}
            />

            {/* Apple Face ID Reticle & Icon */}
            <div className="relative w-24 h-24 my-2 flex items-center justify-center">
              {/* Corner Brackets */}
              <svg
                className={`absolute inset-0 w-full h-full transition-colors duration-400 ${
                  stage === 'success' ? 'text-emerald-400' : 'text-[#006FCF]'
                }`}
                viewBox="0 0 100 100"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
              >
                {/* Top-Left */}
                <path d="M 12 28 L 12 16 C 12 13.8 13.8 12 16 12 L 28 12" />
                {/* Top-Right */}
                <path d="M 72 12 L 84 12 C 86.2 12 88 13.8 88 16 L 88 28" />
                {/* Bottom-Left */}
                <path d="M 12 72 L 12 84 C 12 86.2 13.8 88 16 88 L 28 88" />
                {/* Bottom-Right */}
                <path d="M 72 88 L 84 88 C 86.2 88 88 86.2 88 84 L 88 72" />
              </svg>

              {/* Scanning Laser Line */}
              {stage === 'scanning' && (
                <motion.div
                  initial={{ top: '15%', opacity: 0 }}
                  animate={{
                    top: ['15%', '80%', '15%'],
                    opacity: [0.4, 1, 0.4],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 1.1,
                    ease: 'easeInOut',
                  }}
                  className="absolute left-4 right-4 h-0.5 bg-gradient-to-r from-transparent via-cyan-300 to-transparent shadow-[0_0_12px_rgba(34,211,238,0.9)] z-10"
                />
              )}

              {/* Face Glyphs or Success Checkmark */}
              <AnimatePresence mode="wait">
                {stage !== 'success' ? (
                  <motion.div
                    key="face-glyph"
                    initial={{ scale: 0.9, opacity: 0.7 }}
                    animate={{ scale: [0.95, 1.02, 0.95], opacity: 1 }}
                    transition={{ repeat: Infinity, duration: 1.4 }}
                    className="relative flex flex-col items-center justify-center text-white"
                  >
                    {/* Stylized Face ID Face SVG */}
                    <svg
                      width="46"
                      height="46"
                      viewBox="0 0 48 48"
                      fill="none"
                      stroke={stage === 'verifying' ? '#38bdf8' : '#e2e8f0'}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {/* Eyes */}
                      <path d="M 16 18 L 16 20" strokeWidth="3.5" />
                      <path d="M 32 18 L 32 20" strokeWidth="3.5" />
                      {/* Nose */}
                      <path d="M 24 21 L 24 27 L 21 27" />
                      {/* Smile / Mouth */}
                      <path d="M 17 33 C 20 37, 28 37, 31 33" />
                      {/* Biometric verification dots */}
                      {stage === 'verifying' && (
                        <>
                          <circle cx="12" cy="24" r="1.5" fill="#38bdf8" />
                          <circle cx="36" cy="24" r="1.5" fill="#38bdf8" />
                          <circle cx="24" cy="14" r="1.5" fill="#38bdf8" />
                          <circle cx="24" cy="38" r="1.5" fill="#38bdf8" />
                        </>
                      )}
                    </svg>
                  </motion.div>
                ) : (
                  <motion.div
                    key="success-check"
                    initial={{ scale: 0, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', damping: 14, stiffness: 280 }}
                    className="w-13 h-13 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-xl shadow-emerald-500/50"
                  >
                    <Check size={30} strokeWidth={3.5} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Status Text */}
            <div className="mt-2 space-y-0.5">
              <h4 className="text-sm font-bold text-white tracking-tight">
                {stage === 'success' ? 'Authorized' : stage === 'verifying' ? 'Verifying…' : title}
              </h4>
              <p className="text-[10px] text-blue-200 leading-tight">
                {stage === 'success'
                  ? 'Face ID Confirmed ✓'
                  : stage === 'verifying'
                  ? 'Confirming with AmEx ACE™…'
                  : subtitle}
              </p>
            </div>

            {/* Bottom Security Pill */}
            <div className="mt-3 flex items-center gap-1 text-[9px] font-medium text-blue-200/80 bg-white/10 px-2.5 py-1 rounded-full border border-white/15">
              <ShieldCheck size={11} className="text-green-300" />
              <span>Biometric Protection Active</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
