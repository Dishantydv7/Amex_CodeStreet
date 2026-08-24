export type MobileScreenState =
  | 'LOCK_SCREEN'
  | 'IDLE'
  | 'ALERT'
  | 'APPROVAL'
  | 'HOTEL_OFFER'
  | 'REBOOKED'
  | 'PASS'
  | 'CONCIERGE'
  | 'HOTEL'
  | 'VOICE_CONCIERGE';

export type RightPanelTab = 'stream' | 'decision' | 'ace' | 'concierge';

export interface AgentLog {
  id: string;
  agent: 'SEARCH' | 'POLICY' | 'SCORING' | 'ACE' | 'SYSTEM';
  action: string;
  message: string;
  timestamp: string;
}

export interface ScoredCandidate {
  flight_number: string;
  carrier: string;
  origin: string;
  destination: string;
  departure_time: string;
  arrival_time: string;
  cabin_class: string;
  cost: number;
  gate: string;
  seat: string;
  delta_t_arr_hours: number;
  class_match_score: number;
  budget_score: number;
  total_score: number;
  formula_explanation: string;
}

export interface BookingDetails {
  pnr: string;
  vcn: string;
  cost: number;
  out_of_pocket: number;
  flight_number: string;
  carrier: string;
  origin: string;
  destination: string;
  departure_time: string;
  arrival_time: string;
  gate: string;
  seat: string;
  cabin_class: string;
  ace_intent_token?: string;
  ace_agent_id?: string;
  updated_by_concierge?: boolean;
}

export interface OriginalFlightData {
  flight_number: string;
  carrier: string;
  origin: string;
  destination: string;
  departure_time: string;
  arrival_time: string;
  cabin_class: string;
  cost: number;
  status: 'CANCELLED' | 'DISRUPTED';
}

export interface DisruptionAlertData {
  flight: string;
  route: string;
  status: string;
  reason: string;
  badge: string;
}

export interface ApprovalData {
  event_id: string;
  flight_number: string;
  carrier: string;
  cabin_class: string;
  departure_time: string;
  cost: number;
  coverage_cap: number;
  difference: number;
}

export interface HotelData {
  hotel_name?: string;
  location?: string;
  room_type?: string;
  check_in?: string;
  confirmation_number?: string;
  rate?: number;
  out_of_pocket?: number;
  qr_pass?: string;
  notes?: string;
}

export interface HotelOfferData {
  event_id?: string;
  hotel_name?: string;
  location?: string;
  room_type?: string;
  check_in?: string;
  rate?: number;
  out_of_pocket?: number;
  coverage_cap?: number;
  disruption_reason?: string;
  notes?: string;
}

export interface ConciergeData {
  cardholder: string;
  tier: string;
  status: string;
  estimated_wait: string;
  concierge_name?: string;
  context?: string;
}

export interface AceLedgerData {
  agent_id: string;
  cardholder_mandate: string;
  intent_token: string;
  intent_details: string;
  vcn: string;
  authorized_amount: number;
  protection_status: string;
  booking_type?: 'FLIGHT' | 'HOTEL' | 'RAIL' | string;
  booking_title?: string;
  booking_category?: string;
  merchant?: string;
  pnr_or_confirmation?: string;
}

export interface InAppNotification {
  id: string;
  title: string;
  message: string;
  badge?: string;
  timestamp: string;
}

export interface ConciergeAlternative {
  flight_number?: string;
  carrier?: string;
  origin?: string;
  destination?: string;
  departure_time: string;
  arrival_time?: string;
  cabin_class?: string;
  cost: number;
  gate?: string;
  seat?: string;
  type?: string;
  service?: string;
}

export interface ConciergeCoPilotData {
  cardholder_name: string;
  cardholder_tier: string;
  context_summary: string;
  customer_request: string;
  staged_booking: BookingDetails;
  alternatives: ConciergeAlternative[];
}
