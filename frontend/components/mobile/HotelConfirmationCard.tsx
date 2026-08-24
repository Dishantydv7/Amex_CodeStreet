'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2, Key, CheckCircle, Phone, Copy, Check,
  ShieldCheck, MapPin, Sparkles, QrCode, Wifi, Coffee,
  Clock, X, Radio, Lock, Unlock, CreditCard,
} from 'lucide-react';
import { HotelData } from '@/types';

interface HotelConfirmationCardProps {
  data?: HotelData;
  onTalkToConcierge: () => void;
}

export const HotelConfirmationCard: React.FC<HotelConfirmationCardProps> = ({ data, onTalkToConcierge }) => {
  const [copied, setCopied]               = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [isNfcUnlocking, setIsNfcUnlocking]  = useState(false);
  const [nfcUnlocked, setNfcUnlocked]        = useState(false);

  const hotelName    = data?.hotel_name           || "Hilton Chicago O'Hare Airport";
  const location     = data?.location             || "Direct Terminal 2/3 Pedestrian Walkway";
  const roomType     = data?.room_type            || "Executive King Suite · Lounge Access";
  const checkIn      = data?.check_in             || "Immediate Access · 24-Hour Hold";
  const confNumber   = data?.confirmation_number  || "#HIL-AEX-884920";
  const rate         = data?.rate                 ?? 289.00;
  const qrPass       = data?.qr_pass              || "HIL-AEX-884920-VCN";

  const handleCopy = () => {
    navigator.clipboard.writeText(confNumber).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTestNfcUnlock = () => {
    setIsNfcUnlocking(true);
    setNfcUnlocked(false);
    setTimeout(() => {
      setIsNfcUnlocking(false);
      setNfcUnlocked(true);
      setTimeout(() => setNfcUnlocked(false), 4000);
    }, 1200);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="flex-1 flex flex-col gap-2 py-1 text-[#1A1A1A] overflow-y-auto relative"
      style={{ scrollbarWidth: 'none', fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}
    >
      {/* Status banner */}
      <div className="flex items-center justify-between px-0.5 shrink-0">
        <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E6F4F0] border border-[#007B5E]/20 text-[#007B5E] text-[10px] font-bold">
          <CheckCircle className="w-3 h-3" />
          Autonomous Hotel Staged
        </div>
        <span className="text-[10px] text-[#007B5E] font-mono font-bold">$0 Out-of-Pocket</span>
      </div>

      {/* Hotel Pass Card */}
      <div className="bg-white border border-[#D9D9D6] rounded-xl overflow-hidden shadow-sm flex flex-col shrink-0">
        {/* Pass header — AmEx blue */}
        <div className="bg-[#006FCF] p-3 text-white">
          <div className="flex items-start justify-between">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-blue-100 text-[10px] font-bold uppercase tracking-wider">
                <Building2 size={11} />
                <span>AmEx Travel Protection Pass</span>
              </div>
              <h3 className="text-[13px] font-extrabold text-white leading-tight">{hotelName}</h3>
              <p className="text-[10px] text-blue-100 flex items-center gap-1">
                <MapPin size={9} className="text-yellow-300 shrink-0" />
                <span>{location}</span>
              </p>
            </div>
            <div className="shrink-0 text-right bg-white/15 border border-white/25 rounded px-2 py-1">
              <span className="text-[8px] font-mono text-blue-100 block uppercase">Conf ID</span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 text-yellow-300 font-mono font-bold text-[10px] hover:text-yellow-200 transition cursor-pointer"
              >
                {confNumber}
                {copied ? <Check className="w-3 h-3 text-green-300" /> : <Copy className="w-2.5 h-2.5 text-blue-200" />}
              </button>
            </div>
          </div>
        </div>

        {/* Room details */}
        <div className="p-2.5 space-y-2 bg-white">
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Room Category', val: roomType, color: 'text-[#1A1A1A]' },
              { label: 'Check-In Window', val: checkIn, color: 'text-[#007B5E]' },
            ].map((item) => (
              <div key={item.label} className="bg-[#F7F8FA] border border-[#D9D9D6] rounded p-2">
                <div className="text-[8px] text-[#808285] font-mono uppercase mb-0.5">{item.label}</div>
                <div className={`text-[10px] font-bold ${item.color}`}>{item.val}</div>
              </div>
            ))}
          </div>

          {/* QR voucher row */}
          <div className="bg-[#F7F8FA] border border-[#D9D9D6] rounded p-2 flex items-center justify-between gap-2">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1 text-[10px] font-bold text-[#006FCF] uppercase tracking-wider">
                <QrCode size={11} />
                <span>Digital Key Voucher</span>
              </div>
              <p className="text-[9px] text-[#53565A] leading-tight">Scan at front desk or tap for Apple Wallet NFC Key.</p>
              <div className="font-mono text-[9px] text-[#808285] uppercase tracking-widest">{qrPass}</div>
            </div>
            {/* QR visual */}
            <div className="w-14 h-14 bg-white border border-[#D9D9D6] rounded p-1 shrink-0 flex items-center justify-center shadow-inner">
              <div className="grid grid-cols-5 gap-0.5 w-full h-full">
                {Array.from({ length: 25 }).map((_, i) => (
                  <div
                    key={i}
                    className={`rounded-[1px] ${
                      (i * 3 + 2) % 4 === 0 || i % 2 === 0 ? 'bg-[#1A1A1A]' : 'bg-[#F7F8FA]'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* VCN footer */}
          <div className="flex items-center justify-between text-[10px] px-1">
            <span className="text-[#53565A]">AmEx ACE™ VCN Authorization:</span>
            <span className="font-mono font-bold text-[#007B5E]">${rate.toFixed(2)} ($0 OOP)</span>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="space-y-2 mt-auto shrink-0">
        <button
          onClick={() => setShowWalletModal(true)}
          className="w-full py-2.5 px-4 rounded-lg bg-[#006FCF] hover:bg-[#00266B] text-white font-bold text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition active:scale-95 cursor-pointer"
        >
          <Key className="w-4 h-4 text-yellow-300 animate-pulse" />
          <span>📱 View Apple Wallet Pass Voucher</span>
        </button>

        <button
          onClick={onTalkToConcierge}
          className="w-full py-2 px-4 rounded-lg bg-white border border-[#D9D9D6] text-[#006FCF] font-semibold text-[11px] flex items-center justify-center gap-2 hover:bg-[#E8F0FA] transition active:scale-95 cursor-pointer"
        >
          <Phone className="w-3.5 h-3.5 text-[#007B5E]" />
          <span>Speak to Marcus (Priority Concierge)</span>
        </button>
      </div>

      {/* Apple Wallet Pass Modal — Edge-to-Edge inside Mobile Viewport with AmEx Light Theme */}
      <AnimatePresence>
        {showWalletModal && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            className="absolute -top-2 -bottom-2 -left-3 -right-3 bg-[#F7F8FA] z-50 flex flex-col justify-between overflow-hidden shadow-2xl"
            style={{ scrollbarWidth: 'none' }}
          >
            {/* Modal header bar */}
            <div className="bg-[#006FCF] px-4 py-3 text-white flex items-center justify-between shrink-0 shadow-sm">
              <div className="flex items-center gap-2">
                <img
                  src="/logo.jpg.avif"
                  alt="American Express"
                  className="w-6 h-6 rounded object-contain bg-white shadow-2xs shrink-0"
                />
                <div>
                  <span className="text-[11px] font-bold text-white uppercase tracking-wider block">Apple Wallet Pass</span>
                  <span className="text-[9px] text-blue-100">AmEx Travel Protection Voucher</span>
                </div>
              </div>
              <button
                onClick={() => setShowWalletModal(false)}
                className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition active:scale-90 cursor-pointer"
                title="Close"
              >
                <X size={14} />
              </button>
            </div>

            {/* Pass Content Area */}
            <div className="p-3 space-y-2.5 flex-1 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
              {/* Apple Wallet Pass Card Container */}
              <div className="bg-white border border-[#D9D9D6] rounded-2xl p-3 shadow-md space-y-2.5">
                {/* Hotel Brand Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[9px] font-mono text-[#B07D28] uppercase font-bold tracking-wider block">
                      Hilton Honors™ VIP Pass
                    </span>
                    <h4 className="text-xs font-black text-[#1A1A1A]">{hotelName}</h4>
                  </div>
                  <div className="px-2 py-0.5 rounded-full bg-[#F5EDD0] border border-[#C9A84C] text-[#7A5C1E] text-[8px] font-bold uppercase">
                    ROOM 814
                  </div>
                </div>

                {/* NFC Simulator */}
                <div className="bg-[#F7F8FA] border border-[#D9D9D6] rounded-xl p-2.5 flex flex-col items-center justify-center text-center space-y-1.5">
                  <div className="relative flex items-center justify-center w-12 h-12">
                    {isNfcUnlocking && <span className="absolute w-12 h-12 rounded-full bg-[#006FCF]/30 animate-ping" />}
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                        nfcUnlocked
                          ? 'bg-[#007B5E] text-white shadow-lg scale-110'
                          : isNfcUnlocking
                          ? 'bg-[#006FCF] text-white animate-pulse'
                          : 'bg-white border border-[#D9D9D6] text-[#006FCF]'
                      }`}
                    >
                      {nfcUnlocked ? <Unlock size={18} /> : isNfcUnlocking ? <Radio size={18} className="animate-spin" /> : <Lock size={18} />}
                    </div>
                  </div>
                  <div className="text-[11px] font-bold text-[#1A1A1A]">
                    {nfcUnlocked
                      ? '🟢 Door Unlocked — Suite 814 Open!'
                      : isNfcUnlocking
                      ? 'Transmitting NFC Key Token…'
                      : 'NFC Contactless Room Key'}
                  </div>
                  <p className="text-[9px] text-[#808285]">
                    {nfcUnlocked
                      ? 'Access granted via Apple Wallet NFC'
                      : 'Hold iPhone near door lock sensor at Hilton Suite 814'}
                  </p>
                  <button
                    onClick={handleTestNfcUnlock}
                    disabled={isNfcUnlocking}
                    className="px-3 py-1.5 rounded-lg bg-[#E8F0FA] border border-[#006FCF]/30 text-[#006FCF] text-[9px] font-bold transition cursor-pointer active:scale-95 disabled:opacity-50 hover:bg-[#CCE0F5]"
                  >
                    ⚡ Test Door Unlock Simulator
                  </button>
                </div>

                {/* Guest info grid */}
                <div className="grid grid-cols-3 gap-1.5 text-center">
                  {[
                    { label: 'Guest', val: 'Sarah Chen', color: 'text-[#1A1A1A]' },
                    { label: 'Room', val: 'Suite 814', color: 'text-[#B07D28]' },
                    { label: 'Late Checkout', val: '12:00 PM', color: 'text-[#007B5E]' },
                  ].map((item) => (
                    <div key={item.label} className="bg-[#F7F8FA] border border-[#D9D9D6] rounded p-1.5">
                      <div className="text-[8px] text-[#808285] uppercase font-mono">{item.label}</div>
                      <div className={`text-[9px] font-bold mt-0.5 ${item.color}`}>{item.val}</div>
                    </div>
                  ))}
                </div>

                {/* Amenities */}
                <div className="bg-[#F7F8FA] border border-[#D9D9D6] rounded-xl p-2 space-y-1.5">
                  <div className="text-[9px] font-bold text-[#1A1A1A] uppercase tracking-wider flex items-center gap-1">
                    <Sparkles size={10} className="text-[#B07D28]" />
                    <span>Executive Lounge &amp; Hotel Amenities</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-[#53565A] text-[9px]">
                    <div className="flex items-center gap-1">
                      <Coffee size={10} className="text-[#B07D28] shrink-0" />
                      <span>Lounge Access (Fl. 8)</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Wifi size={10} className="text-[#006FCF] shrink-0" />
                      <span>Fast WiFi (Pass: AMEX2026)</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock size={10} className="text-[#007B5E] shrink-0" />
                      <span>24h In-Room Dining</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <CreditCard size={10} className="text-purple-600 shrink-0" />
                      <span>$0 OOP (ACE™)</span>
                    </div>
                  </div>
                </div>

                {/* Barcode */}
                <div className="bg-white border border-[#D9D9D6] rounded-xl p-2 flex flex-col items-center space-y-1 shadow-inner">
                  <div className="flex items-center justify-center gap-[2px] h-8 w-full overflow-hidden px-2">
                    {Array.from({ length: 48 }).map((_, i) => (
                      <div
                        key={i}
                        className={`h-full ${
                          (i * 5 + 2) % 3 === 0 || i % 4 === 0 ? 'w-[3px] bg-[#1A1A1A]' : 'w-[1.5px] bg-[#808285]'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-[8px] text-[#808285] font-bold tracking-widest uppercase">
                    {confNumber} · {qrPass}
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Bottom Close Button */}
            <div className="p-3 pt-1 shrink-0 bg-[#F7F8FA] border-t border-[#D9D9D6]">
              <button
                onClick={() => setShowWalletModal(false)}
                className="w-full py-2.5 px-4 rounded-lg bg-[#006FCF] hover:bg-[#00266B] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition active:scale-95 cursor-pointer"
              >
                Close Pass Voucher
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
