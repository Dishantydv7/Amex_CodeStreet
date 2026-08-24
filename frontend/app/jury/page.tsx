'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, CheckCircle2, Signal, Wifi, Battery } from 'lucide-react';

import { LockScreenView }        from '@/components/mobile/LockScreenView';
import { IdleScreen }            from '@/components/mobile/IdleScreen';
import { DisruptionCard }        from '@/components/mobile/DisruptionCard';
import { BoardingPassView }      from '@/components/mobile/BoardingPassView';
import { CoPayModal }            from '@/components/mobile/CoPayModal';
import { ConciergeEscalation }   from '@/components/mobile/ConciergeEscalation';
import { HotelConfirmationCard } from '@/components/mobile/HotelConfirmationCard';
import { HotelProposalCard }     from '@/components/mobile/HotelProposalCard';
import { VoiceConciergeView }    from '@/components/mobile/VoiceConciergeView';

import {
  MobileScreenState,
  BookingDetails,
  DisruptionAlertData,
  ApprovalData,
  ConciergeData,
  HotelData,
  HotelOfferData,
  OriginalFlightData,
  InAppNotification,
} from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';
const WS_BASE  = process.env.NEXT_PUBLIC_WS_URL      || 'ws://localhost:8000/ws/agent-stream';

export default function JuryView() {
  // ── Mobile State ────────────────────────────────────────────────
  const [mobileState, setMobileState]         = useState<MobileScreenState>('LOCK_SCREEN');
  const [prevMobileState, setPrevMobileState] = useState<MobileScreenState>('IDLE');
  const [rebookingState, setRebookingState]   = useState<'EVALUATING' | 'CONFIRMED'>('EVALUATING');
  const [isNotificationActive, setIsNotificationActive] = useState(false);

  // ── Data State ───────────────────────────────────────────────────
  const [booking, setBooking]               = useState<BookingDetails | null>(null);
  const [originalFlight, setOriginalFlight] = useState<OriginalFlightData | null>(null);
  const [disruptionData, setDisruptionData] = useState<DisruptionAlertData | undefined>();
  const [approvalData, setApprovalData]     = useState<ApprovalData | undefined>();
  const [conciergeData, setConciergeData]   = useState<ConciergeData | undefined>();
  const [hotelData, setHotelData]           = useState<HotelData | undefined>();
  const [hotelOfferData, setHotelOfferData] = useState<HotelOfferData | undefined>();
  const [isSubmittingApproval, setIsSubmittingApproval] = useState(false);
  const [isSubmittingHotel, setIsSubmittingHotel]       = useState(false);
  const [currentEventId, setCurrentEventId]             = useState<string | null>(null);
  const [wsConnected, setWsConnected]                   = useState(false);
  const [conciergeUpdateNotification, setConciergeUpdateNotification] = useState<InAppNotification | null>(null);
  const [time, setTime] = useState('');

  // ── Refs ────────────────────────────────────────────────────────
  const mobileStateRef             = useRef<MobileScreenState>('LOCK_SCREEN');
  const isNotificationActiveRef    = useRef(false);
  const pendingMobileScreenRef     = useRef<MobileScreenState | null>(null);
  const conciergeNavTimerRef       = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { mobileStateRef.current = mobileState; }, [mobileState]);
  useEffect(() => { isNotificationActiveRef.current = isNotificationActive; }, [isNotificationActive]);

  // Live clock
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTime(`${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`);
    };
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  const safeSwitchMobileScreen = useCallback((screen: MobileScreenState) => {
    if (mobileStateRef.current === 'LOCK_SCREEN') {
      pendingMobileScreenRef.current = screen;
    } else {
      setMobileState(screen);
      mobileStateRef.current = screen;
    }
  }, []);

  const handleNotificationClick = useCallback(() => {
    if (conciergeNavTimerRef.current) clearTimeout(conciergeNavTimerRef.current);
    setConciergeUpdateNotification(null);
    setMobileState('PASS');
    mobileStateRef.current = 'PASS';
  }, []);

  // ── WebSocket ─────────────────────────────────────────────────────
  useEffect(() => {
    let isCleanedUp = false;
    let ws: WebSocket | null = null;
    let reconnectTimeout: ReturnType<typeof setTimeout> | null = null;

    const connectWS = () => {
      if (isCleanedUp) return;
      try {
        ws = new WebSocket(WS_BASE);
        ws.onopen  = () => { if (!isCleanedUp) setWsConnected(true); };
        ws.onmessage = (event) => {
          if (isCleanedUp) return;
          try { handleWsMessage(JSON.parse(event.data)); } catch {}
        };
        ws.onclose = () => {
          if (isCleanedUp) return;
          setWsConnected(false);
          reconnectTimeout = setTimeout(connectWS, 3000);
        };
        ws.onerror = () => { if (!isCleanedUp) ws?.close(); };
      } catch {
        if (!isCleanedUp) reconnectTimeout = setTimeout(connectWS, 3000);
      }
    };

    connectWS();
    return () => {
      isCleanedUp = true;
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
      if (ws) { ws.onopen = null; ws.onclose = null; ws.onerror = null; ws.onmessage = null; ws.close(); }
      if (conciergeNavTimerRef.current) clearTimeout(conciergeNavTimerRef.current);
    };
  }, []);

  // ── WS Message Handler ────────────────────────────────────────────
  const handleWsMessage = (msg: any) => {
    if (msg.type === 'plan_modified') {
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
      conciergeNavTimerRef.current = setTimeout(() => {
        setConciergeUpdateNotification(null);
        setMobileState('PASS');
        mobileStateRef.current = 'PASS';
      }, 15000);

    } else if (msg.type === 'mobile_update') {
      if (msg.screen === 'ALERT') {
        setRebookingState('EVALUATING');
        setDisruptionData(msg.data);
        if (msg.data?.flight) {
          const parts = (msg.data?.route || 'ORD -> LGA').split(/\s*[->→]+\s*/);
          setOriginalFlight({
            flight_number: msg.data.flight, carrier: 'American Airlines',
            origin: parts[0]?.trim() || 'ORD', destination: parts[1]?.trim() || 'LGA',
            departure_time: '07:45 AM', arrival_time: '11:05 AM',
            cabin_class: 'Business', cost: 620.00, status: 'CANCELLED',
          });
        }
        safeSwitchMobileScreen('ALERT');

      } else if (msg.screen === 'APPROVAL') {
        setApprovalData(msg.data);
        safeSwitchMobileScreen('APPROVAL');

      } else if (msg.screen === 'HOTEL_OFFER') {
        if (msg.data) setHotelOfferData(msg.data);
        safeSwitchMobileScreen('HOTEL_OFFER');

      } else if (msg.screen === 'HOTEL') {
        if (msg.data) setHotelData(msg.data);
        safeSwitchMobileScreen('HOTEL');

      } else if (msg.screen === 'CONCIERGE') {
        setConciergeData(msg.data);
        safeSwitchMobileScreen('CONCIERGE');

      } else if (msg.screen === 'REBOOKED') {
        setRebookingState('CONFIRMED');
        if (msg.data?.flight_number) setBooking(msg.data);
        safeSwitchMobileScreen('ALERT');

      } else if (msg.screen === 'PASS') {
        if (msg.data?.flight_number) setBooking(msg.data);
        setMobileState('PASS');
        mobileStateRef.current = 'PASS';
        pendingMobileScreenRef.current = 'PASS';
      }

    } else if (msg.type === 'booking_confirmed') {
      setBooking(msg.booking);

    } else if (msg.type === 'pipeline_status') {
      if (msg.status === 'running') {
        // Reset for a new scenario
        setRebookingState('EVALUATING');
        setBooking(null);
        setOriginalFlight(null);
        setDisruptionData(undefined);
        setApprovalData(undefined);
        setConciergeData(undefined);
        setHotelData(undefined);
        setHotelOfferData(undefined);
        setIsSubmittingApproval(false);
        setIsSubmittingHotel(false);
        setConciergeUpdateNotification(null);
        pendingMobileScreenRef.current = null;
        setMobileState('LOCK_SCREEN');
        mobileStateRef.current = 'LOCK_SCREEN';
        setTimeout(() => {
          setIsNotificationActive(true);
          isNotificationActiveRef.current = true;
        }, 400);
      }
      if (msg.event_id) setCurrentEventId(msg.event_id);
    }
  };

  // ── Action Handlers ───────────────────────────────────────────────
  const handleOpenApp = useCallback(() => {
    setIsNotificationActive(false);
    isNotificationActiveRef.current = false;
    const target = pendingMobileScreenRef.current ?? 'IDLE';
    setMobileState(target);
    mobileStateRef.current = target;
    pendingMobileScreenRef.current = null;
  }, []);

  const handleTalkToConcierge = useCallback(() => {
    setPrevMobileState(mobileStateRef.current);
    setMobileState('VOICE_CONCIERGE');
    mobileStateRef.current = 'VOICE_CONCIERGE';
  }, []);

  const handleEndVoiceCall = useCallback(() => {
    const target = prevMobileState === 'VOICE_CONCIERGE' ? 'ALERT' : prevMobileState;
    setMobileState(target);
    mobileStateRef.current = target;
  }, [prevMobileState]);

  const handleApproveBudget = async (action: 'approve' | 'decline') => {
    const eventId = approvalData?.event_id || currentEventId;
    if (!eventId) return;
    setIsSubmittingApproval(true);
    try {
      await fetch(`${API_BASE}/api/approve-budget`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event_id: eventId, action }),
      });
    } catch (e) {
      console.error('Approval failed:', e);
      setIsSubmittingApproval(false);
    }
  };

  const handleBookHotel = async (action: 'book' | 'decline' = 'book') => {
    const eventId = hotelOfferData?.event_id || currentEventId;
    if (!eventId) return;
    setIsSubmittingHotel(true);
    try {
      await fetch(`${API_BASE}/api/book-hotel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event_id: eventId, action }),
      });
    } catch (e) {
      console.error('Hotel booking failed:', e);
      setIsSubmittingHotel(false);
    }
  };

  return (
    <div
      className="h-[100dvh] w-full flex flex-col bg-white overflow-hidden"
      style={{ fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}
    >
      {/* ── iOS-style Status Bar ─────────────────────────────────── */}
      <div className="shrink-0 h-10 px-5 flex items-center justify-between bg-[#1A1A1A] text-white z-50 relative">
        <span className="text-[12px] font-semibold tabular-nums tracking-tight">{time}</span>
        {/* Dynamic Island */}
        <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-full flex items-center justify-center gap-1.5 border border-[#333]">
          <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          <span className="text-[7.5px] text-[#006FCF] font-black font-mono tracking-widest">HORIZON</span>
        </div>
        <div className="flex items-center gap-1.5 text-white/80">
          <Signal size={12} />
          <Wifi size={12} />
          <Battery size={14} className="fill-white/80" />
        </div>
      </div>

      {/* ── Concierge In-App Notification Banner ─────────────────── */}
      <AnimatePresence>
        {conciergeUpdateNotification && (
          <motion.div
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0,   opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            onClick={handleNotificationClick}
            className="shrink-0 mx-3 mt-2 cursor-pointer z-40"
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
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main Screen Content — fills remaining height ──────────── */}
      <div className="flex-1 overflow-hidden relative bg-white">
        <div className="h-full flex flex-col px-4 py-2 overflow-hidden">

          {mobileState === 'LOCK_SCREEN' && (
            <LockScreenView
              isNotificationActive={isNotificationActive}
              onOpenApp={handleOpenApp}
            />
          )}

          {mobileState === 'IDLE' && <IdleScreen />}

          {mobileState === 'ALERT' && (
            <DisruptionCard
              rebookingState={rebookingState}
              alertData={disruptionData}
              bookingData={booking ?? undefined}
              onViewBoardingPass={() => setMobileState('PASS')}
              onTalkToConcierge={handleTalkToConcierge}
            />
          )}

          {mobileState === 'APPROVAL' && (
            <CoPayModal
              data={approvalData}
              onApprove={() => handleApproveBudget('approve')}
              onDecline={() => handleApproveBudget('decline')}
              isSubmitting={isSubmittingApproval}
            />
          )}

          {mobileState === 'HOTEL_OFFER' && (
            <HotelProposalCard
              data={hotelOfferData}
              onBookHotel={() => handleBookHotel('book')}
              onTalkToConcierge={handleTalkToConcierge}
              isSubmitting={isSubmittingHotel}
            />
          )}

          {mobileState === 'HOTEL' && (
            <HotelConfirmationCard
              data={hotelData}
              onTalkToConcierge={handleTalkToConcierge}
            />
          )}

          {mobileState === 'VOICE_CONCIERGE' && (
            <VoiceConciergeView onEndCall={handleEndVoiceCall} />
          )}

          {mobileState === 'PASS' && (
            <BoardingPassView
              data={booking ?? undefined}
              originalFlight={originalFlight ?? undefined}
              onBack={() => { setMobileState('ALERT'); setRebookingState('CONFIRMED'); }}
            />
          )}

          {mobileState === 'CONCIERGE' && (
            <ConciergeEscalation
              data={conciergeData}
              onTalkToConcierge={handleTalkToConcierge}
            />
          )}
        </div>
      </div>

      {/* ── Bottom Home Indicator ─────────────────────────────────── */}
      <div className="shrink-0 h-6 bg-[#1A1A1A] flex items-center justify-center">
        <div className="w-28 h-[3px] bg-[#444] rounded-full" />
      </div>

      {/* ── Connection Badge (subtle, top-right corner) ───────────── */}
      <div className="fixed top-12 right-3 z-50 pointer-events-none">
        <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] font-bold transition-all ${
          wsConnected
            ? 'bg-green-500/20 border border-green-500/30 text-green-700'
            : 'bg-red-500/20 border border-red-400/30 text-red-600 animate-pulse'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${wsConnected ? 'bg-green-500' : 'bg-red-500'}`} />
          {wsConnected ? 'LIVE' : 'OFFLINE'}
        </div>
      </div>
    </div>
  );
}
