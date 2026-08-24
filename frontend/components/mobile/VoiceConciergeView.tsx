'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PhoneOff, Mic, Volume2, ShieldCheck, User } from 'lucide-react';

interface VoiceConciergeViewProps {
  onEndCall: () => void;
}

export const VoiceConciergeView: React.FC<VoiceConciergeViewProps> = ({ onEndCall }) => {
  const [seconds, setSeconds] = useState(14);
  const [isMuted, setIsMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (sec: number) =>
    `${Math.floor(sec / 60)
      .toString()
      .padStart(2, '0')}:${(sec % 60).toString().padStart(2, '0')}`;
  const barHeights = [35, 70, 85, 55, 90, 100, 60, 45, 80, 30];

  return (
    <div
      className="h-full w-full flex flex-col justify-between bg-white text-[#1A1A1A] overflow-hidden py-2 select-none"
      style={{ fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}
    >
      {/* Top info */}
      <div className="flex flex-col items-center pt-2 px-4">
        <div className="flex items-center gap-1.5 px-3 py-1 bg-[#E6F4F0] border border-[#007B5E]/30 rounded-full text-[#007B5E] text-[9px] font-bold uppercase tracking-wider mb-2 shadow-xs">
          <ShieldCheck className="w-3.5 h-3.5 text-[#007B5E]" />
          AmEx SecureVoice™ Priority Line
        </div>
        <p className="text-base font-black text-[#1A1A1A] uppercase tracking-wide">Marcus Vance</p>
        <p className="text-[11px] text-[#53565A] font-medium mt-0.5">Lead Concierge · Centurion Travel Desk</p>
        <span className="text-[11px] font-mono font-bold text-[#006FCF] mt-1.5 tabular-nums bg-[#E8F0FA] border border-[#006FCF]/20 px-3 py-0.5 rounded-full">
          {formatTime(seconds)}
        </span>
      </div>

      {/* Avatar + waveform */}
      <div className="flex flex-col items-center flex-1 justify-center gap-3.5 px-2">
        <div className="relative">
          <div className="w-20 h-20 rounded-full bg-[#006FCF] border-4 border-[#CCE0F5] flex items-center justify-center shadow-lg relative z-10">
            <User className="w-10 h-10 text-white" />
          </div>
          <div className="absolute -inset-2.5 rounded-full border-2 border-[#006FCF]/25 animate-ping pointer-events-none" />
        </div>

        {/* Audio waveform bars */}
        <div className="flex items-center gap-1.5 h-8">
          {barHeights.map((h, i) => (
            <motion.div
              key={i}
              className="w-1 bg-[#006FCF] rounded-full"
              animate={{ height: [`${h * 0.25}%`, `${h}%`, `${h * 0.35}%`] }}
              transition={{ repeat: Infinity, duration: 1.2 + i * 0.05, delay: i * 0.1, ease: 'easeInOut' }}
              style={{ minHeight: '4px' }}
            />
          ))}
        </div>

        {/* Concierge quote bubble */}
        <div className="bg-[#F7F8FA] border border-[#D9D9D6] rounded-xl p-3 text-[#1A1A1A] text-[10px] leading-relaxed shadow-xs text-center mx-1">
          <p className="italic">
            <span className="font-bold text-[#006FCF] not-italic">Marcus: </span>
            &ldquo;Hello Sarah, your ORD disruption is loaded on my screen. I can execute an immediate ACE™ rebooking or arrange airport staging.&rdquo;
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-around pb-2 px-5">
        <button
          onClick={() => setIsMuted(!isMuted)}
          className={`w-11 h-11 rounded-full border flex items-center justify-center transition active:scale-95 cursor-pointer ${
            isMuted
              ? 'bg-[#FFECEC] border-[#C40000]/30 text-[#C40000]'
              : 'bg-[#F7F8FA] border-[#D9D9D6] text-[#53565A] hover:bg-[#E8F0FA] hover:text-[#006FCF]'
          }`}
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          <Mic className="w-4 h-4" />
        </button>
        <button
          onClick={onEndCall}
          className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center text-white shadow-lg transition active:scale-95 cursor-pointer border border-red-500"
          title="End Call"
        >
          <PhoneOff className="w-5 h-5" />
        </button>
        <button
          onClick={() => setSpeakerOn(!speakerOn)}
          className={`w-11 h-11 rounded-full border flex items-center justify-center transition active:scale-95 cursor-pointer ${
            speakerOn
              ? 'bg-[#E8F0FA] border-[#006FCF]/30 text-[#006FCF]'
              : 'bg-[#F7F8FA] border-[#D9D9D6] text-[#53565A] hover:bg-[#E8F0FA] hover:text-[#006FCF]'
          }`}
          title={speakerOn ? 'Speaker On' : 'Speaker Off'}
        >
          <Volume2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
