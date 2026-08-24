'use client';

import React from 'react';
import { Shield, Key, CreditCard, Lock, CheckCircle2, Fingerprint, Plane, Building2, Train, Sparkles, Cpu, Radio } from 'lucide-react';
import { AceLedgerData } from '@/types';

interface AmexAceLedgerProps {
  ledger?: AceLedgerData;
}

export const AmexAceLedger: React.FC<AmexAceLedgerProps> = ({ ledger }) => {
  if (!ledger) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-[#53565A] h-full min-h-[250px] space-y-2 py-12">
        <CreditCard size={24} className="text-[#D9D9D6]" />
        <p className="text-[12px] font-sans text-[#53565A]">ACE™ Commerce Ledger Standing By</p>
        <p className="text-[10px] font-sans text-[#97999B]">VCN issuance and purchase protection records populate after pipeline execution.</p>
      </div>
    );
  }

  const isHotel = ledger.booking_type === 'HOTEL' || ledger.authorized_amount === 289 || ledger.intent_details?.includes('Hospitality') || ledger.intent_details?.includes('Hilton');
  const isRail  = ledger.booking_type === 'RAIL'  || ledger.authorized_amount === 215 || ledger.intent_details?.includes('Rail');
  const displayType = isHotel ? 'HOTEL' : isRail ? 'RAIL' : 'FLIGHT';

  let displayTitle = ledger.booking_title;
  if (!displayTitle) {
    if (isHotel) displayTitle = "Hotel Accommodation: Hilton Chicago O'Hare Airport";
    else if (isRail) displayTitle = "Rail Rebooking: Amtrak Acela Executive (#2150)";
    else if (ledger.authorized_amount === 1245) displayTitle = "Flight Rebooking: Delta Air Lines DL 891 (ORD → LGA, First Class)";
    else if (ledger.intent_details?.includes('EWR')) displayTitle = "Flight Rebooking: United Airlines UA 904 (ORD → EWR)";
    else displayTitle = "Flight Rebooking: Delta Air Lines DL 882 (ORD → LGA)";
  }

  let displayCategory = ledger.booking_category;
  if (!displayCategory) {
    if (isHotel) displayCategory = "Hospitality · King Executive Suite (Terminal 3 Connected)";
    else if (isRail) displayCategory = "High-Speed Rail · Executive Class (Direct)";
    else if (ledger.authorized_amount === 1245) displayCategory = "Commercial Aviation · First Class (Direct)";
    else displayCategory = "Commercial Aviation · Business Class (Direct)";
  }

  let displayMerchant = ledger.merchant;
  if (!displayMerchant) {
    if (isHotel) displayMerchant = "Hilton Worldwide Holdings Inc.";
    else if (isRail) displayMerchant = "National Railroad Passenger Corp. (Amtrak)";
    else if (ledger.intent_details?.includes('EWR')) displayMerchant = "United Airlines, Inc.";
    else displayMerchant = "Delta Air Lines, Inc.";
  }

  let displayRef = ledger.pnr_or_confirmation;
  if (!displayRef) {
    if (isHotel) displayRef = "CONF: #HIL-AEX-884920";
    else if (isRail) displayRef = "PNR: AMTK-9281";
    else if (ledger.authorized_amount === 1245) displayRef = "PNR: AEX9899";
    else if (ledger.intent_details?.includes('EWR')) displayRef = "PNR: AEX9845";
    else displayRef = "PNR: AEX9821";
  }

  return (
    <div className="space-y-3 h-full overflow-y-auto -m-4" style={{ scrollbarWidth: 'thin' }}>
      {/* Booking Identity Header */}
      <div className="px-4 pt-4 pb-3 bg-[#006FCF] text-white flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded bg-white/20 text-white text-[9px] font-extrabold uppercase tracking-widest flex items-center gap-1 border border-white/30">
              {displayType === 'HOTEL' ? <Building2 size={10} /> : displayType === 'RAIL' ? <Train size={10} /> : <Plane size={10} />}
              {displayType === 'HOTEL' ? 'Hotel Accommodation' : displayType === 'RAIL' ? 'Rail Rebooking' : 'Flight Rebooking'}
            </span>
            <span className="px-2 py-0.5 rounded bg-white/20 text-white text-[9px] font-extrabold uppercase tracking-widest flex items-center gap-1 border border-white/30">
              <CheckCircle2 size={9} /> ACE™ Settled
            </span>
          </div>
          <h3 className="text-sm font-bold text-white leading-tight">{displayTitle}</h3>
          <p className="text-[10px] text-blue-100">{displayCategory} · {displayMerchant}</p>
        </div>
        {displayRef && (
          <div className="shrink-0 text-right bg-white/10 border border-white/25 px-2.5 py-1.5 rounded">
            <div className="text-[8px] text-blue-200 font-mono uppercase tracking-wider">Reference</div>
            <div className="font-mono text-xs font-black text-white">{displayRef}</div>
          </div>
        )}
      </div>

      <div className="px-4 pb-4 space-y-3">
        {/* Virtual Card Visual */}
        <div className="relative h-36 rounded-lg overflow-hidden shadow-md" style={{ background: 'linear-gradient(135deg, #8E9093 0%, #D0D3D4 35%, #EEEEEE 50%, #C8C9C7 70%, #8E9093 100%)' }}>
          {/* Card highlight */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute inset-0 p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-extrabold tracking-[0.2em] text-gray-700 uppercase">AMERICAN EXPRESS</span>
              <Radio size={14} className="text-gray-600" />
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-6 rounded bg-gradient-to-br from-yellow-500 to-yellow-200 border border-yellow-300 shadow flex items-center justify-center">
                <Cpu size={12} className="text-yellow-800" />
              </div>
              <span className="text-[8px] text-gray-600 font-mono uppercase tracking-widest">Single-Use Virtual Card</span>
            </div>
            <div>
              <div className="font-mono text-sm font-black text-gray-800 tracking-widest">{ledger.vcn}</div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-[9px] text-gray-600 font-semibold">Authorized:</span>
                <span className="font-mono font-black text-[#007B5E] text-sm">${ledger.authorized_amount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Ledger details grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-[#F7F8FA] border border-[#D9D9D6] rounded p-2.5">
            <div className="flex items-center justify-between text-[#53565A] text-[9px] font-extrabold uppercase tracking-wider mb-1">
              <span>Agent Identity</span>
              <Fingerprint size={11} className="text-[#007B5E]" />
            </div>
            <div className="font-mono text-[10px] font-bold text-[#006FCF]">{ledger.agent_id}</div>
            <div className="flex items-center gap-1 text-[9px] text-[#53565A] mt-1">
              <Lock size={9} className="text-[#007B5E]" />
              <span>X.509 · Cryptographically Signed</span>
            </div>
          </div>

          <div className="bg-[#F7F8FA] border border-[#D9D9D6] rounded p-2.5">
            <div className="flex items-center justify-between text-[#53565A] text-[9px] font-extrabold uppercase tracking-wider mb-1">
              <span>Cardholder Mandate</span>
              <Shield size={11} className="text-[#006FCF]" />
            </div>
            <div className="font-mono text-[10px] font-bold text-[#1A1A1A]">{ledger.cardholder_mandate}</div>
            <div className="flex items-center gap-1 text-[9px] text-[#007B5E] font-semibold mt-1">
              <CheckCircle2 size={9} />
              <span>Mandate Active & Verified</span>
            </div>
          </div>
        </div>

        {/* Intent Token */}
        <div className="bg-[#F7F8FA] border border-[#D9D9D6] rounded p-2.5">
          <div className="flex items-center justify-between text-[#53565A] text-[9px] font-extrabold uppercase tracking-wider mb-1">
            <span>Intent Token</span>
            <Key size={11} className="text-purple-600" />
          </div>
          <div className="font-mono text-[10px] font-bold text-purple-700">{ledger.intent_token}</div>
          <div className="text-[9px] text-[#53565A] mt-0.5">Verified: <span className="text-[#1A1A1A] font-medium">{ledger.intent_details}</span></div>
        </div>

        {/* Protection Status */}
        <div className="bg-[#E6F4F0] border border-[#B2DECE] rounded p-2.5 flex items-center gap-2">
          <Shield size={16} className="text-[#007B5E] shrink-0" />
          <div>
            <div className="text-[11px] font-bold text-[#007B5E]">🛡️ {ledger.protection_status}</div>
            <div className="text-[9px] text-[#53565A]">Transaction secured under AmEx ACE™ Agentic Commerce Experiences protocol.</div>
          </div>
        </div>
      </div>
    </div>
  );
};
