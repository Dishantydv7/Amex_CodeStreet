'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Shield, Ticket, QrCode, MessageCircle, CheckCircle2, Cpu } from 'lucide-react';
import { DisruptionAlertData, BookingDetails } from '@/types';

interface DisruptionCardProps {
  rebookingState: 'EVALUATING' | 'CONFIRMED';
  alertData?: DisruptionAlertData;
  bookingData?: BookingDetails;
  onViewBoardingPass: () => void;
  onTalkToConcierge: () => void;
}

export const DisruptionCard: React.FC<DisruptionCardProps> = ({ rebookingState, alertData, bookingData, onViewBoardingPass, onTalkToConcierge }) => {
  const flight = alertData?.flight || 'AA 1402';
  const route  = alertData?.route  || 'ORD → LGA';
  const reason = alertData?.reason || 'Cancelled due to severe weather.';

  return (
    <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
      className="flex-1 flex flex-col py-1 space-y-2.5 text-[#1A1A1A]" style={{ fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}>

      {/* Protection badge */}
      <div className="flex justify-center">
        <div className="px-3 py-1 rounded-full bg-[#E6F4F0] border border-[#007B5E]/20 flex items-center gap-1.5">
          <Shield size={12} className="text-[#007B5E]" />
          <span className="text-[10px] font-bold text-[#007B5E] uppercase tracking-wide">Protected by AmEx Horizon AI™</span>
        </div>
      </div>

      {/* Disruption alert */}
      <div className="bg-[#FFECEC] border border-[#C40000]/20 rounded-lg p-3 space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="px-2 py-0.5 rounded bg-[#C40000] text-white font-extrabold text-[9px] uppercase tracking-wider flex items-center gap-1">
            <AlertTriangle size={9} /> {alertData?.badge || 'DISRUPTION DETECTED'}
          </span>
          <span className="text-[9px] text-[#C40000] font-mono font-bold">JUST NOW</span>
        </div>
        <p className="text-[11px] text-[#1A1A1A] leading-snug">
          Flight <strong>{flight}</strong> to {route.split(' → ')[1]} {reason}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {rebookingState === 'EVALUATING' ? (
          <motion.div key="evaluating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="bg-[#E8F0FA] border border-[#006FCF]/25 rounded-lg p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu size={15} className="text-[#006FCF] animate-spin" />
                <span className="text-xs font-bold text-[#006FCF]">Horizon AI Agents Working…</span>
              </div>
              <span className="text-[9px] text-[#006FCF] font-mono font-bold animate-pulse">EVALUATING</span>
            </div>
            <p className="text-[10px] text-[#53565A]">Scanning Amadeus & Sabre GDS under your $1,000 Trip Protection mandate…</p>
            <div className="w-full bg-[#CCE0F5] h-1.5 rounded-full overflow-hidden">
              <div className="bg-[#006FCF] h-full w-3/4 rounded-full animate-pulse" />
            </div>
          </motion.div>
        ) : (
          <motion.div key="confirmed" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="space-y-2">
            {/* Success banner */}
            <div className="bg-[#007B5E] rounded-lg p-3 text-center space-y-0.5">
              <CheckCircle2 size={20} className="mx-auto text-white" />
              <h3 className="text-[12px] font-black text-white uppercase tracking-wide">Rebooking Confirmed</h3>
              <p className="text-[10px] text-green-100">Resolved in &lt;90 seconds via ACE™. Zero hold time.</p>
            </div>

            {/* New flight card */}
            <div className="bg-white border border-[#D9D9D6] rounded-lg p-3 space-y-2 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black text-[#006FCF] uppercase">{bookingData?.carrier || 'Delta Air Lines'}</span>
                <span className="px-2 py-0.5 rounded bg-[#E8F0FA] text-[#006FCF] text-[9px] font-bold border border-[#006FCF]/20 uppercase">{bookingData?.cabin_class || 'Business'}</span>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-lg font-black text-[#1A1A1A]">{bookingData?.origin || 'ORD'}</div>
                  <div className="text-[10px] text-[#53565A] font-mono">{bookingData?.departure_time || '08:15 AM'}</div>
                </div>
                <div className="flex flex-col items-center px-2">
                  <Ticket size={14} className="text-[#007B5E] my-0.5" />
                  <div className="w-12 h-px bg-[#D9D9D6]" />
                  <span className="text-[9px] text-[#53565A] mt-0.5 font-mono font-bold">{bookingData?.flight_number || 'DL 882'}</span>
                </div>
                <div className="text-right">
                  <div className="text-lg font-black text-[#1A1A1A]">{bookingData?.destination || 'LGA'}</div>
                  <div className="text-[10px] text-[#53565A] font-mono">{bookingData?.arrival_time || '11:25 AM'}</div>
                </div>
              </div>
              <div className="border-t border-[#D9D9D6] pt-2 grid grid-cols-2 gap-2 text-center">
                {[{ label: 'Gate', val: bookingData?.gate || 'B7' }, { label: 'Seat', val: bookingData?.seat || '3B' }].map(item => (
                  <div key={item.label} className="bg-[#F7F8FA] border border-[#D9D9D6] rounded p-1.5">
                    <div className="text-[8px] text-[#97999B] uppercase font-bold">{item.label}</div>
                    <div className="text-sm font-black text-[#006FCF]">{item.val}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* OOP */}
            <div className="bg-[#E6F4F0] border border-[#007B5E]/20 rounded-lg p-2 flex items-center justify-between">
              <span className="text-[11px] text-[#53565A]">Cardholder Out-of-Pocket:</span>
              <span className="font-mono font-black text-[#007B5E] text-sm">${bookingData?.out_of_pocket?.toFixed(2) || '0.00'}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {rebookingState === 'CONFIRMED' && (
        <div className="space-y-2 pt-0.5">
          <button onClick={onViewBoardingPass} className="w-full py-2.5 px-4 rounded bg-[#006FCF] hover:bg-[#00266B] text-white font-bold text-[11px] uppercase tracking-wide flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer shadow-sm">
            <QrCode size={13} />
            <span>View Apple Wallet Pass</span>
          </button>
          <button onClick={onTalkToConcierge} className="w-full py-2 px-4 rounded bg-white border border-[#006FCF] text-[#006FCF] font-bold text-[11px] flex items-center justify-center gap-2 hover:bg-[#E8F0FA] transition active:scale-95 cursor-pointer">
            <MessageCircle size={13} />
            <span>Speak with Concierge Marcus</span>
            <span className="ml-1 px-1.5 py-0.2 rounded bg-[#E6F4F0] text-[#007B5E] text-[8px] font-bold border border-[#007B5E]/20">🟢 &lt;15s</span>
          </button>
        </div>
      )}
    </motion.div>
  );
};
