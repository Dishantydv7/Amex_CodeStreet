'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, Shield, AlertTriangle, Fingerprint, MessageCircle, MapPin, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import { HotelOfferData } from '@/types';
import { FaceIdSimulation } from './FaceIdSimulation';

interface HotelProposalCardProps {
  data?: HotelOfferData;
  onBookHotel: () => void;
  onTalkToConcierge: () => void;
  isSubmitting?: boolean;
}

export const HotelProposalCard: React.FC<HotelProposalCardProps> = ({ data, onBookHotel, onTalkToConcierge, isSubmitting = false }) => {
  const [showFaceId, setShowFaceId] = useState(false);
  const [hasApproved, setHasApproved] = useState(false);

  const hotelName = data?.hotel_name      || "Hilton Chicago O'Hare Airport";
  const location  = data?.location        || "Direct Terminal 2/3 Pedestrian Walkway";
  const roomType  = data?.room_type       || "Executive King Suite · Lounge Access";
  const checkIn   = data?.check_in        || "Immediate Access · 24-Hour Hold";
  const rate      = data?.rate            ?? 289.00;
  const oop       = data?.out_of_pocket   ?? 0.00;
  const reason    = data?.disruption_reason || "Category 4 Hurricane. All ORD commercial flights grounded.";

  const handleStartFaceIdBooking = () => {
    setShowFaceId(true);
    setHasApproved(true);
  };

  const handleFaceIdComplete = () => {
    setShowFaceId(false);
    onBookHotel();
  };

  const isLocked = isSubmitting || hasApproved;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
      className="flex-1 flex flex-col justify-between py-1 space-y-2 text-[#1A1A1A] overflow-y-auto relative"
      style={{ scrollbarWidth: 'none', fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}
    >
      <FaceIdSimulation
        isOpen={showFaceId}
        title="Face ID"
        subtitle="Authorizing Hilton Hotel Staging ($0 OOP)"
        onComplete={handleFaceIdComplete}
      />

      {/* Protection badge */}
      <div className="flex justify-center shrink-0">
        <div className="px-3 py-1 rounded-full bg-[#E6F4F0] border border-[#007B5E]/20 flex items-center gap-1.5">
          <Shield size={12} className="text-[#007B5E]" />
          <span className="text-[10px] font-bold text-[#007B5E] uppercase tracking-wide">AmEx Horizon AI Staging</span>
        </div>
      </div>

      {/* Disruption alert */}
      <div className="bg-[#FFECEC] border border-[#C40000]/20 rounded-lg p-2.5 space-y-1 shrink-0">
        <div className="flex items-center justify-between">
          <span className="px-2 py-0.5 rounded bg-[#C40000] text-white font-extrabold text-[9px] uppercase tracking-wide flex items-center gap-1">
            <AlertTriangle size={9} /> Flight Blackout
          </span>
          <span className="text-[9px] text-[#C40000] font-mono font-bold">ALL DEPARTURES GROUNDED</span>
        </div>
        <p className="text-[10px] text-[#53565A] leading-snug">{reason}</p>
      </div>

      {/* Hotel proposal card */}
      <div className="bg-white border border-[#D9D9D6] rounded-lg p-3 space-y-2.5 shadow-sm shrink-0">
        <div className="flex items-start justify-between">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-[#006FCF] text-[10px] font-bold uppercase tracking-wider">
              <Building2 size={12} />
              <span>Recommended Overnight Staging</span>
            </div>
            <h3 className="text-[13px] font-extrabold text-[#1A1A1A] leading-tight">{hotelName}</h3>
            <p className="text-[10px] text-[#808285] flex items-center gap-1">
              <MapPin size={9} className="text-[#B07D28] shrink-0" />
              <span>{location}</span>
            </p>
          </div>
          <span className="px-2 py-0.5 rounded bg-[#E8F0FA] text-[#006FCF] text-[9px] font-bold border border-[#006FCF]/20 shrink-0">T3 CONNECTED</span>
        </div>

        {/* Room specs */}
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: 'Room Category',       val: roomType,  color: 'text-[#1A1A1A]' },
            { label: 'Check-In Window',     val: checkIn,   color: 'text-[#007B5E]' },
          ].map(item => (
            <div key={item.label} className="bg-[#F7F8FA] border border-[#D9D9D6] rounded p-2">
              <div className="text-[8px] text-[#808285] font-mono uppercase mb-0.5">{item.label}</div>
              <div className={`text-[10px] font-bold ${item.color}`}>{item.val}</div>
            </div>
          ))}
        </div>

        {/* Financial breakdown */}
        <div className="bg-[#F7F8FA] border border-[#D9D9D6] rounded p-2.5 space-y-1.5">
          <div className="flex justify-between text-[#53565A] text-[11px]">
            <span>Hotel Overnight Rate</span>
            <span className="font-mono font-semibold text-[#1A1A1A]">${rate.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-[#007B5E] font-semibold text-[11px]">
            <span className="flex items-center gap-1"><CheckCircle2 size={11} /> AmEx Trip Protection</span>
            <span className="font-mono">-${rate.toFixed(2)}</span>
          </div>
          <div className="border-t border-[#D9D9D6] pt-1.5 flex justify-between font-bold text-[12px]">
            <span className="text-[#1A1A1A]">Your Out-of-Pocket:</span>
            <span className="font-mono text-[#007B5E]">${oop.toFixed(2)}</span>
          </div>
        </div>

        {/* Hold guarantee */}
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#E8F0FA] border border-[#006FCF]/20 text-[#006FCF] text-[10px]">
          <Clock size={11} className="shrink-0" />
          <span>Room held 24 hours. Digital Key ready instantly upon booking.</span>
        </div>
      </div>

      {/* Action buttons */}
      <div className="space-y-2 shrink-0">
        <motion.button
          whileTap={{ scale: isLocked ? 1 : 0.97 }}
          onClick={handleStartFaceIdBooking}
          disabled={isLocked}
          className="w-full py-2.5 px-4 rounded-lg bg-[#006FCF] hover:bg-[#00266B] text-white font-bold text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-80 cursor-pointer disabled:cursor-not-allowed"
        >
          {isLocked ? (
            <><Loader2 size={14} className="animate-spin" /><span>Face ID Verified · Securing via ACE™…</span></>
          ) : (
            <><Fingerprint size={14} /><span>⚡ 1-Tap Book Hotel (Face ID)</span></>
          )}
        </motion.button>

        <button
          onClick={onTalkToConcierge}
          disabled={isLocked}
          className="w-full py-2 px-4 rounded-lg bg-white border border-[#D9D9D6] text-[#006FCF] font-semibold text-[11px] flex items-center justify-center gap-2 hover:bg-[#E8F0FA] transition active:scale-95 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          <MessageCircle size={13} />
          <span>Talk to Concierge Marcus (Custom Options)</span>
        </button>
      </div>
    </motion.div>
  );
};
