'use client';

import React, { useState } from 'react';
import { Plane, Train, Building2, Calendar, ShieldCheck, CheckCircle2, Sparkles } from 'lucide-react';
import { ConciergeCoPilotData, ConciergeAlternative } from '@/types';

interface ConciergeCoPilotProps {
  data?: ConciergeCoPilotData;
  activeScenario?: string;
  onExecuteReroute: (flightNumber: string) => void;
  isExecuting?: boolean;
}

const SCENARIO_CONTEXT: Record<string, { reason: string; note: string; statusColor: string }> = {
  standard_cancellation:  { reason: 'Severe Weather at ORD', note: 'AI matched DL 882 ($450, Score 0.824). Ticket issued autonomously — $0 out-of-pocket.', statusColor: 'text-[#007B5E]' },
  over_budget_copay:      { reason: 'Peak Demand / Fleet Shortage', note: 'DL 891 (First Class $1,245) exceeds $1,000 cap. Co-pay modal sent. Cardholder approval pending.', statusColor: 'text-[#C25700]' },
  flight_blackout_hotel:  { reason: 'Category 4 Hurricane Blackout', note: "All same-day departures grounded. Hilton O'Hare auto-staged. Next-day AM flights & hotels ready for override.", statusColor: 'text-[#C40000]' },
  double_api_failure:     { reason: 'Amadeus GDS 503 Timeout', note: 'Amadeus failed → Sabre fallback engaged. DL 882 rebooked via Sabre API. $0 out-of-pocket.', statusColor: 'text-[#006FCF]' },
  concierge_reroute_ewr:  { reason: 'Cardholder Destination Preference', note: 'Cardholder requested LGA → EWR switch. Select an alternative below and execute via ACE™.', statusColor: 'text-purple-700' },
};

const DEFAULT_ALTERNATIVES: ConciergeAlternative[] = [
  { flight_number: 'UA 904', carrier: 'United', origin: 'ORD', destination: 'EWR', departure_time: '08:45 AM', cabin_class: 'Business', cost: 420.00, gate: 'C18', seat: '2B' },
  { flight_number: 'DL 1120', carrier: 'Delta', origin: 'ORD', destination: 'JFK', departure_time: '09:15 AM', cabin_class: 'Business', cost: 460.00, gate: 'B12', seat: '4F' },
  { type: 'rail', service: 'Amtrak Acela Executive (#2150)', departure_time: '09:00 AM', cost: 215.00 },
];

const SCENARIO_3_ALTERNATIVES: ConciergeAlternative[] = [
  { flight_number: 'DL 1042', carrier: 'Delta', origin: 'ORD', destination: 'LGA', departure_time: 'Tomorrow 06:30 AM', arrival_time: 'Tomorrow 09:40 AM', cabin_class: 'Business', cost: 440.00, gate: 'B7', seat: '3B', type: 'flight', service: 'Next-Day Morning Flight' },
  { flight_number: 'UA 620', carrier: 'United', origin: 'ORD', destination: 'EWR', departure_time: 'Tomorrow 07:15 AM', arrival_time: 'Tomorrow 10:25 AM', cabin_class: 'Business', cost: 420.00, gate: 'C12', seat: '2A', type: 'flight', service: 'Next-Day Morning Flight' },
  { type: 'hotel', service: "Hyatt Regency O'Hare (Executive Suite)", departure_time: 'Immediate Check-in (24h)', cost: 265.00, gate: 'Connected Shuttle', seat: 'Suite 912', carrier: 'Hyatt', destination: 'ORD Airport' },
  { type: 'hotel', service: 'The Gwen, Luxury Collection Chicago (Deluxe)', departure_time: 'Immediate Check-in (24h)', cost: 380.00, gate: 'Downtown Express', seat: 'Deluxe King', carrier: 'The Gwen', destination: 'Chicago Downtown' },
];

export const ConciergeCoPilot: React.FC<ConciergeCoPilotProps> = ({ data, activeScenario = '', onExecuteReroute, isExecuting = false }) => {
  const isScenario3 = activeScenario === 'flight_blackout_hotel';
  const alternatives = data?.alternatives?.length ? data.alternatives : (isScenario3 ? SCENARIO_3_ALTERNATIVES : DEFAULT_ALTERNATIVES);
  const defaultSel = isScenario3 ? 'DL 1042' : 'UA 904';
  const [selectedAlt, setSelectedAlt] = useState<string>(defaultSel);
  const ctx = SCENARIO_CONTEXT[activeScenario];

  return (
    <div className="h-full flex flex-col gap-3 overflow-hidden -m-4">
      {/* Cardholder Profile Header */}
      <div className="bg-[#006FCF] px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center font-black text-[#006FCF] text-sm shadow shrink-0">
            SC
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">Sarah Chen</span>
              <span className="px-2 py-0.5 rounded bg-white/20 text-white text-[9px] font-extrabold uppercase tracking-widest border border-white/30 flex items-center gap-1">
                <Sparkles size={9} className="text-yellow-200" />
                Platinum
              </span>
            </div>
            <p className="text-[10px] text-blue-100">Card •••• 4921 · Member Since 2014 · Centurion Candidate</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[9px] text-blue-200 block uppercase tracking-wider">Trip Protection</span>
          <span className="text-sm font-black text-white">$1,000 / Incident</span>
        </div>
      </div>

      {/* Incident Context */}
      {ctx && (
        <div className="mx-4 bg-[#F7F8FA] border border-[#D9D9D6] rounded p-3 space-y-2 shrink-0">
          <div className="flex items-center gap-1.5">
            <ShieldCheck size={13} className="text-[#006FCF]" />
            <span className="text-[10px] font-extrabold text-[#006FCF] uppercase tracking-widest">Concierge Incident Dossier</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[{ label: 'Disrupted Route', val: 'AA 1402 · ORD → LGA', color: '' }, { label: 'Root Cause', val: ctx.reason, color: ctx.statusColor }, { label: 'AI Status', val: 'Horizon Protected', color: 'text-[#007B5E]' }].map(item => (
              <div key={item.label} className="bg-white border border-[#D9D9D6] rounded p-2">
                <div className="text-[8px] text-[#97999B] uppercase font-bold mb-0.5">{item.label}</div>
                <div className={`font-bold text-[10px] ${item.color || 'text-[#1A1A1A]'}`}>{item.val}</div>
              </div>
            ))}
          </div>
          <div className="bg-white border border-[#D9D9D6] rounded p-2 text-[10px] text-[#1A1A1A] leading-relaxed">
            <span className="text-[#006FCF] font-bold">CRM Note: </span>{ctx.note}
          </div>
        </div>
      )}

      {/* Route Alternatives */}
      <div className="flex-1 overflow-y-auto mx-4 mb-4 space-y-2" style={{ scrollbarWidth: 'thin' }}>
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] font-bold text-[#53565A] uppercase tracking-wider">
            {isScenario3 ? 'Next-Day Departures & Hotel Staging' : 'Multi-Modal Routing Alternatives'}
          </span>
          <span className="text-[9px] text-[#006FCF] font-mono">ACE™ Override Enabled</span>
        </div>

        {alternatives.map((alt, idx) => {
          const isHotel = alt.type === 'hotel';
          const isRail  = alt.type === 'rail';
          const isNextDay = alt.departure_time?.includes('Tomorrow');
          const id = alt.flight_number ?? alt.service ?? `alt-${idx}`;
          const isSelected = selectedAlt === id;

          return (
            <div
              key={id}
              onClick={() => setSelectedAlt(id)}
              className={`p-2.5 rounded border flex items-center justify-between gap-2 cursor-pointer transition-all ${
                isSelected ? 'bg-[#E8F0FA] border-[#006FCF]' : 'bg-white border-[#D9D9D6] hover:border-[#006FCF]/40'
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {isHotel ? <Building2 size={12} className="text-[#B07D28] shrink-0" /> : isRail ? <Train size={12} className="text-[#53565A] shrink-0" /> : <Plane size={12} className="text-[#006FCF] shrink-0" />}
                  <span className={`font-bold text-xs truncate ${isSelected ? 'text-[#006FCF]' : 'text-[#1A1A1A]'}`}>
                    {isHotel || isRail ? alt.service : `${alt.flight_number} (ORD → ${alt.destination})`}
                  </span>
                  {isHotel ? (
                    <span className="px-1.5 py-0.5 bg-[#FFF3E6] text-[#C25700] text-[8px] rounded font-bold border border-[#C25700]/20 shrink-0">Hotel Rebook</span>
                  ) : isNextDay ? (
                    <span className="px-1.5 py-0.5 bg-purple-50 text-purple-700 text-[8px] rounded font-bold border border-purple-200 shrink-0 flex items-center gap-0.5"><Calendar size={8} /> Next-Day</span>
                  ) : !isRail && alt.cabin_class ? (
                    <span className="px-1.5 py-0.5 bg-[#E8F0FA] text-[#006FCF] text-[8px] rounded font-bold border border-[#006FCF]/20 shrink-0">{alt.cabin_class}</span>
                  ) : null}
                </div>
                <p className="text-[10px] text-[#53565A] mt-0.5">
                  {isHotel ? `Check-in ${alt.departure_time} · ${alt.seat || 'Suite'} · $${alt.cost.toFixed(0)} (AmEx Covered)` : isRail ? `Departs ${alt.departure_time} · Union Station · $${alt.cost.toFixed(0)}` : `Departs ${alt.departure_time} · Gate ${alt.gate || '—'} Seat ${alt.seat || '—'} · $${alt.cost.toFixed(0)} ${alt.cost <= 1000 ? '(AmEx Covered)' : '(Co-Pay)'}`}
                </p>
              </div>

              <button
                onClick={(e) => { e.stopPropagation(); setSelectedAlt(id); onExecuteReroute(id); }}
                disabled={isExecuting}
                className={`shrink-0 px-3 py-1.5 rounded text-[10px] font-bold transition flex items-center justify-center min-w-[70px] cursor-pointer ${
                  isExecuting && isSelected ? 'bg-[#006FCF]/70 text-white cursor-wait'
                  : isSelected ? 'bg-[#006FCF] hover:bg-[#00266B] text-white shadow-sm'
                  : 'bg-[#F7F8FA] hover:bg-[#E8F0FA] text-[#53565A] border border-[#D9D9D6] disabled:opacity-50'
                }`}
              >
                {isExecuting && isSelected ? (
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full border-2 border-white border-t-transparent animate-spin shrink-0" />
                    <span>Issuing…</span>
                  </span>
                ) : isSelected ? '⚡ ACE™' : 'Select'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
