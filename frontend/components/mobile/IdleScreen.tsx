'use client';

import React from 'react';
import { Plane, CreditCard, ShieldCheck, User, Shield, Cpu, Radio } from 'lucide-react';

export const IdleScreen: React.FC = () => {
  return (
    <div className="flex-1 flex flex-col justify-between space-y-3 pt-1 text-[#1A1A1A]" style={{ fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}>
      {/* App Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src="/logo.jpg.avif"
            alt="American Express"
            className="w-8 h-8 rounded object-contain bg-white shadow-xs shrink-0"
          />
          <div>
            <div className="text-[11px] font-bold text-[#006FCF] uppercase tracking-wider">AmEx Platinum</div>
            <div className="text-[9px] text-[#53565A]">Member since 2014 · Centurion Candidate</div>
          </div>
        </div>
        <div className="w-7 h-7 rounded-full bg-[#F7F8FA] border border-[#D9D9D6] flex items-center justify-center">
          <User size={13} className="text-[#53565A]" />
        </div>
      </div>

      {/* AmEx Platinum Card Graphic */}
      <div className="w-full h-44 rounded-xl relative overflow-hidden shadow-lg" style={{ background: 'linear-gradient(135deg, #8E9093 0%, #C8C9C7 35%, #EEEEEE 50%, #D0D3D4 70%, #8E9093 100%)' }}>
        {/* Shine highlight */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/25 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute inset-0 p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-700">AMERICAN EXPRESS</span>
            <Radio size={14} className="text-gray-600" />
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-6 rounded bg-gradient-to-tr from-yellow-500 via-yellow-200 to-yellow-400 border border-yellow-300 shadow flex items-center justify-center">
              <Cpu size={12} className="text-yellow-800" />
            </div>
            <span className="text-[8px] font-mono text-gray-600 uppercase tracking-widest">PLATINUM CARD®</span>
          </div>
          <div>
            <div className="text-[11px] text-gray-600 font-mono tracking-[0.2em] font-bold">3782 •••••• 44921</div>
            <div className="text-xs font-black tracking-wider text-gray-800 mt-0.5">SARAH CHEN</div>
          </div>
          <div className="flex items-center justify-between text-[9px] border-t border-gray-400/30 pt-1.5">
            <span className="font-extrabold text-[#B07D28]">CENTURION CANDIDATE</span>
            <span className="text-[#007B5E] font-bold flex items-center gap-1">
              <ShieldCheck size={10} /> $1,000 Trip Protection
            </span>
          </div>
        </div>
      </div>

      {/* Upcoming Trip */}
      <div className="bg-white border border-[#D9D9D6] rounded-lg p-3 space-y-2.5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-[#53565A] uppercase tracking-wider">Upcoming Flight</span>
          <span className="px-2 py-0.5 rounded bg-[#E6F4F0] text-[#007B5E] text-[9px] font-bold border border-[#007B5E]/20 uppercase">ON TIME</span>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xl font-black text-[#1A1A1A]">ORD</div>
            <div className="text-[10px] text-[#53565A]">Chicago O&apos;Hare</div>
            <div className="text-[9px] text-[#006FCF] font-semibold mt-0.5">07:00 AM</div>
          </div>
          <div className="flex flex-col items-center px-3">
            <Plane size={16} className="text-[#006FCF] rotate-90 my-0.5" />
            <div className="w-12 h-px bg-[#D9D9D6]" />
            <span className="text-[9px] text-[#53565A] mt-0.5 font-mono font-bold">AA 1402</span>
          </div>
          <div className="text-right">
            <div className="text-xl font-black text-[#1A1A1A]">LGA</div>
            <div className="text-[10px] text-[#53565A]">New York LaGuardia</div>
            <div className="text-[9px] text-[#006FCF] font-semibold mt-0.5">10:10 AM</div>
          </div>
        </div>
        <div className="border-t border-[#D9D9D6] pt-1.5 flex items-center justify-between text-[9px] text-[#53565A]">
          <span>Gate H4 · Seat 2A (Business)</span>
          <span className="text-[#006FCF] font-bold">AI Monitoring Active</span>
        </div>
      </div>

      {/* Horizon AI Guardian */}
      <div className="bg-[#E8F0FA] border border-[#006FCF]/20 rounded-lg p-2.5 flex items-center gap-2.5">
        <Shield size={18} className="text-[#006FCF] shrink-0" />
        <div>
          <div className="text-[11px] font-bold text-[#006FCF]">Protected by AmEx Horizon AI™</div>
          <div className="text-[9px] text-[#53565A]">Continuous GDS monitoring. ACE™ mandate ready.</div>
        </div>
      </div>
    </div>
  );
};
