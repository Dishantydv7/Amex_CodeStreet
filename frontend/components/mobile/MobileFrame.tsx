'use client';

import React, { useState, useEffect } from 'react';
import { Signal, Wifi, Battery } from 'lucide-react';

interface MobileFrameProps {
  children: React.ReactNode;
  overlay?: React.ReactNode;
}

export const MobileFrame: React.FC<MobileFrameProps> = ({ children, overlay }) => {
  const [time, setTime] = useState('06:47');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(`${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-[325px] h-[650px] bg-[#1A1A1A] rounded-[48px] border-[7px] border-[#2A2A2A] shadow-[0_24px_60px_rgba(0,0,0,0.45),0_0_0_1px_rgba(255,255,255,0.06)] relative overflow-hidden flex flex-col shrink-0" style={{ boxSizing: 'border-box' }}>

      {/* Status Bar */}
      <div className="shrink-0 h-8 px-6 flex items-center justify-between text-white z-50 relative bg-[#1A1A1A]">
        <span className="text-[11px] font-semibold tabular-nums tracking-tight">{time}</span>
        {/* Dynamic Island */}
        <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-24 h-5 bg-black rounded-full flex items-center justify-center gap-1.5 border border-[#333]">
          <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          <span className="text-[7.5px] text-[#006FCF] font-black font-mono tracking-widest">HORIZON</span>
        </div>
        <div className="flex items-center gap-1 text-white/80">
          <Signal size={11} /><Wifi size={11} /><Battery size={13} className="fill-white/80" />
        </div>
      </div>

      {/* Screen content — white/light AmEx mobile app */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden relative bg-white" style={{ scrollbarWidth: 'none' }}>
        <div className="h-full flex flex-col px-3 py-2">
          {children}
        </div>
      </div>

      {/* Home indicator */}
      <div className="shrink-0 h-5 bg-[#1A1A1A] flex items-center justify-center">
        <div className="w-28 h-[3px] bg-[#444] rounded-full" />
      </div>

      {overlay && (
        <div className="absolute inset-0 pointer-events-none z-[100]" style={{ top: '34px' }}>
          <div className="pointer-events-auto px-3 pt-1">{overlay}</div>
        </div>
      )}
    </div>
  );
};
