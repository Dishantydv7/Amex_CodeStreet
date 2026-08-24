'use client';

import React, { useState } from 'react';
import { Play, Code, ChevronDown, ChevronUp, Zap } from 'lucide-react';

type ScenarioKey = 'standard_cancellation' | 'over_budget_copay' | 'flight_blackout_hotel' | 'double_api_failure' | 'concierge_reroute_ewr';

interface MockEventInjectorProps {
  onInject: (scenario: ScenarioKey) => void;
  isInjecting?: boolean;
}

export const MockEventInjector: React.FC<MockEventInjectorProps> = ({ onInject, isInjecting = false }) => {
  const [selectedScenario, setSelectedScenario] = useState<ScenarioKey>('standard_cancellation');
  const [showPayload, setShowPayload] = useState(false);

  const payloads: Record<ScenarioKey, object> = {
    standard_cancellation: { event_type: 'GDS_FLIGHT_STATUS_UPDATE', flight: 'AA 1402', route: 'ORD → LGA', status: 'CANCELLED', reason: 'SEVERE_WEATHER_ORD', cardholder: 'Sarah Chen (Platinum)', budget_cap: 1000.00, ace_mandate: true },
    over_budget_copay: { event_type: 'GDS_FLIGHT_STATUS_UPDATE', flight: 'AA 1402', route: 'ORD → LGA', status: 'CANCELLED', peak_demand: true, min_price: 1245.00, cabin: 'First', cardholder: 'Sarah Chen (Platinum)', budget_cap: 1000.00 },
    flight_blackout_hotel: { event_type: 'GDS_FLIGHT_STATUS_UPDATE', flight: 'AA 1402', route: 'ORD → LGA', status: 'CANCELLED', severity: 'CATEGORY_4_HURRICANE', regional_inventory: 0, hotel_staging: true, cardholder: 'Sarah Chen (Platinum)' },
    double_api_failure: { event_type: 'GDS_FLIGHT_STATUS_UPDATE', flight: 'AA 1402', route: 'ORD → LGA', status: 'CANCELLED', primary_gds: 'Amadeus (503)', fallback_gds: 'Sabre', cardholder: 'Sarah Chen (Platinum)', budget_cap: 1000.00 },
    concierge_reroute_ewr: { event_type: 'GDS_FLIGHT_STATUS_UPDATE', flight: 'AA 1402', route: 'ORD → LGA', status: 'CANCELLED', ai_staged: 'DL 882 (LGA)', cardholder_request: 'Prefers EWR', concierge_override: 'UA 904 (EWR)', cardholder: 'Sarah Chen' },
  };

  return (
    <div className="bg-white border border-[#D9D9D6] rounded-lg p-4 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-[#006FCF] rounded flex items-center justify-center text-white shrink-0">
            <Zap size={15} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1A1A1A]">
              GDS Disruption Simulator
              <span className="ml-2 text-[9px] px-2 py-0.5 rounded bg-[#E8F0FA] text-[#006FCF] font-bold uppercase tracking-wide border border-[#006FCF]/20">HACKATHON DEMO</span>
            </h3>
            <p className="text-[11px] text-[#53565A]">Trigger live webhook payloads into the Horizon AI multi-agent pipeline</p>
          </div>
        </div>
        <button
          onClick={() => setShowPayload(!showPayload)}
          className="text-[11px] text-[#006FCF] hover:text-[#00175A] flex items-center gap-1 px-3 py-1.5 rounded border border-[#006FCF]/30 bg-[#E8F0FA] hover:bg-[#CCE0F5] transition font-semibold cursor-pointer"
        >
          <Code size={12} />
          Payload
          {showPayload ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-2">
        <div className="lg:col-span-3">
          <select
            value={selectedScenario}
            onChange={(e) => setSelectedScenario(e.target.value as ScenarioKey)}
            className="w-full bg-white border border-[#D9D9D6] rounded px-3 py-2 text-[12px] font-medium text-[#1A1A1A] focus:outline-none focus:border-[#006FCF] focus:ring-1 focus:ring-[#006FCF]/30 transition cursor-pointer"
          >
            <option value="standard_cancellation">Scenario 1 — Standard Cancellation: AA 1402 → DL 882 Autonomous Rebooking</option>
            <option value="over_budget_copay">Scenario 2 — Over-Budget Co-Pay: $1,245 First Class → Face ID Cardholder Approval</option>
            <option value="flight_blackout_hotel">Scenario 3 — Flight Blackout + Hotel Staging: Category 4 Hurricane → 1-Tap Booking</option>
            <option value="double_api_failure">Scenario 4 — Double API Failure: Amadeus 503 → Sabre GDS Fallback</option>
            <option value="concierge_reroute_ewr">Scenario 5 — Concierge EWR Reroute: AI + Marcus Human Concierge Override</option>
          </select>
        </div>
        <button
          onClick={() => onInject(selectedScenario)}
          disabled={isInjecting}
          className="py-2 px-4 rounded bg-[#006FCF] hover:bg-[#00266B] text-white font-bold text-[11px] uppercase tracking-wide flex items-center justify-center gap-2 transition active:scale-95 disabled:opacity-50 cursor-pointer shadow-sm"
        >
          <Play size={12} className="fill-white" />
          <span>{isInjecting ? 'Running…' : 'Inject Event'}</span>
        </button>
      </div>

      {showPayload && (
        <div className="bg-[#F7F8FA] border border-[#D9D9D6] rounded p-3 text-[10px] font-mono text-[#53565A] overflow-x-auto">
          <pre>{JSON.stringify(payloads[selectedScenario], null, 2)}</pre>
        </div>
      )}
    </div>
  );
};
