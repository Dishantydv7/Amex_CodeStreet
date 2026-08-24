'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ShieldCheck, CheckCircle, ChevronDown, ChevronUp, XCircle, ArrowRight } from 'lucide-react';
import { BookingDetails, OriginalFlightData } from '@/types';

interface BoardingPassViewProps {
  data?: BookingDetails;
  originalFlight?: OriginalFlightData;
  onBack: () => void;
}

const DEST_LABELS: Record<string, string> = {
  LGA: 'LaGuardia', EWR: 'Newark', JFK: 'JFK', ORD: "O'Hare", NYP: 'Penn Station',
};
const getLabel = (code: string) => DEST_LABELS[code] ?? code;

export const BoardingPassView: React.FC<BoardingPassViewProps> = ({ data, originalFlight, onBack }) => {
  const [showComparison, setShowComparison] = useState(false);

  const flight          = data?.flight_number    ?? 'DL 882';
  const carrier         = data?.carrier          ?? 'Delta Air Lines';
  const gate            = data?.gate             ?? 'B7';
  const seat            = data?.seat             ?? '3B';
  const cabin           = data?.cabin_class      ?? 'Business';
  const pnr             = data?.pnr              ?? 'AEX9821';
  const origin          = data?.origin           ?? 'ORD';
  const destination     = data?.destination      ?? 'LGA';
  const depTime         = data?.departure_time   ?? '08:15 AM';
  const arrTime         = data?.arrival_time     ?? '11:25 AM';
  const cost            = data?.cost             ?? 450;
  const updatedByConcierge = data?.updated_by_concierge;

  const orig: OriginalFlightData = originalFlight ?? {
    flight_number: 'AA 1402', carrier: 'American Airlines', origin: 'ORD', destination: 'LGA',
    departure_time: '07:45 AM', arrival_time: '11:05 AM', cabin_class: 'Business', cost: 620.00, status: 'CANCELLED',
  };

  const hasChangedRoute   = origin !== orig.origin || destination !== orig.destination;
  const hasChangedTime    = depTime !== orig.departure_time;
  const hasChangedCarrier = carrier !== orig.carrier;
  const hasSavings        = orig.cost > cost;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
      className="flex-1 flex flex-col gap-2 overflow-y-auto text-[#1A1A1A]"
      style={{ scrollbarWidth: 'none', fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between shrink-0">
        <button onClick={onBack} className="flex items-center gap-1 text-[11px] text-[#53565A] hover:text-[#006FCF] transition cursor-pointer font-medium">
          <ArrowLeft size={13} /> Back
        </button>
        <span className="text-[9px] uppercase font-bold tracking-widest text-[#006FCF]">Apple Wallet Pass</span>
      </div>

      {/* Concierge updated badge */}
      {updatedByConcierge && (
        <div className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E6F4F0] border border-[#007B5E]/20 text-[#007B5E] text-[10px] font-bold shrink-0">
          <CheckCircle size={12} />
          Updated by Concierge Marcus
        </div>
      )}

      {/* Boarding pass card */}
      <div className="bg-white rounded-xl overflow-hidden shadow-lg border border-[#D9D9D6] flex flex-col shrink-0">

        {/* Carrier header — AmEx blue */}
        <div className="bg-[#006FCF] px-4 py-3 text-white flex items-center justify-between">
          <div>
            <div className="text-[12px] font-extrabold uppercase tracking-wider">{carrier}</div>
            <div className="text-[9px] text-blue-100">{cabin} Class</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-mono font-bold">PNR: {pnr}</div>
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/20 text-blue-100 text-[8px] font-bold mt-0.5 border border-white/25">
              <ShieldCheck size={8} /> TSA PRE✓
            </span>
          </div>
        </div>

        {/* Route row */}
        <div className="px-4 py-3 flex items-center justify-between bg-white border-b border-[#D9D9D6]">
          <div>
            <div className="text-2xl font-black text-[#1A1A1A]">{origin}</div>
            <div className="text-[9px] text-[#808285]">{getLabel(origin)}</div>
            <div className="text-[10px] font-semibold text-[#006FCF] mt-0.5">{depTime}</div>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[9px] font-mono text-[#006FCF] font-bold">{flight}</span>
            <div className="w-14 h-px bg-[#D9D9D6] my-1" />
            <span className="text-[8px] text-[#808285]">Direct</span>
          </div>
          <div className="text-right">
            <div className="text-2xl font-black text-[#1A1A1A]">{destination}</div>
            <div className="text-[9px] text-[#808285]">{getLabel(destination)}</div>
            <div className="text-[10px] font-semibold text-[#006FCF] mt-0.5">{arrTime}</div>
          </div>
        </div>

        {/* Gate / Seat / Passenger */}
        <div className="px-4 py-2.5 grid grid-cols-3 gap-1.5 bg-[#F7F8FA] border-b border-dashed border-[#D9D9D6] text-center">
          {[
            { label: 'Passenger', val: 'SARAH CHEN', color: 'text-[#1A1A1A]', size: 'text-[10px]' },
            { label: 'Gate',      val: gate,          color: 'text-[#006FCF]', size: 'text-[15px]' },
            { label: 'Seat',      val: seat,          color: 'text-[#006FCF]', size: 'text-[15px]' },
          ].map(item => (
            <div key={item.label}>
              <div className="text-[8px] uppercase tracking-wider text-[#808285] font-bold">{item.label}</div>
              <div className={`${item.size} font-extrabold mt-0.5 ${item.color}`}>{item.val}</div>
            </div>
          ))}
        </div>

        {/* QR Code area */}
        <div className="bg-[#F7F8FA] flex flex-col items-center justify-center gap-1.5 py-3">
          <div className="w-20 h-20 bg-white p-1.5 border border-[#D9D9D6] rounded-lg shadow-inner">
            <div className="grid grid-cols-6 gap-0.5 w-full h-full">
              {Array.from({ length: 36 }).map((_, i) => (
                <div key={i} className={`rounded-[1px] ${(i * 7 + 3) % 5 === 0 || i % 3 === 0 ? 'bg-[#1A1A1A]' : 'bg-[#F7F8FA]'}`} />
              ))}
            </div>
          </div>
          <span className="text-[9px] font-mono text-[#808285] tracking-widest uppercase">
            {pnr}-{flight.replace(' ', '')}-VCN
          </span>
        </div>
      </div>

      {/* Compare toggle */}
      <button
        onClick={() => setShowComparison(v => !v)}
        className="shrink-0 w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white border border-[#D9D9D6] hover:border-[#006FCF] text-[11px] font-bold text-[#53565A] hover:text-[#006FCF] transition cursor-pointer"
      >
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#B07D28] animate-pulse" />
          Compare with Cancelled Flight
        </span>
        {showComparison ? <ChevronUp size={14} className="text-[#808285]" /> : <ChevronDown size={14} className="text-[#808285]" />}
      </button>

      <AnimatePresence>
        {showComparison && (
          <motion.div
            key="comparison"
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden shrink-0"
          >
            <div className="bg-white border border-[#D9D9D6] rounded-xl overflow-hidden">
              {/* Header */}
              <div className="px-3 py-2 bg-[#F7F8FA] border-b border-[#D9D9D6] flex items-center justify-between">
                <span className="text-[10px] font-bold text-[#808285] uppercase tracking-widest">Flight Comparison</span>
                <span className="text-[9px] text-[#007B5E] font-bold font-mono">AI REBOOKED</span>
              </div>

              <div className="grid grid-cols-2 divide-x divide-[#D9D9D6]">
                {/* Original / Cancelled */}
                <div className="p-2.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 mb-1">
                    <XCircle size={11} className="text-[#C40000] shrink-0" />
                    <span className="text-[10px] font-bold text-[#C40000] uppercase tracking-wide">Original</span>
                  </div>
                  <div className="text-[10px] font-bold text-[#1A1A1A]">{orig.flight_number}</div>
                  <div className="text-[9px] text-[#808285]">{orig.carrier}</div>
                  <div className="flex items-center gap-0.5 text-[#53565A] font-mono text-[9px]">
                    {orig.origin} <ArrowRight size={7} className="text-[#808285]" /> {orig.destination}
                  </div>
                  <div className="text-[9px] text-[#808285]">{orig.departure_time} → {orig.arrival_time}</div>
                  <div className="text-[9px] text-[#808285]">{orig.cabin_class}</div>
                  <div className="text-[10px] font-mono text-[#1A1A1A]">${orig.cost.toFixed(0)}</div>
                  <span className="inline-block px-1.5 py-0.5 rounded bg-[#FFECEC] border border-[#C40000]/20 text-[#C40000] text-[8px] font-bold uppercase">{orig.status}</span>
                </div>

                {/* New booking */}
                <div className="p-2.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 mb-1">
                    <CheckCircle size={11} className="text-[#007B5E] shrink-0" />
                    <span className="text-[10px] font-bold text-[#007B5E] uppercase tracking-wide">New Booking</span>
                  </div>
                  <div className={`text-[10px] font-bold ${hasChangedCarrier ? 'text-[#B07D28]' : 'text-[#1A1A1A]'}`}>{flight}</div>
                  <div className={`text-[9px] ${hasChangedCarrier ? 'text-[#C25700]' : 'text-[#808285]'}`}>{carrier}</div>
                  <div className={`flex items-center gap-0.5 font-mono text-[9px] ${hasChangedRoute ? 'text-[#B07D28]' : 'text-[#53565A]'}`}>
                    {origin} <ArrowRight size={7} className="text-[#808285]" /> {destination}
                  </div>
                  <div className={`text-[9px] ${hasChangedTime ? 'text-[#C25700]' : 'text-[#808285]'}`}>{depTime} → {arrTime}</div>
                  <div className="text-[9px] text-[#808285]">{cabin}</div>
                  <div className="text-[10px] font-mono text-[#007B5E]">${cost.toFixed(0)}</div>
                  <span className="inline-block px-1.5 py-0.5 rounded bg-[#E6F4F0] border border-[#007B5E]/20 text-[#007B5E] text-[8px] font-bold uppercase">CONFIRMED</span>
                </div>
              </div>

              {/* Delta summary */}
              <div className="border-t border-[#D9D9D6] px-3 py-2 grid grid-cols-3 gap-2 text-center text-[9px] bg-[#F7F8FA]">
                <div>
                  <div className="text-[#808285] uppercase font-bold mb-0.5">Route</div>
                  <div className={hasChangedRoute ? 'text-[#C25700] font-bold' : 'text-[#007B5E] font-bold'}>
                    {hasChangedRoute ? '↻ Changed' : '✓ Same'}
                  </div>
                </div>
                <div>
                  <div className="text-[#808285] uppercase font-bold mb-0.5">Savings</div>
                  <div className={hasSavings ? 'text-[#007B5E] font-bold' : 'text-[#808285] font-bold'}>
                    {hasSavings ? `-$${(orig.cost - cost).toFixed(0)}` : 'AmEx Covered'}
                  </div>
                </div>
                <div>
                  <div className="text-[#808285] uppercase font-bold mb-0.5">OOP Cost</div>
                  <div className="text-[#007B5E] font-bold">${data?.out_of_pocket?.toFixed(0) ?? '0'}</div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <div className="flex items-center justify-center gap-1 text-[9px] text-[#808285] pb-1 shrink-0">
        <CheckCircle size={10} className="text-[#007B5E]" />
        AmEx Horizon AI — Autonomous Rebooking via ACE™
      </div>
    </motion.div>
  );
};
