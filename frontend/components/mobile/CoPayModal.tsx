'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, XCircle, ShieldCheck, Fingerprint, Loader2 } from 'lucide-react';
import { ApprovalData } from '@/types';
import { FaceIdSimulation } from './FaceIdSimulation';

interface CoPayModalProps {
  data?: ApprovalData;
  onApprove: () => void;
  onDecline: () => void;
  isSubmitting?: boolean;
}

export const CoPayModal: React.FC<CoPayModalProps> = ({ data, onApprove, onDecline, isSubmitting = false }) => {
  const [showFaceId, setShowFaceId] = useState(false);
  const [hasApproved, setHasApproved] = useState(false);

  const flight = data?.flight_number ?? 'DL 891';
  const cabin  = data?.cabin_class  ?? 'First Class';
  const cost   = data?.cost         ?? 1245.00;
  const cap    = data?.coverage_cap ?? 1000.00;
  const diff   = data?.difference   ?? 245.00;

  const handleStartFaceIdApproval = () => {
    setShowFaceId(true);
    setHasApproved(true);
  };

  const handleFaceIdComplete = () => {
    setShowFaceId(false);
    onApprove();
  };

  const isLocked = isSubmitting || hasApproved;

  return (
    <div className="flex-1 flex flex-col gap-2.5 py-1 relative" style={{ fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}>
      <FaceIdSimulation
        isOpen={showFaceId}
        title="Face ID"
        subtitle={`Authorizing $${diff.toFixed(0)} Co-Pay`}
        onComplete={handleFaceIdComplete}
      />

      {/* Context header */}
      <div className="bg-[#FFECEC] border border-[#C40000]/20 rounded-lg p-3 space-y-1">
        <div className="flex items-center gap-1.5">
          <AlertCircle size={14} className="text-[#C40000] shrink-0" />
          <span className="text-[12px] font-bold text-[#C40000]">Co-Pay Authorization Required</span>
        </div>
        <p className="text-[10px] text-[#53565A] leading-snug">
          AA 1402 cancelled. Only available replacement is <strong className="text-[#1A1A1A]">✈ {flight} ({cabin})</strong> at <strong className="text-[#C25700]">${cost.toFixed(0)}</strong>.
          Your AmEx protection covers <strong className="text-[#007B5E]">${cap.toFixed(0)}</strong>.
        </p>
      </div>

      {/* Financial breakdown */}
      <div className="bg-white border border-[#D9D9D6] rounded-lg p-3 space-y-2">
        <div className="flex justify-between text-[#53565A] text-[12px]">
          <span>{cabin} Replacement ({flight})</span>
          <span className="font-mono font-semibold text-[#1A1A1A]">${cost.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-[#007B5E] font-semibold text-[12px]">
          <span className="flex items-center gap-1">
            <ShieldCheck size={12} /> AmEx Protection Cap
          </span>
          <span className="font-mono">-${cap.toFixed(2)}</span>
        </div>
        <div className="border-t border-[#D9D9D6] pt-2 flex justify-between font-bold text-sm">
          <span className="text-[#1A1A1A]">Out-of-Pocket Co-Pay</span>
          <span className="font-mono text-[#C25700]">${diff.toFixed(2)}</span>
        </div>
      </div>

      {/* Why note */}
      <div className="bg-[#E8F0FA] border border-[#006FCF]/20 rounded-lg p-2.5 text-[10px] text-[#53565A] leading-relaxed">
        <span className="text-[#006FCF] font-bold">Why this flight? </span>
        Economy alternatives have 6.5–14h delays. AI prioritized your $4.2M pitch arrival.
      </div>

      {/* Action buttons */}
      <div className="space-y-2 mt-auto">
        <motion.button
          whileTap={{ scale: isLocked ? 1 : 0.97 }}
          onClick={handleStartFaceIdApproval}
          disabled={isLocked}
          className="w-full py-3 px-4 rounded-lg bg-[#007B5E] hover:bg-[#006B50] text-white font-bold text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-80 cursor-pointer disabled:cursor-not-allowed"
        >
          {isLocked ? (
            <><Loader2 size={15} className="animate-spin" /><span>Face ID Verified · Issuing VCN…</span></>
          ) : (
            <><Fingerprint size={15} /><span>Approve ${diff.toFixed(0)} via Face ID</span></>
          )}
        </motion.button>

        <button
          onClick={onDecline}
          disabled={isLocked}
          className="w-full py-2.5 px-4 rounded-lg bg-white border border-[#D9D9D6] text-[#53565A] font-semibold text-[11px] flex items-center justify-center gap-2 hover:bg-[#F7F8FA] transition disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          <XCircle size={13} />
          View Other Options
        </button>
      </div>
    </div>
  );
};
