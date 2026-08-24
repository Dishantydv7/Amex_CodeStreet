'use client';

import React, { useEffect, useRef } from 'react';
import { Terminal, Copy, Trash2, Check, Circle } from 'lucide-react';
import { AgentLog } from '@/types';

interface LiveExecutionStreamProps {
  logs: AgentLog[];
  onClearLogs: () => void;
}

export const LiveExecutionStream: React.FC<LiveExecutionStreamProps> = ({ logs, onClearLogs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = React.useState(false);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [logs]);

  const copyToClipboard = () => {
    const text = logs.map((l) => `[${l.timestamp}] [${l.agent}] ${l.message}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getAgentColor = (agent: string) => {
    switch (agent) {
      case 'SEARCH':  return { badge: 'bg-[#E8F0FA] text-[#006FCF] border border-[#006FCF]/30', dot: 'bg-[#006FCF]', text: 'text-[#1A1A1A]' };
      case 'POLICY':  return { badge: 'bg-[#FFF3E6] text-[#C25700] border border-[#C25700]/30', dot: 'bg-[#C25700]', text: 'text-[#1A1A1A]' };
      case 'SCORING': return { badge: 'bg-purple-50 text-purple-700 border border-purple-200', dot: 'bg-purple-600', text: 'text-[#1A1A1A]' };
      case 'ACE':     return { badge: 'bg-[#E6F4F0] text-[#007B5E] border border-[#007B5E]/30', dot: 'bg-[#007B5E]', text: 'text-[#1A1A1A]' };
      default:        return { badge: 'bg-[#F7F8FA] text-[#53565A] border border-[#D9D9D6]', dot: 'bg-[#97999B]', text: 'text-[#53565A]' };
    }
  };

  const getAgentLabel = (agent: string) => {
    switch (agent) {
      case 'SEARCH':  return 'GDS SEARCH';
      case 'POLICY':  return 'POLICY';
      case 'SCORING': return 'SCORING';
      case 'ACE':     return 'ACE™';
      default:        return 'SYSTEM';
    }
  };

  return (
    <div className="flex flex-col h-full min-h-[320px] -m-4">
      {/* Header */}
      <div className="px-4 py-2.5 border-b border-[#D9D9D6] bg-[#F7F8FA] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Terminal size={15} className="text-[#006FCF]" />
          <span className="text-sm font-bold text-[#1A1A1A]">Multi-Agent Execution Log</span>
          <span className="text-[9px] px-2 py-0.5 rounded bg-[#E6F4F0] text-[#007B5E] border border-[#007B5E]/30 font-bold uppercase tracking-wide flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#007B5E] animate-pulse" />
            LIVE
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={copyToClipboard} className="text-[11px] text-[#53565A] hover:text-[#006FCF] px-2.5 py-1 rounded border border-[#D9D9D6] bg-white flex items-center gap-1 transition cursor-pointer font-medium">
            {copied ? <Check size={11} className="text-[#007B5E]" /> : <Copy size={11} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button onClick={onClearLogs} className="text-[11px] text-[#53565A] hover:text-[#C40000] px-2.5 py-1 rounded border border-[#D9D9D6] bg-white flex items-center gap-1 transition cursor-pointer font-medium">
            <Trash2 size={11} />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Log Body */}
      <div className="flex-1 p-4 overflow-y-auto font-mono text-xs space-y-1.5 bg-white" style={{ scrollbarWidth: 'thin' }}>
        {logs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-[#97999B] space-y-1.5 py-12">
            <Terminal size={24} className="text-[#D9D9D6]" />
            <p className="text-[12px] font-sans text-[#53565A]">Awaiting disruption event injection…</p>
            <p className="text-[10px] font-sans">AmEx Horizon AI network standing by</p>
          </div>
        ) : (
          logs.map((log) => {
            const style = getAgentColor(log.agent);
            return (
              <div key={log.id} className="flex items-start gap-2 leading-relaxed hover:bg-[#F7F8FA] px-1 py-0.5 rounded transition">
                <span className="text-[#97999B] shrink-0 text-[10px] mt-0.5 tabular-nums">{log.timestamp}</span>
                <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold shrink-0 uppercase tracking-widest ${style.badge}`}>
                  {getAgentLabel(log.agent)}
                </span>
                <span className={`break-words text-[11px] ${style.text}`}>{log.message}</span>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};
