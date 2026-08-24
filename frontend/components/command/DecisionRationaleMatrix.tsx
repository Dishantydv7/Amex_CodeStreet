'use client';

import React from 'react';
import { Calculator, Award, CheckCircle } from 'lucide-react';
import { ScoredCandidate } from '@/types';

interface DecisionRationaleMatrixProps {
  candidates: ScoredCandidate[];
  winnerFlightNumber?: string;
}

export const DecisionRationaleMatrix: React.FC<DecisionRationaleMatrixProps> = ({ candidates, winnerFlightNumber }) => {
  if (!candidates || candidates.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-[#53565A] h-full min-h-[250px] space-y-2 py-12">
        <Calculator size={24} className="text-[#D9D9D6]" />
        <p className="text-[12px] font-sans text-[#53565A]">No route candidates scored yet.</p>
        <p className="text-[10px] font-sans text-[#97999B]">Inject a disruption event to evaluate real-time multi-carrier inventory.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 h-full overflow-y-auto -m-4" style={{ scrollbarWidth: 'thin' }}>
      {/* Formula Header */}
      <div className="px-4 pt-4 pb-3 border-b border-[#D9D9D6] bg-[#F7F8FA] flex items-start gap-3">
        <div className="w-8 h-8 bg-[#006FCF] rounded flex items-center justify-center text-white shrink-0 mt-0.5">
          <Calculator size={15} />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#1A1A1A]">Pareto Utility Scoring — Optimal Route Selection</h3>
          <p className="text-[10px] text-[#53565A] font-mono mt-0.5">
            S(r) = 0.50·(1 − Δt/24) + 0.30·(CabinMatch) + 0.20·((MandateCap − Cost)/MandateCap)
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto px-4 pb-4">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-[#53565A] text-[10px] font-bold uppercase tracking-wider border-b-2 border-[#006FCF]">
              <th className="pb-2 pr-3 text-[#006FCF]">Route / Carrier</th>
              <th className="pb-2 pr-3">Schedule</th>
              <th className="pb-2 pr-3 text-center">Δt Delay</th>
              <th className="pb-2 pr-3 text-center">Cabin</th>
              <th className="pb-2 pr-3 text-right">Fare</th>
              <th className="pb-2 pr-3 text-right font-mono text-[#006FCF]">Score S(r)</th>
              <th className="pb-2 text-center">Decision</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F7F8FA]">
            {candidates.map((c) => {
              const isWinner = c.flight_number === winnerFlightNumber || c.flight_number === candidates[0]?.flight_number;
              return (
                <tr
                  key={c.flight_number}
                  className={`transition ${isWinner ? 'bg-[#E8F0FA]' : 'bg-white hover:bg-[#F7F8FA]'}`}
                >
                  <td className="py-2.5 pr-3">
                    <div className="flex items-center gap-1.5">
                      <span className={`font-bold text-[12px] ${isWinner ? 'text-[#006FCF]' : 'text-[#1A1A1A]'}`}>{c.flight_number}</span>
                      {isWinner && <Award size={13} className="text-[#B07D28]" />}
                    </div>
                    <div className="text-[10px] text-[#53565A]">{c.carrier} · {c.origin} → {c.destination}</div>
                  </td>
                  <td className="py-2.5 pr-3 text-[10px] text-[#53565A] font-mono">
                    <div>{c.departure_time?.includes('T') ? c.departure_time.split('T')[1]?.slice(0,5) : c.departure_time}</div>
                    <div className="text-[#97999B]">{c.arrival_time?.includes('T') ? c.arrival_time.split('T')[1]?.slice(0,5) : c.arrival_time}</div>
                  </td>
                  <td className="py-2.5 pr-3 text-center text-[10px] font-mono">
                    <span className="px-1.5 py-0.5 rounded bg-[#F7F8FA] border border-[#D9D9D6] text-[#53565A]">+{c.delta_t_arr_hours}h</span>
                  </td>
                  <td className="py-2.5 pr-3 text-center">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide ${
                      c.cabin_class.toLowerCase().includes('first')
                        ? 'bg-purple-100 text-purple-700'
                        : c.cabin_class.toLowerCase().includes('business')
                        ? 'bg-[#E8F0FA] text-[#006FCF]'
                        : 'bg-[#F7F8FA] text-[#53565A]'
                    }`}>
                      {c.cabin_class}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-right font-mono font-bold text-[#1A1A1A]">${c.cost.toFixed(2)}</td>
                  <td className={`py-2.5 pr-3 text-right font-mono text-sm font-black ${isWinner ? 'text-[#006FCF]' : 'text-[#53565A]'}`}>
                    {c.total_score.toFixed(3)}
                  </td>
                  <td className="py-2.5 text-center">
                    {isWinner ? (
                      <span className="px-2 py-0.5 rounded bg-[#007B5E] text-white text-[9px] font-bold uppercase tracking-wide inline-flex items-center gap-1">
                        <CheckCircle size={9} /> OPTIMAL
                      </span>
                    ) : (
                      <span className="text-[9px] text-[#97999B] uppercase font-mono">#{candidates.indexOf(c) + 1}</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
