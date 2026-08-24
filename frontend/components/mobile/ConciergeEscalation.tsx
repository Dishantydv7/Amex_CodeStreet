'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { PhoneCall, ShieldAlert, UserCheck, Headset, Clock, Hotel } from 'lucide-react';
import { ConciergeData } from '@/types';

interface ConciergeEscalationProps {
  data?: ConciergeData;
  onTalkToConcierge?: () => void;
}

export const ConciergeEscalation: React.FC<ConciergeEscalationProps> = ({ data, onTalkToConcierge }) => {
  const name    = data?.concierge_name || 'Marcus Vance (Lead Concierge)';
  const wait    = data?.estimated_wait || '0 seconds';
  const context = data?.context;

  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }}
      className="flex-1 flex flex-col justify-between py-1 text-[#1A1A1A] space-y-2.5" style={{ fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}>

      {/* Status */}
      <div className="bg-[#FFF3E6] border border-[#C25700]/20 rounded-lg p-2.5 flex items-center gap-2">
        <ShieldAlert size={16} className="text-[#C25700] shrink-0" />
        <div>
          <div className="text-[11px] font-bold text-[#1A1A1A] uppercase tracking-wide">AmEx Priority Concierge Escalation</div>
          <div className="text-[9px] text-[#53565A]">Flight context & $1,000 protection mandate pre-synced to agent.</div>
        </div>
      </div>

      {/* Avatar */}
      <div className="flex flex-col items-center justify-center space-y-3 my-auto">
        <div className="relative">
          <div className="absolute -inset-3 rounded-full bg-[#006FCF]/10 animate-ping" />
          <div className="w-20 h-20 rounded-full bg-[#006FCF] border-4 border-[#CCE0F5] flex items-center justify-center shadow-lg relative z-10">
            <Headset size={36} className="text-white" />
          </div>
        </div>
        <div className="text-center space-y-0.5">
          <h2 className="text-sm font-black text-[#1A1A1A] uppercase tracking-wide">Connect to Priority Concierge</h2>
          <p className="text-[11px] text-[#006FCF] font-semibold">{name}</p>
        </div>
        <div className="px-3 py-1 rounded-full bg-[#E6F4F0] border border-[#007B5E]/20 text-[#007B5E] font-bold text-[10px] flex items-center gap-1.5">
          <Clock size={11} />
          <span>Wait: {wait} (Centurion Direct Line)</span>
        </div>
      </div>

      {context && (
        <div className="bg-[#E8F0FA] border border-[#006FCF]/20 rounded-lg p-2.5 flex items-center gap-2">
          <Hotel size={14} className="text-[#B07D28] shrink-0" />
          <span className="text-[10px] text-[#53565A]">{context}</span>
        </div>
      )}

      {/* No Hold Card */}
      <div className="bg-[#F7F8FA] border border-[#D9D9D6] rounded-lg p-3 text-center space-y-1">
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#1A1A1A] font-bold uppercase tracking-wide">
          <UserCheck size={13} className="text-[#006FCF]" />
          NO HOLD TIME · NO RE-EXPLAINING
        </div>
        <p className="text-[10px] text-[#53565A] leading-snug">
          {name.split(' (')[0]} has full context for AA 1402 and can override routing via ACE™.
        </p>
      </div>

      {/* Call button */}
      <button onClick={onTalkToConcierge}
        className="w-full py-2.5 px-4 rounded bg-[#006FCF] hover:bg-[#00266B] text-white font-bold text-[11px] uppercase tracking-wide flex items-center justify-center gap-2 shadow-sm transition active:scale-95 cursor-pointer">
        <PhoneCall size={13} />
        <span>Connect to Marcus Now</span>
      </button>
    </motion.div>
  );
};
