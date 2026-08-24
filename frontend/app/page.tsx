'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { WifiOff, RefreshCw, Activity, BarChart3, Shield, Headset, Sparkles, CheckCircle2, Wifi } from 'lucide-react';

import { MobileFrame } from '@/components/mobile/MobileFrame';
import { LockScreenView } from '@/components/mobile/LockScreenView';
import { IdleScreen } from '@/components/mobile/IdleScreen';
import { DisruptionCard } from '@/components/mobile/DisruptionCard';
import { BoardingPassView } from '@/components/mobile/BoardingPassView';
import { CoPayModal } from '@/components/mobile/CoPayModal';
import { ConciergeEscalation } from '@/components/mobile/ConciergeEscalation';
import { HotelConfirmationCard } from '@/components/mobile/HotelConfirmationCard';
import { HotelProposalCard } from '@/components/mobile/HotelProposalCard';
import { VoiceConciergeView } from '@/components/mobile/VoiceConciergeView';

import { MockEventInjector } from '@/components/command/MockEventInjector';
import { LiveExecutionStream } from '@/components/command/LiveExecutionStream';
import { DecisionRationaleMatrix } from '@/components/command/DecisionRationaleMatrix';
import { AmexAceLedger } from '@/components/command/AmexAceLedger';
import { ConciergeCoPilot } from '@/components/command/ConciergeCoPilot';

import {
  MobileScreenState, RightPanelTab, AgentLog, ScoredCandidate, BookingDetails,
  DisruptionAlertData, ApprovalData, ConciergeData, AceLedgerData,
  ConciergeCoPilotData, InAppNotification, HotelData, HotelOfferData, OriginalFlightData,
} from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';
const WS_BASE  = process.env.NEXT_PUBLIC_WS_URL      || 'ws://localhost:8000/ws/agent-stream';

type ScenarioKey = 'standard_cancellation' | 'over_budget_copay' | 'flight_blackout_hotel' | 'double_api_failure' | 'concierge_reroute_ewr';

export default function Home() {
  // ── Mobile State ────────────────────────────────────────────────
  const [mobileState, setMobileState] = useState<MobileScreenState>('LOCK_SCREEN');
  const [prevMobileState, setPrevMobileState] = useState<MobileScreenState>('IDLE');
  const [rebookingState, setRebookingState] = useState<'EVALUATING' | 'CONFIRMED'>('EVALUATING');
  const [isNotificationActive, setIsNotificationActive] = useState(false);
  const [activeScenario, setActiveScenario] = useState<string>('');

  // ── Data State ───────────────────────────────────────────────────
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [candidates, setCandidates] = useState<ScoredCandidate[]>([]);
  const [winner, setWinner] = useState<ScoredCandidate | null>(null);
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [originalFlight, setOriginalFlight] = useState<OriginalFlightData | null>(null);
  const [disruptionData, setDisruptionData] = useState<DisruptionAlertData | undefined>();
  const [approvalData, setApprovalData] = useState<ApprovalData | undefined>();
  const [conciergeData, setConciergeData] = useState<ConciergeData | undefined>();
  const [hotelData, setHotelData] = useState<HotelData | undefined>();
  const [hotelOfferData, setHotelOfferData] = useState<HotelOfferData | undefined>();
  const [aceLedger, setAceLedger] = useState<AceLedgerData | undefined>();
  const [conciergeCoPilotData, setConciergeCoPilotData] = useState<ConciergeCoPilotData | undefined>();

  // ── UI State ─────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<RightPanelTab>('stream');
  const [isInjecting, setIsInjecting] = useState(false);
  const [isSubmittingApproval, setIsSubmittingApproval] = useState(false);
  const [isSubmittingHotel, setIsSubmittingHotel] = useState(false);
  const [isExecutingReroute, setIsExecutingReroute] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [currentEventId, setCurrentEventId] = useState<string | null>(null);
  const [conciergeUpdateNotification, setConciergeUpdateNotification] = useState<InAppNotification | null>(null);

  const mobileStateRef = useRef<MobileScreenState>('LOCK_SCREEN');
  const isNotificationActiveRef = useRef(false);
  const pendingMobileScreenRef = useRef<MobileScreenState | null>(null);
  const conciergeNavTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => { mobileStateRef.current = mobileState; }, [mobileState]);
  useEffect(() => { isNotificationActiveRef.current = isNotificationActive; }, [isNotificationActive]);

  const safeSwitchMobileScreen = useCallback((screen: MobileScreenState) => {
    if (mobileStateRef.current === 'LOCK_SCREEN') {
      pendingMobileScreenRef.current = screen;
    } else {
      setMobileState(screen);
    }
  }, []);

  const handleNotificationClick = useCallback(() => {
    if (conciergeNavTimerRef.current) clearTimeout(conciergeNavTimerRef.current);
    setConciergeUpdateNotification(null);
    setMobileState('PASS');
  }, []);

  // ── WebSocket ────────────────────────────────────────────────────
  useEffect(() => {
    let isCleanedUp = false;
    let ws: WebSocket | null = null;
    let reconnectTimeout: ReturnType<typeof setTimeout> | null = null;

    const connectWS = () => {
      if (isCleanedUp) return;
      try {
        ws = new WebSocket(WS_BASE);
        wsRef.current = ws;
        ws.onopen = () => { if (!isCleanedUp) setWsConnected(true); };
        ws.onmessage = (event) => {
          if (isCleanedUp) return;
          try { handleWsMessage(JSON.parse(event.data)); } catch {}
        };
        ws.onclose = () => {
          if (isCleanedUp) return;
          setWsConnected(false);
          reconnectTimeout = setTimeout(connectWS, 3000);
        };
        ws.onerror = () => { if (isCleanedUp) return; ws?.close(); };
      } catch { if (!isCleanedUp) reconnectTimeout = setTimeout(connectWS, 3000); }
    };
    connectWS();
    return () => {
      isCleanedUp = true;
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
      if (ws) { ws.onopen = null; ws.onclose = null; ws.onerror = null; ws.onmessage = null; ws.close(); }
      wsRef.current = null;
      if (conciergeNavTimerRef.current) clearTimeout(conciergeNavTimerRef.current);
    };
  }, []);

  const handleWsMessage = (msg: any) => {
    if (msg.type === 'log') {
      setLogs((prev) => {
        const isDuplicate = prev.some(l => l.agent === msg.agent && l.action === msg.action && l.message === msg.message && (msg.timestamp ? l.timestamp === msg.timestamp : true));
        if (isDuplicate) return prev;
        return [...prev, { id: msg.log_id || `${msg.event_id || 'evt'}_${msg.action}_${Date.now()}_${Math.random()}`, agent: msg.agent, action: msg.action, message: msg.message, timestamp: msg.timestamp || new Date().toLocaleTimeString() }];
      });
    } else if (msg.type === 'plan_modified') {
      if (msg.booking) setBooking(msg.booking);
      const notif: InAppNotification = {
        id: `plan_mod_${Date.now()}`,
        title: 'Itinerary Updated by Concierge ✅',
        message: `Concierge Marcus rebooked you on ${msg.booking?.carrier ?? 'Airline'} ${msg.booking?.flight_number ?? ''} (${msg.booking?.origin ?? 'ORD'} → ${msg.booking?.destination ?? 'NYC'}). New pass issued.`,
        badge: 'CONCIERGE UPDATE',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setConciergeUpdateNotification(notif);
      if (conciergeNavTimerRef.current) clearTimeout(conciergeNavTimerRef.current);
      conciergeNavTimerRef.current = setTimeout(() => { setConciergeUpdateNotification(null); setMobileState('PASS'); }, 15000);
    } else if (msg.type === 'mobile_update') {
      if (msg.screen === 'ALERT') {
        setRebookingState('EVALUATING'); setDisruptionData(msg.data);
        if (msg.data?.flight) {
          const parts = (msg.data?.route || 'ORD -> LGA').split(/\s*[->\u2192]+\s*/);
          setOriginalFlight({ flight_number: msg.data.flight, carrier: 'American Airlines', origin: parts[0]?.trim() || 'ORD', destination: parts[1]?.trim() || 'LGA', departure_time: '07:45 AM', arrival_time: '11:05 AM', cabin_class: 'Business', cost: 620.00, status: 'CANCELLED' });
        }
        safeSwitchMobileScreen('ALERT');
      } else if (msg.screen === 'APPROVAL') { setApprovalData(msg.data); safeSwitchMobileScreen('APPROVAL');
      } else if (msg.screen === 'HOTEL_OFFER') { if (msg.data) setHotelOfferData(msg.data); safeSwitchMobileScreen('HOTEL_OFFER');
      } else if (msg.screen === 'HOTEL') { if (msg.data) setHotelData(msg.data); safeSwitchMobileScreen('HOTEL');
      } else if (msg.screen === 'CONCIERGE') { setConciergeData(msg.data); safeSwitchMobileScreen('CONCIERGE');
      } else if (msg.screen === 'REBOOKED') { setRebookingState('CONFIRMED'); if (msg.data?.flight_number) setBooking(msg.data); safeSwitchMobileScreen('ALERT');
      } else if (msg.screen === 'PASS') { if (msg.data?.flight_number) setBooking(msg.data); setMobileState('PASS'); pendingMobileScreenRef.current = 'PASS'; }
    } else if (msg.type === 'scoring_result') { setCandidates(msg.candidates || []); setWinner(msg.winner || null); setActiveTab('decision');
    } else if (msg.type === 'booking_confirmed') { setBooking(msg.booking);
    } else if (msg.type === 'ace_ledger_update') { setAceLedger(msg.ledger); setActiveTab('ace');
    } else if (msg.type === 'concierge_update') { setConciergeCoPilotData(msg.data); setActiveTab('concierge');
    } else if (msg.type === 'pipeline_status') {
      if (['completed', 'escalated', 'waiting_concierge', 'waiting_approval', 'waiting_hotel_booking'].includes(msg.status)) setIsInjecting(false);
    }
  };

  const handleInjectEvent = async (scenario: ScenarioKey) => {
    setIsInjecting(true); setActiveScenario(scenario);
    setLogs([]); setCandidates([]); setWinner(null); setBooking(null); setOriginalFlight(null);
    setDisruptionData(undefined); setApprovalData(undefined); setConciergeData(undefined);
    setHotelData(undefined); setHotelOfferData(undefined); setAceLedger(undefined);
    setConciergeCoPilotData(undefined); setConciergeUpdateNotification(null);
    if (conciergeNavTimerRef.current) clearTimeout(conciergeNavTimerRef.current);
    setRebookingState('EVALUATING'); setIsSubmittingApproval(false); setIsSubmittingHotel(false);
    setIsExecutingReroute(false); setActiveTab('stream'); pendingMobileScreenRef.current = null;
    setMobileState('LOCK_SCREEN'); mobileStateRef.current = 'LOCK_SCREEN';
    setTimeout(() => { setIsNotificationActive(true); isNotificationActiveRef.current = true; }, 400);
    try {
      const res = await fetch(`${API_BASE}/api/events/inject`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ scenario }) });
      const data = await res.json(); setCurrentEventId(data.event_id);
    } catch (e) { console.error('Inject failed:', e); setIsInjecting(false); }
  };

  const handleOpenApp = useCallback(() => {
    setIsNotificationActive(false); isNotificationActiveRef.current = false;
    const target = pendingMobileScreenRef.current ?? 'IDLE';
    setMobileState(target); mobileStateRef.current = target; pendingMobileScreenRef.current = null;
  }, []);

  const handleTalkToConcierge = useCallback(() => {
    setPrevMobileState(mobileStateRef.current); setMobileState('VOICE_CONCIERGE'); mobileStateRef.current = 'VOICE_CONCIERGE';
  }, []);

  const handleEndVoiceCall = useCallback(() => {
    const target = prevMobileState === 'VOICE_CONCIERGE' ? 'ALERT' : prevMobileState;
    setMobileState(target); mobileStateRef.current = target;
  }, [prevMobileState]);

  const handleApproveBudget = async (action: 'approve' | 'decline') => {
    const eventId = approvalData?.event_id || currentEventId; if (!eventId) return;
    setIsSubmittingApproval(true);
    try { await fetch(`${API_BASE}/api/approve-budget`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event_id: eventId, action }) }); }
    catch (e) { console.error('Approval failed:', e); setIsSubmittingApproval(false); }
  };

  const handleBookHotel = async (action: 'book' | 'decline' = 'book') => {
    const eventId = hotelOfferData?.event_id || currentEventId; if (!eventId) return;
    setIsSubmittingHotel(true);
    try { await fetch(`${API_BASE}/api/book-hotel`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event_id: eventId, action }) }); }
    catch (e) { console.error('Hotel booking failed:', e); setIsSubmittingHotel(false); }
  };

  const handleConciergeReroute = async (selectedRoute: string) => {
    if (!currentEventId) return; setIsExecutingReroute(true);
    try { await fetch(`${API_BASE}/api/concierge-reroute`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event_id: currentEventId, selected_route: selectedRoute }) }); await new Promise(r => setTimeout(r, 2500)); }
    catch (e) { console.error('Reroute failed:', e); } finally { setIsExecutingReroute(false); }
  };

  const handleResetDemo = () => {
    setMobileState('LOCK_SCREEN'); mobileStateRef.current = 'LOCK_SCREEN'; pendingMobileScreenRef.current = null;
    setIsNotificationActive(false); isNotificationActiveRef.current = false; setRebookingState('EVALUATING'); setActiveScenario('');
    setLogs([]); setCandidates([]); setWinner(null); setBooking(null); setOriginalFlight(null);
    setDisruptionData(undefined); setApprovalData(undefined); setConciergeData(undefined);
    setHotelData(undefined); setHotelOfferData(undefined); setAceLedger(undefined);
    setConciergeCoPilotData(undefined); setConciergeUpdateNotification(null);
    if (conciergeNavTimerRef.current) clearTimeout(conciergeNavTimerRef.current);
    setIsInjecting(false); setIsSubmittingApproval(false); setIsSubmittingHotel(false);
    setIsExecutingReroute(false); setActiveTab('stream'); setCurrentEventId(null);
  };

  const tabs: { key: RightPanelTab; label: string; icon: React.ReactNode }[] = [
    { key: 'stream',    label: 'Agent Stream',      icon: <Activity size={12} /> },
    { key: 'decision',  label: 'Decision Matrix',   icon: <BarChart3 size={12} /> },
    { key: 'ace',       label: 'ACE™ Ledger',        icon: <Shield size={12} /> },
    { key: 'concierge', label: 'Concierge Co-Pilot', icon: <Headset size={12} /> },
  ];

  return (
    <main className="h-screen overflow-hidden bg-[#F7F8FA] text-[#1A1A1A] flex flex-col" style={{ fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}>

      {/* ── AmEx Top Navigation Bar ──────────────────────────────────── */}
      <header className="shrink-0 bg-[#006FCF] z-50 shadow-md">
        {/* Main nav row */}
        <div className="px-6 py-0 flex items-center justify-between" style={{ minHeight: '56px' }}>
          {/* Logo + Product Name */}
          <div className="flex items-center gap-4">
            {/* AmEx Blue Box logo icon */}
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.jpg.avif"
                alt="American Express"
                className="w-9 h-9 rounded object-contain bg-white shadow-sm shrink-0"
              />
              <div className="border-l border-white/30 pl-3">
                <div className="text-white font-bold text-sm leading-tight tracking-wide">
                  American Express
                </div>
                <div className="text-blue-100 text-[11px] font-normal leading-tight">
                  Horizon AI™ Concierge Platform
                </div>
              </div>
            </div>
          </div>

          {/* Right side: status + reset */}
          <div className="flex items-center gap-3">
            {wsConnected ? (
              <div className="flex items-center gap-1.5 bg-white/20 border border-white/30 rounded px-3 py-1 text-white text-[11px] font-semibold">
                <span className="w-2 h-2 rounded-full bg-green-300 animate-pulse" />
                Network Connected
              </div>
            ) : (
              <div className="flex items-center gap-1.5 bg-red-600/80 border border-red-400/40 rounded px-3 py-1 text-white text-[11px] font-semibold animate-pulse">
                <WifiOff size={11} />
                Gateway Offline
              </div>
            )}
            <button
              onClick={handleResetDemo}
              className="flex items-center gap-1.5 bg-white text-[#006FCF] font-bold text-xs px-4 py-1.5 rounded hover:bg-blue-50 transition active:scale-95 cursor-pointer shadow-sm border border-white"
            >
              <RefreshCw size={12} />
              Reset Demo
            </button>
          </div>
        </div>

        {/* Sub-nav: breadcrumb / system tag */}
        <div className="bg-[#00175A] px-6 py-1 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[10px] text-blue-200">
            <span>Autonomous Travel Disruption Protocol</span>
            <span className="text-blue-400">›</span>
            <span className="text-white font-semibold">ACE™ Agentic Commerce Engine</span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-blue-300">
            <Sparkles size={10} className="text-yellow-300" />
            <span>AmEx Enterprise AI • Hackathon Demo</span>
          </div>
        </div>
      </header>

      {/* ── Main Body ─────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-hidden px-5 py-4 grid grid-cols-12 gap-5 items-stretch max-w-[1640px] w-full mx-auto">

        {/* ── LEFT: Mobile Viewport ─────────────────────────── col 1-5 */}
        <div className="col-span-5 flex flex-col items-center justify-center gap-2">
          {/* Label row */}
          <div className="w-full max-w-[325px] flex items-center justify-between px-1">
            <span className="text-[11px] font-bold text-[#006FCF] uppercase tracking-wide flex items-center gap-1.5">
              AmEx Mobile App
            </span>
            <span className="text-[9px] px-2 py-0.5 rounded border border-[#006FCF]/30 bg-white text-[#006FCF] font-bold font-mono uppercase tracking-wider">
              {mobileState}{mobileState === 'ALERT' && rebookingState === 'CONFIRMED' ? ' · CONFIRMED' : ''}
            </span>
          </div>

          <MobileFrame
            overlay={
              conciergeUpdateNotification ? (
                <div
                  onClick={handleNotificationClick}
                  className="cursor-pointer transition-all duration-300 hover:scale-[1.01] active:scale-[0.99]"
                  style={{ animation: 'slideDown 0.4s cubic-bezier(0.16, 1, 0.3, 1)' }}
                >
                  <div className="bg-[#00175A] border border-[#006FCF]/50 rounded-2xl p-3 shadow-2xl flex items-start gap-2.5">
                    <img
                      src="/logo.jpg.avif"
                      alt="American Express"
                      className="w-8 h-8 rounded-lg object-contain bg-white shadow shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <span className="text-[10px] font-bold text-blue-200 uppercase tracking-wide flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                          AmEx Concierge
                        </span>
                        <span className="text-[9px] text-blue-300 font-mono">{conciergeUpdateNotification.timestamp}</span>
                      </div>
                      <p className="text-xs font-bold text-green-300 leading-tight">{conciergeUpdateNotification.title}</p>
                      <p className="text-[10px] text-blue-100 leading-snug mt-0.5">{conciergeUpdateNotification.message}</p>
                      <div className="flex items-center justify-between mt-1.5 pt-1.5 border-t border-white/10">
                        <span className="text-[9px] font-bold text-blue-300 flex items-center gap-1">
                          <CheckCircle2 size={9} className="text-green-400" />Tap to open Boarding Pass
                        </span>
                        <span className="text-[8px] text-blue-400 font-mono">15s Auto-Nav</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null
            }
          >
            {mobileState === 'LOCK_SCREEN' && <LockScreenView isNotificationActive={isNotificationActive} onOpenApp={handleOpenApp} />}
            {mobileState === 'IDLE' && <IdleScreen />}
            {mobileState === 'ALERT' && <DisruptionCard rebookingState={rebookingState} alertData={disruptionData} bookingData={booking ?? undefined} onViewBoardingPass={() => setMobileState('PASS')} onTalkToConcierge={handleTalkToConcierge} />}
            {mobileState === 'APPROVAL' && <CoPayModal data={approvalData} onApprove={() => handleApproveBudget('approve')} onDecline={() => handleApproveBudget('decline')} isSubmitting={isSubmittingApproval} />}
            {mobileState === 'HOTEL_OFFER' && <HotelProposalCard data={hotelOfferData} onBookHotel={() => handleBookHotel('book')} onTalkToConcierge={handleTalkToConcierge} isSubmitting={isSubmittingHotel} />}
            {mobileState === 'HOTEL' && <HotelConfirmationCard data={hotelData} onTalkToConcierge={handleTalkToConcierge} />}
            {mobileState === 'VOICE_CONCIERGE' && <VoiceConciergeView onEndCall={handleEndVoiceCall} />}
            {mobileState === 'PASS' && <BoardingPassView data={booking ?? undefined} originalFlight={originalFlight ?? undefined} onBack={() => { setMobileState('ALERT'); setRebookingState('CONFIRMED'); }} />}
            {mobileState === 'CONCIERGE' && <ConciergeEscalation data={conciergeData} onTalkToConcierge={handleTalkToConcierge} />}
          </MobileFrame>
        </div>

        {/* ── RIGHT: Command Center ─────────────────────────── col 6-12 */}
        <div className="col-span-7 flex flex-col gap-3 overflow-hidden">

          {/* Event injector */}
          <MockEventInjector onInject={handleInjectEvent} isInjecting={isInjecting} />

          {/* Tab bar */}
          <div className="shrink-0 flex gap-1 bg-white p-1 rounded-lg border border-[#D9D9D6] shadow-sm">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 py-2 px-2 rounded text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer uppercase tracking-wide ${
                  activeTab === tab.key
                    ? 'bg-[#006FCF] text-white shadow-sm'
                    : 'text-[#53565A] hover:bg-[#E8F0FA] hover:text-[#006FCF]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.key === 'decision' && candidates.length > 0 && activeTab !== 'decision' && (
                  <span className="w-2 h-2 rounded-full bg-[#006FCF] animate-pulse" />
                )}
                {tab.key === 'ace' && aceLedger && activeTab !== 'ace' && (
                  <span className="w-2 h-2 rounded-full bg-green-600 animate-pulse" />
                )}
                {tab.key === 'concierge' && conciergeCoPilotData && activeTab !== 'concierge' && (
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                )}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-hidden bg-white rounded-lg border border-[#D9D9D6] shadow-sm p-4">
            {activeTab === 'stream'    && <LiveExecutionStream logs={logs} onClearLogs={() => setLogs([])} />}
            {activeTab === 'decision'  && <DecisionRationaleMatrix candidates={candidates} winnerFlightNumber={winner?.flight_number} />}
            {activeTab === 'ace'       && <AmexAceLedger ledger={aceLedger} />}
            {activeTab === 'concierge' && <ConciergeCoPilot data={conciergeCoPilotData} activeScenario={activeScenario} onExecuteReroute={handleConciergeReroute} isExecuting={isExecutingReroute} />}
          </div>
        </div>
      </div>
    </main>
  );
}
