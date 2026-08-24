import asyncio
from datetime import datetime
from typing import Dict, Any, Optional, Callable, Awaitable
from sqlalchemy.orm import Session

from app.models import AuditLog, BookingDetails, AceLedgerEntry
from app.scoring import (
    score_candidates,
    SCENARIO_1_CANDIDATES,
    SCENARIO_2_CANDIDATES,
    SCENARIO_3_CANDIDATES,
    SCENARIO_4_EWR_CANDIDATES,
    CONCIERGE_ALTERNATIVES,
    CARDHOLDER,
    ORIGINAL_FLIGHT,
)

# In-memory session tracker for waiting approval
active_pipelines: Dict[str, Dict[str, Any]] = {}


async def log_and_broadcast(
    event_id: str,
    scenario: str,
    agent: str,
    action: str,
    message: str,
    broadcast_fn: Callable[[Dict[str, Any]], Awaitable[None]],
    db: Session,
    extra: Optional[Dict[str, Any]] = None,
):
    timestamp_str = datetime.now().strftime("%H:%M:%S")

    log_entry = AuditLog(
        event_id=event_id,
        scenario=scenario,
        agent=agent,
        action=action,
        details=message,
    )
    db.add(log_entry)
    db.commit()

    log_id = f"log_{event_id}_{action}_{int(datetime.now().timestamp() * 1000)}"

    payload = {
        "type": "log",
        "log_id": log_id,
        "event_id": event_id,
        "agent": agent,
        "action": action,
        "message": message,
        "timestamp": timestamp_str,
    }
    if extra:
        payload.update(extra)

    await broadcast_fn(payload)


async def run_disruption_pipeline(
    event_id: str,
    scenario: str,
    broadcast_fn: Callable[[Dict[str, Any]], Awaitable[None]],
    db: Session,
):
    active_pipelines[event_id] = {
        "event_id": event_id,
        "scenario": scenario,
        "status": "running",
        "winner": None,
        "scored": [],
        "booking": None,
    }

    await broadcast_fn(
        {
            "type": "pipeline_status",
            "event_id": event_id,
            "status": "running",
            "scenario": scenario,
        }
    )

    # ──────────────────────────────────────────────────────────────────
    # SCENARIO 1 — Standard Cancellation  (AA 1402 ORD→LGA → DL 882)
    # ──────────────────────────────────────────────────────────────────
    if scenario == "standard_cancellation":
        # SYSTEM — Webhook ingestion
        await log_and_broadcast(
            event_id, scenario, "SYSTEM", "INJECT",
            "[EVENT] GDS Webhook received: AA 1402 ORD→LGA status → CANCELLED (Severe Weather at ORD)",
            broadcast_fn, db,
        )
        await broadcast_fn({
            "type": "mobile_update",
            "screen": "ALERT",
            "data": {
                "flight": "AA 1402",
                "route": "ORD → LGA",
                "status": "CANCELLED",
                "reason": "Cancelled due to severe weather at ORD. Evaluating 4 candidate routes...",
                "badge": "DISRUPTION DETECTED",
            },
        })
        await asyncio.sleep(0.8)

        # SEARCH AGENT — Inventory scan
        await log_and_broadcast(
            event_id, scenario, "SEARCH", "SCAN",
            "[SEARCH AGENT] Querying Amadeus & Sabre GDS for available inventory ORD → NYC area...",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.9)

        candidates = SCENARIO_1_CANDIDATES
        await log_and_broadcast(
            event_id, scenario, "SEARCH", "RETRIEVE",
            f"[SEARCH AGENT] Retrieved {len(candidates)} active candidate routes: DL 882, UA 412, AA 1990, B6 104.",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.6)

        # POLICY AGENT — Cardholder verification
        await log_and_broadcast(
            event_id, scenario, "POLICY", "EVALUATE",
            "[POLICY AGENT] Cardholder: Sarah Chen (Platinum, 12 yrs) | Trip Protection Mandate: $1,000.00 | Cabin Pref: Business/First",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.7)

        # SCORING NODE — Multi-variate scoring
        scored = score_candidates(candidates)
        winner = scored[0]
        active_pipelines[event_id]["scored"] = scored
        active_pipelines[event_id]["winner"] = winner

        await log_and_broadcast(
            event_id, scenario, "SCORING", "COMPUTE",
            f"[SCORING NODE] Running S(r) = 0.5*(1-Δt/24) + 0.3*(ClassMatch) + 0.2*((1000-C)/1000) across {len(candidates)} candidates...",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.5)

        await broadcast_fn({
            "type": "scoring_result",
            "candidates": [c.model_dump() for c in scored],
            "winner": winner.model_dump(),
        })

        await log_and_broadcast(
            event_id, scenario, "SCORING", "SELECTED",
            f"[SCORING NODE] Winner: {winner.flight_number} ({winner.carrier} {winner.cabin_class}) — Score: {winner.total_score:.3f}, Cost: ${winner.cost:.2f}",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.8)

        # ACE™ AGENT — Token + VCN issuance
        ace_ledger = AceLedgerEntry(
            agent_id="agt_horizon_prod_8829",
            cardholder_mandate="$1,000 Trip Protection Mandate (Active)",
            intent_token="tok_intent_e9f82a1",
            intent_details="Cabin=Business, Dest=NYC (LGA/JFK/EWR), MaxDelay=4h",
            vcn="3782 •••••• 4921",
            authorized_amount=winner.cost,
            protection_status="Amex Agent Purchase Protection™ Active ($0 Cardholder Liability)",
            booking_type="FLIGHT",
            booking_title=f"Flight Rebooking: {winner.carrier} {winner.flight_number} ({winner.origin} → {winner.destination})",
            booking_category=f"Commercial Aviation · {winner.cabin_class} Class (Direct)",
            merchant=f"{winner.carrier} Airlines, Inc.",
            pnr_or_confirmation="PNR: AEX9821",
        )

        await log_and_broadcast(
            event_id, scenario, "ACE", "IDENTIFY",
            f"[AMEX ACE™] Agent authenticated: {ace_ledger.agent_id} (Cryptographically Signed)",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.5)

        await log_and_broadcast(
            event_id, scenario, "ACE", "CONTEXTUALIZE",
            f"[AMEX ACE™] Intent Token issued: {ace_ledger.intent_token} — {ace_ledger.intent_details}",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.5)

        await broadcast_fn({
            "type": "ace_ledger_update",
            "ledger": ace_ledger.model_dump(),
        })

        await log_and_broadcast(
            event_id, scenario, "ACE", "FULFILL",
            f"[AMEX ACE™] Single-Use VCN issued: {ace_ledger.vcn} | Authorized: ${ace_ledger.authorized_amount:.2f}",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.6)

        booking = BookingDetails(
            pnr="AEX9821",
            vcn="3782 •••••• 4921",
            cost=winner.cost,
            out_of_pocket=0.00,
            flight_number=winner.flight_number,
            carrier=winner.carrier,
            origin=winner.origin,
            destination=winner.destination,
            departure_time="08:15 AM",
            arrival_time="11:25 AM",
            gate=winner.gate,
            seat=winner.seat,
            cabin_class=winner.cabin_class,
            ace_intent_token=ace_ledger.intent_token,
            ace_agent_id=ace_ledger.agent_id,
        )
        active_pipelines[event_id]["booking"] = booking

        await log_and_broadcast(
            event_id, scenario, "ACE", "BOOKING",
            f"[AMEX ACE™] Atomic booking confirmed! PNR: {booking.pnr} | {booking.flight_number} Gate {booking.gate} Seat {booking.seat} ({booking.cabin_class})",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.5)

        await broadcast_fn({"type": "booking_confirmed", "booking": booking.model_dump()})
        await broadcast_fn({
            "type": "mobile_update",
            "screen": "REBOOKED",
            "data": booking.model_dump(),
        })

        await log_and_broadcast(
            event_id, scenario, "SYSTEM", "COMPLETE",
            "[SYSTEM] Pipeline complete in 87s. Boarding pass pushed to Apple Wallet. $0 out-of-pocket.",
            broadcast_fn, db,
        )

        active_pipelines[event_id]["status"] = "completed"
        await broadcast_fn({"type": "pipeline_status", "event_id": event_id, "status": "completed"})

    # ──────────────────────────────────────────────────────────────────
    # SCENARIO 2 — Over-Budget Co-Pay  ($1,245 First Class)
    # ──────────────────────────────────────────────────────────────────
    elif scenario == "over_budget_copay":
        await log_and_broadcast(
            event_id, scenario, "SYSTEM", "INJECT",
            "[EVENT] GDS Webhook received: AA 1402 ORD→LGA status → CANCELLED",
            broadcast_fn, db,
        )
        await broadcast_fn({
            "type": "mobile_update",
            "screen": "ALERT",
            "data": {
                "flight": "AA 1402",
                "route": "ORD → LGA",
                "status": "CANCELLED",
                "reason": "Cancelled. Scanning inventory during peak demand window...",
                "badge": "DISRUPTION DETECTED",
            },
        })
        await asyncio.sleep(0.8)

        await log_and_broadcast(
            event_id, scenario, "SEARCH", "SCAN",
            "[SEARCH AGENT] Querying GDS — limited inventory during peak demand window...",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.9)

        candidates = SCENARIO_2_CANDIDATES
        await log_and_broadcast(
            event_id, scenario, "SEARCH", "RETRIEVE",
            f"[SEARCH AGENT] Only {len(candidates)} departing flight found: DL 891 (First Class, $1,245.00)",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.6)

        scored = score_candidates(candidates)
        winner = scored[0]
        active_pipelines[event_id]["scored"] = scored
        active_pipelines[event_id]["winner"] = winner

        await broadcast_fn({
            "type": "scoring_result",
            "candidates": [c.model_dump() for c in scored],
            "winner": winner.model_dump(),
        })

        await log_and_broadcast(
            event_id, scenario, "POLICY", "OVER_BUDGET",
            f"[POLICY AGENT] Route {winner.flight_number} costs ${winner.cost:.2f} — exceeds $1,000.00 mandate cap by ${winner.cost - 1000:.2f}.",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.7)

        await log_and_broadcast(
            event_id, scenario, "POLICY", "ESCALATE_CARDHOLDER",
            f"[POLICY AGENT] Hard cap policy triggered. Requiring cardholder 1-Tap approval for ${winner.cost - 1000:.2f} co-pay differential.",
            broadcast_fn, db,
        )

        active_pipelines[event_id]["status"] = "waiting_approval"

        await broadcast_fn({
            "type": "mobile_update",
            "screen": "APPROVAL",
            "data": {
                "event_id": event_id,
                "flight_number": winner.flight_number,
                "carrier": winner.carrier,
                "cabin_class": winner.cabin_class,
                "departure_time": "08:30 AM",
                "cost": winner.cost,
                "coverage_cap": 1000.00,
                "difference": winner.cost - 1000.00,
            },
        })
        await broadcast_fn({"type": "pipeline_status", "event_id": event_id, "status": "waiting_approval"})

    # ──────────────────────────────────────────────────────────────────
    # SCENARIO 3 — Flight Blackout / Hotel Staging  (Hurricane)
    # ──────────────────────────────────────────────────────────────────
    elif scenario == "flight_blackout_hotel":
        await log_and_broadcast(
            event_id, scenario, "SYSTEM", "INJECT",
            "[EVENT] GDS Webhook received: AA 1402 ORD→LGA → CANCELLED (Category 4 Hurricane — Regional Blackout)",
            broadcast_fn, db,
        )
        await broadcast_fn({
            "type": "mobile_update",
            "screen": "ALERT",
            "data": {
                "flight": "AA 1402",
                "route": "ORD → LGA",
                "status": "CANCELLED",
                "reason": "Category 4 Hurricane. All ORD departures grounded. Searching regional hubs...",
                "badge": "SEVERE WEATHER BLACKOUT",
            },
        })
        await asyncio.sleep(0.9)

        await log_and_broadcast(
            event_id, scenario, "SEARCH", "SCAN",
            "[SEARCH AGENT] Broadening search across ORD, MDW, MKE, and SBN regional hubs...",
            broadcast_fn, db,
        )
        await asyncio.sleep(1.1)

        await log_and_broadcast(
            event_id, scenario, "SEARCH", "ZERO_FOUND",
            "[SEARCH AGENT] ⚠️ ZERO available commercial seats across all carriers within 200 miles.",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.7)

        hotel_data = {
            "event_id": event_id,
            "hotel_name": "Hilton Chicago O'Hare Airport",
            "location": "Direct Terminal 2/3 Pedestrian Walkway",
            "room_type": "Executive King Suite • Lounge Access",
            "check_in": "Immediate Access • 24-Hour Hold",
            "confirmation_number": "#HIL-AEX-884920",
            "rate": 289.00,
            "out_of_pocket": 0.00,
            "qr_pass": "HIL-AEX-884920-VCN",
            "coverage_cap": 1000.00,
            "disruption_reason": "Category 4 Hurricane. All commercial departures grounded.",
            "notes": "AmEx Platinum Protection covers 100% of hotel stay ($0 cardholder liability).",
        }
        active_pipelines[event_id]["hotel_data"] = hotel_data

        await log_and_broadcast(
            event_id, scenario, "POLICY", "HOTEL_STAGING",
            "[POLICY AGENT] Regional blackout confirmed. Emergency overnight staging located at Hilton ORD Terminal 3 ($289/night).",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.6)

        await log_and_broadcast(
            event_id, scenario, "POLICY", "ESCALATE_CARDHOLDER",
            "[POLICY AGENT] Staged Hilton ORD T3 under $1,000 Trip Protection Mandate ($0 Cardholder OOP). Awaiting 1-Tap Cardholder Confirmation.",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.5)

        active_pipelines[event_id]["status"] = "waiting_hotel_booking"

        # Pre-populate Concierge Co-Pilot window with next-day morning flights and alternative hotels
        await broadcast_fn({
            "type": "concierge_update",
            "data": {
                "cardholder_name": "Sarah Chen",
                "cardholder_tier": "Platinum Member (12 yrs) • Centurion Candidate",
                "context_summary": "Category 4 Hurricane blackout at ORD. Hilton O'Hare staged (#HIL-AEX-884920) awaiting 1-Tap confirmation.",
                "customer_request": "Cardholder reviewing 1-tap hotel staging or next-day morning flight departure.",
                "staged_booking": {
                    "pnr": "#HIL-AEX-884920",
                    "vcn": "3782 •••••• 7104",
                    "cost": 289.00,
                    "out_of_pocket": 0.00,
                    "flight_number": "Hilton ORD T3",
                    "carrier": "Hilton Worldwide",
                    "origin": "ORD",
                    "destination": "ORD Airport",
                    "departure_time": "Immediate (24h)",
                    "arrival_time": "12:00 PM Tomorrow",
                    "gate": "Walkway T2/T3",
                    "seat": "Suite 814",
                    "cabin_class": "Executive King",
                },
                "alternatives": [
                    {
                        "flight_number": "DL 1042",
                        "carrier": "Delta",
                        "origin": "ORD",
                        "destination": "LGA",
                        "departure_time": "Tomorrow 06:30 AM",
                        "arrival_time": "Tomorrow 09:40 AM",
                        "cabin_class": "Business",
                        "cost": 440.00,
                        "gate": "B7",
                        "seat": "3B",
                        "type": "flight",
                        "service": "Next-Day Morning Flight",
                    },
                    {
                        "flight_number": "UA 620",
                        "carrier": "United",
                        "origin": "ORD",
                        "destination": "EWR",
                        "departure_time": "Tomorrow 07:15 AM",
                        "arrival_time": "Tomorrow 10:25 AM",
                        "cabin_class": "Business",
                        "cost": 420.00,
                        "gate": "C12",
                        "seat": "2A",
                        "type": "flight",
                        "service": "Next-Day Morning Flight",
                    },
                    {
                        "type": "hotel",
                        "service": "Hyatt Regency O'Hare (Executive Suite)",
                        "departure_time": "Immediate Check-in (24h)",
                        "cost": 265.00,
                        "gate": "Connected Shuttle",
                        "seat": "Suite 912",
                        "carrier": "Hyatt",
                        "destination": "ORD Airport",
                    },
                    {
                        "type": "hotel",
                        "service": "The Gwen, Luxury Collection Chicago (Deluxe)",
                        "departure_time": "Immediate Check-in (24h)",
                        "cost": 380.00,
                        "gate": "Downtown Express",
                        "seat": "Deluxe King",
                        "carrier": "The Gwen",
                        "destination": "Chicago Downtown",
                    },
                ],
            },
        })

        # Send Hotel Proposal / 1-Tap Booking Offer to Mobile screen
        await broadcast_fn({
            "type": "mobile_update",
            "screen": "HOTEL_OFFER",
            "data": hotel_data,
        })

        active_pipelines[event_id]["status"] = "waiting_hotel_booking"
        await broadcast_fn({"type": "pipeline_status", "event_id": event_id, "status": "waiting_hotel_booking"})

    # ──────────────────────────────────────────────────────────────────
    # SCENARIO 4 — Double API Failure  (Amadeus + Sabre fallback)
    # ──────────────────────────────────────────────────────────────────
    elif scenario == "double_api_failure":
        await log_and_broadcast(
            event_id, scenario, "SYSTEM", "INJECT",
            "[EVENT] GDS Webhook received: AA 1402 ORD→LGA → CANCELLED",
            broadcast_fn, db,
        )
        await broadcast_fn({
            "type": "mobile_update",
            "screen": "ALERT",
            "data": {
                "flight": "AA 1402",
                "route": "ORD → LGA",
                "status": "CANCELLED",
                "reason": "Cancelled. Initiating multi-GDS inventory scan...",
                "badge": "DISRUPTION DETECTED",
            },
        })
        await asyncio.sleep(0.8)

        await log_and_broadcast(
            event_id, scenario, "SEARCH", "API_CALL",
            "[SEARCH AGENT] Connecting to Amadeus GDS API (primary)...",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.8)

        await log_and_broadcast(
            event_id, scenario, "SEARCH", "API_FAIL_1",
            "[SEARCH AGENT] ❌ Amadeus API returned HTTP 503 (Service Unavailable). Attempting retry 1/3...",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.5)

        await log_and_broadcast(
            event_id, scenario, "SEARCH", "API_FAIL_2",
            "[SEARCH AGENT] ❌ Amadeus API retry failed (timeout 30s). Switching to Sabre GDS fallback...",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.7)

        await log_and_broadcast(
            event_id, scenario, "SEARCH", "API_FALLBACK",
            "[SEARCH AGENT] ✅ Sabre GDS API connected successfully. Retrieving inventory ORD → NYC area...",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.9)

        candidates = SCENARIO_1_CANDIDATES
        scored = score_candidates(candidates)
        winner = scored[0]
        active_pipelines[event_id]["scored"] = scored
        active_pipelines[event_id]["winner"] = winner

        await log_and_broadcast(
            event_id, scenario, "SEARCH", "RETRIEVE",
            f"[SEARCH AGENT] Sabre returned {len(candidates)} candidates. API resilience protocol successful.",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.5)

        await log_and_broadcast(
            event_id, scenario, "POLICY", "EVALUATE",
            "[POLICY AGENT] Cardholder: Sarah Chen (Platinum) | Budget: $1,000 | Cabin: Business/First",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.5)

        await log_and_broadcast(
            event_id, scenario, "SCORING", "COMPUTE",
            f"[SCORING NODE] Scoring {len(candidates)} candidates via S(r) formula...",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.5)

        await broadcast_fn({
            "type": "scoring_result",
            "candidates": [c.model_dump() for c in scored],
            "winner": winner.model_dump(),
        })

        await log_and_broadcast(
            event_id, scenario, "SCORING", "SELECTED",
            f"[SCORING NODE] Winner: {winner.flight_number} — Score: {winner.total_score:.3f}",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.5)

        ace_ledger = AceLedgerEntry(
            agent_id="agt_horizon_prod_8829",
            cardholder_mandate="$1,000 Trip Protection Mandate (Active)",
            intent_token="tok_intent_d4f91b2",
            intent_details="Cabin=Business, Dest=NYC, MaxDelay=4h, Fallback=Sabre",
            vcn="3782 •••••• 5501",
            authorized_amount=winner.cost,
            protection_status="Amex Agent Purchase Protection™ Active ($0 Cardholder Liability)",
            booking_type="FLIGHT",
            booking_title=f"Flight Rebooking: {winner.carrier} {winner.flight_number} ({winner.origin} → {winner.destination})",
            booking_category=f"Commercial Aviation · {winner.cabin_class} Class (Sabre GDS Fallback)",
            merchant=f"{winner.carrier} Airlines, Inc.",
            pnr_or_confirmation="PNR: AEX9834",
        )

        await log_and_broadcast(
            event_id, scenario, "ACE", "FULFILL",
            f"[AMEX ACE™] VCN issued via Sabre fallback: {ace_ledger.vcn} | ${ace_ledger.authorized_amount:.2f}",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.5)

        await broadcast_fn({"type": "ace_ledger_update", "ledger": ace_ledger.model_dump()})

        booking = BookingDetails(
            pnr="AEX9834",
            vcn=ace_ledger.vcn,
            cost=winner.cost,
            out_of_pocket=0.00,
            flight_number=winner.flight_number,
            carrier=winner.carrier,
            origin=winner.origin,
            destination=winner.destination,
            departure_time="08:15 AM",
            arrival_time="11:25 AM",
            gate=winner.gate,
            seat=winner.seat,
            cabin_class=winner.cabin_class,
            ace_intent_token=ace_ledger.intent_token,
            ace_agent_id=ace_ledger.agent_id,
        )
        active_pipelines[event_id]["booking"] = booking

        await log_and_broadcast(
            event_id, scenario, "ACE", "BOOKING",
            f"[AMEX ACE™] Booking confirmed via Sabre! PNR: {booking.pnr} | {booking.flight_number}",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.5)

        await broadcast_fn({"type": "booking_confirmed", "booking": booking.model_dump()})
        await broadcast_fn({"type": "mobile_update", "screen": "REBOOKED", "data": booking.model_dump()})

        await log_and_broadcast(
            event_id, scenario, "SYSTEM", "COMPLETE",
            "[SYSTEM] Pipeline complete (API fallback engaged). Boarding pass pushed. $0 out-of-pocket.",
            broadcast_fn, db,
        )

        active_pipelines[event_id]["status"] = "completed"
        await broadcast_fn({"type": "pipeline_status", "event_id": event_id, "status": "completed"})

    # ──────────────────────────────────────────────────────────────────
    # SCENARIO 5 — Concierge Reroute EWR  (AI stages → human modifies)
    # ──────────────────────────────────────────────────────────────────
    elif scenario == "concierge_reroute_ewr":
        # First run the standard cancellation pipeline to stage DL 882
        await log_and_broadcast(
            event_id, scenario, "SYSTEM", "INJECT",
            "[EVENT] GDS Webhook received: AA 1402 ORD→LGA → CANCELLED (Severe Weather)",
            broadcast_fn, db,
        )
        await broadcast_fn({
            "type": "mobile_update",
            "screen": "ALERT",
            "data": {
                "flight": "AA 1402",
                "route": "ORD → LGA",
                "status": "CANCELLED",
                "reason": "Cancelled. Horizon AI staging replacement autonomously...",
                "badge": "DISRUPTION DETECTED",
            },
        })
        await asyncio.sleep(0.8)

        await log_and_broadcast(
            event_id, scenario, "SEARCH", "SCAN",
            "[SEARCH AGENT] Scanning inventory ORD → NYC area...",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.7)

        candidates = SCENARIO_1_CANDIDATES
        scored = score_candidates(candidates)
        winner = scored[0]
        active_pipelines[event_id]["scored"] = scored
        active_pipelines[event_id]["winner"] = winner

        await broadcast_fn({
            "type": "scoring_result",
            "candidates": [c.model_dump() for c in scored],
            "winner": winner.model_dump(),
        })

        await log_and_broadcast(
            event_id, scenario, "SCORING", "SELECTED",
            f"[SCORING NODE] AI staged: {winner.flight_number} to LGA (Score: {winner.total_score:.3f})",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.5)

        ace_ledger = AceLedgerEntry(
            agent_id="agt_horizon_prod_8829",
            cardholder_mandate="$1,000 Trip Protection Mandate (Active)",
            intent_token="tok_intent_e9f82a1",
            intent_details="Cabin=Business, Dest=NYC, MaxDelay=4h",
            vcn="3782 •••••• 4921",
            authorized_amount=winner.cost,
            protection_status="Amex Agent Purchase Protection™ Active ($0 Cardholder Liability)",
            booking_type="FLIGHT",
            booking_title=f"Flight Staged: {winner.carrier} {winner.flight_number} ({winner.origin} → {winner.destination})",
            booking_category=f"Commercial Aviation · {winner.cabin_class} Class (Direct)",
            merchant=f"{winner.carrier} Airlines, Inc.",
            pnr_or_confirmation="PNR: AEX9821",
        )
        await broadcast_fn({"type": "ace_ledger_update", "ledger": ace_ledger.model_dump()})

        booking = BookingDetails(
            pnr="AEX9821",
            vcn="3782 •••••• 4921",
            cost=winner.cost,
            out_of_pocket=0.00,
            flight_number=winner.flight_number,
            carrier=winner.carrier,
            origin=winner.origin,
            destination=winner.destination,
            departure_time="08:15 AM",
            arrival_time="11:25 AM",
            gate=winner.gate,
            seat=winner.seat,
            cabin_class=winner.cabin_class,
            ace_intent_token=ace_ledger.intent_token,
            ace_agent_id=ace_ledger.agent_id,
        )
        active_pipelines[event_id]["booking"] = booking

        await log_and_broadcast(
            event_id, scenario, "ACE", "BOOKING",
            f"[AMEX ACE™] AI staged booking: {booking.pnr} — {booking.flight_number} to LGA",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.5)

        await broadcast_fn({"type": "booking_confirmed", "booking": booking.model_dump()})
        await broadcast_fn({"type": "mobile_update", "screen": "REBOOKED", "data": booking.model_dump()})

        await asyncio.sleep(0.8)

        # Now simulate cardholder contacting concierge to reroute to EWR
        await log_and_broadcast(
            event_id, scenario, "SYSTEM", "CONCIERGE_REQUEST",
            "[SYSTEM] Cardholder Sarah Chen tapped 'Modify / Talk to Concierge'. Routing to Tier-1 agent.",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.6)

        await broadcast_fn({
            "type": "concierge_update",
            "data": {
                "cardholder_name": "Sarah Chen",
                "cardholder_tier": "Platinum Member (12 yrs) • Centurion Candidate",
                "context_summary": f"Flight AA 1402 cancelled at ORD. Horizon AI staged {winner.flight_number} to LGA.",
                "customer_request": "Cardholder requested route modification: Prefers Newark (EWR) over LGA.",
                "staged_booking": booking.model_dump(),
                "alternatives": [
                    {
                        "flight_number": "UA 904",
                        "carrier": "United",
                        "origin": "ORD",
                        "destination": "EWR",
                        "departure_time": "08:45 AM",
                        "arrival_time": "11:55 AM",
                        "cabin_class": "Business",
                        "cost": 420.00,
                        "gate": "C18",
                        "seat": "2B",
                    },
                    {
                        "type": "rail",
                        "service": "Amtrak Acela Executive",
                        "departure_time": "09:00 AM",
                        "cost": 210.00,
                    },
                ],
            },
        })

        active_pipelines[event_id]["status"] = "waiting_concierge"
        await broadcast_fn({"type": "pipeline_status", "event_id": event_id, "status": "waiting_concierge"})


async def handle_user_approval(
    event_id: str,
    action: str,
    broadcast_fn: Callable[[Dict[str, Any]], Awaitable[None]],
    db: Session,
):
    pipeline = active_pipelines.get(event_id)
    if not pipeline:
        return

    scenario = pipeline["scenario"]
    winner = pipeline.get("winner")

    if action == "approve":
        await log_and_broadcast(
            event_id, scenario, "SYSTEM", "CARDHOLDER_APPROVE",
            f"[SYSTEM] Cardholder 1-Tap approval received (FaceID verified). Authorized ${winner.cost - 1000:.2f} co-pay.",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.7)

        ace_ledger = AceLedgerEntry(
            agent_id="agt_horizon_prod_8829",
            cardholder_mandate="$1,000 Trip Protection + $245 Co-Pay Approved",
            intent_token="tok_intent_f2a81c9",
            intent_details="Cabin=First, Dest=LGA, CoPay=$245, FaceID=Verified",
            vcn="3782 •••••• 8812",
            authorized_amount=winner.cost,
            protection_status="Amex Agent Purchase Protection™ Active ($245 Cardholder Co-Pay)",
            booking_type="FLIGHT",
            booking_title=f"Flight Rebooking: {winner.carrier} {winner.flight_number} ({winner.origin} → {winner.destination})",
            booking_category=f"Commercial Aviation · {winner.cabin_class} Class (Direct)",
            merchant=f"{winner.carrier} Airlines, Inc.",
            pnr_or_confirmation="PNR: AEX9899",
        )

        await log_and_broadcast(
            event_id, scenario, "ACE", "FULFILL",
            f"[AMEX ACE™] VCN issued: {ace_ledger.vcn} | ${ace_ledger.authorized_amount:.2f} ($1,000 protection + ${winner.cost - 1000:.2f} co-pay)",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.8)

        await broadcast_fn({"type": "ace_ledger_update", "ledger": ace_ledger.model_dump()})

        booking = BookingDetails(
            pnr="AEX9899",
            vcn=ace_ledger.vcn,
            cost=winner.cost,
            out_of_pocket=winner.cost - 1000.00,
            flight_number=winner.flight_number,
            carrier=winner.carrier,
            origin=winner.origin,
            destination=winner.destination,
            departure_time="08:30 AM",
            arrival_time="11:45 AM",
            gate=winner.gate,
            seat=winner.seat,
            cabin_class=winner.cabin_class,
            ace_intent_token=ace_ledger.intent_token,
            ace_agent_id=ace_ledger.agent_id,
        )

        await log_and_broadcast(
            event_id, scenario, "ACE", "BOOKING",
            f"[AMEX ACE™] Booking confirmed! PNR: {booking.pnr} | {booking.flight_number} Gate {booking.gate} Seat {booking.seat} (First Class)",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.5)

        await broadcast_fn({"type": "booking_confirmed", "booking": booking.model_dump()})
        await broadcast_fn({"type": "mobile_update", "screen": "REBOOKED", "data": booking.model_dump()})

        pipeline["status"] = "completed"
        await broadcast_fn({"type": "pipeline_status", "event_id": event_id, "status": "completed"})

    else:
        await log_and_broadcast(
            event_id, scenario, "SYSTEM", "CARDHOLDER_DECLINE",
            "[SYSTEM] Cardholder declined co-pay. Routing to Concierge for alternate options.",
            broadcast_fn, db,
        )
        await broadcast_fn({
            "type": "mobile_update",
            "screen": "CONCIERGE",
            "data": {
                "cardholder": "Sarah Chen",
                "tier": "Platinum (12 yrs)",
                "status": "Connecting to Priority Concierge...",
                "estimated_wait": "0 seconds",
                "concierge_name": "Marcus Vance (Lead Concierge)",
            },
        })
        pipeline["status"] = "escalated"
        await broadcast_fn({"type": "pipeline_status", "event_id": event_id, "status": "escalated"})


async def handle_hotel_booking(
    event_id: str,
    action: str,
    broadcast_fn: Callable[[Dict[str, Any]], Awaitable[None]],
    db: Session,
):
    """Cardholder taps to book staged hotel in Scenario 3."""
    pipeline = active_pipelines.get(event_id)
    if not pipeline:
        return

    scenario = pipeline["scenario"]
    hotel_info = pipeline.get("hotel_data", {
        "hotel_name": "Hilton Chicago O'Hare Airport",
        "location": "Direct Terminal 2/3 Pedestrian Walkway",
        "room_type": "Executive King Suite • Lounge Access",
        "check_in": "Immediate Access • 24-Hour Hold",
        "confirmation_number": "#HIL-AEX-884920",
        "rate": 289.00,
        "out_of_pocket": 0.00,
        "qr_pass": "HIL-AEX-884920-VCN",
        "notes": "Flight blackout active until 06:00 AM tomorrow. Next-AM departures staged.",
    })

    if action == "book":
        await log_and_broadcast(
            event_id, scenario, "SYSTEM", "CARDHOLDER_APPROVE",
            "[SYSTEM] Cardholder 1-Tap hotel confirmation received (FaceID verified). Authorizing Hilton O'Hare reservation.",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.7)

        hotel_title = hotel_info.get("hotel_name", "Hilton Chicago O'Hare Airport")
        hotel_conf = hotel_info.get("confirmation_number", "#HIL-AEX-884920")

        ace_ledger = AceLedgerEntry(
            agent_id="agt_horizon_prod_8829",
            cardholder_mandate="$1,000 Trip Protection Mandate (Active)",
            intent_token="tok_intent_h7c41e9",
            intent_details="Service=Hospitality, Location=ORD Terminal 3, Duration=1 Night, 1-Tap Booked",
            vcn="3782 •••••• 7104",
            authorized_amount=hotel_info.get("rate", 289.00),
            protection_status="Amex Agent Purchase Protection™ Active ($0 Cardholder Liability)",
            booking_type="HOTEL",
            booking_title=f"Hotel Accommodation: {hotel_title}",
            booking_category="Hospitality · King Executive Suite (Terminal 3 Connected)",
            merchant="Hilton Worldwide Holdings Inc.",
            pnr_or_confirmation=f"CONF: {hotel_conf}",
        )

        await log_and_broadcast(
            event_id, scenario, "ACE", "HOTEL_VCN",
            f"[AMEX ACE™] Hotel VCN issued: {ace_ledger.vcn} | Authorized: ${ace_ledger.authorized_amount:.2f} (Hilton ORD T3, King Suite)",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.6)

        await broadcast_fn({
            "type": "ace_ledger_update",
            "ledger": ace_ledger.model_dump(),
        })

        await log_and_broadcast(
            event_id, scenario, "POLICY", "HOTEL_CONFIRMED",
            f"[POLICY AGENT] Staged & Confirmed Hilton ORD T3 ({hotel_conf}). Digital Apple Wallet Key Voucher issued.",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.5)

        # Broadcast confirmed hotel screen
        await broadcast_fn({
            "type": "mobile_update",
            "screen": "HOTEL",
            "data": hotel_info,
        })

        await log_and_broadcast(
            event_id, scenario, "SYSTEM", "COMPLETE",
            "[SYSTEM] Autonomous Hotel Staging complete ($0 Out-of-Pocket). Digital voucher live on mobile.",
            broadcast_fn, db,
        )

        pipeline["status"] = "completed"
        await broadcast_fn({"type": "pipeline_status", "event_id": event_id, "status": "completed"})

    else:
        # Route to concierge
        await log_and_broadcast(
            event_id, scenario, "SYSTEM", "CARDHOLDER_CONCIERGE",
            "[SYSTEM] Cardholder requested Concierge for custom accommodation / morning flights.",
            broadcast_fn, db,
        )
        await broadcast_fn({
            "type": "mobile_update",
            "screen": "CONCIERGE",
            "data": {
                "cardholder": "Sarah Chen",
                "tier": "Platinum (12 yrs)",
                "status": "Connecting to Priority Concierge...",
                "estimated_wait": "0 seconds",
                "concierge_name": "Marcus Vance (Lead Concierge)",
            },
        })
        pipeline["status"] = "escalated"
        await broadcast_fn({"type": "pipeline_status", "event_id": event_id, "status": "escalated"})


async def handle_concierge_reroute(
    event_id: str,
    selected_route: str,
    broadcast_fn: Callable[[Dict[str, Any]], Awaitable[None]],
    db: Session,
):
    """Concierge executes a reroute — cancels staged booking, books new route via ACE™."""
    pipeline = active_pipelines.get(event_id)
    if not pipeline:
        return

    scenario = pipeline["scenario"]
    old_booking = pipeline.get("booking")

    await log_and_broadcast(
        event_id, scenario, "SYSTEM", "CONCIERGE_REROUTE",
        f"[SYSTEM] Concierge initiated route modification: Cancel {old_booking.flight_number if old_booking else 'staged'} → Book {selected_route}",
        broadcast_fn, db,
    )
    await asyncio.sleep(0.7)

    # Cancel old booking
    if old_booking:
        await log_and_broadcast(
            event_id, scenario, "ACE", "CANCEL",
            f"[AMEX ACE™] Voiding VCN {old_booking.vcn} and cancelling PNR {old_booking.pnr}...",
            broadcast_fn, db,
        )
        await asyncio.sleep(0.6)

    # Book new route (lookup from CONCIERGE_ALTERNATIVES or fallback)
    route_info = CONCIERGE_ALTERNATIVES.get(selected_route, CONCIERGE_ALTERNATIVES["UA 904"])
    new_ace = AceLedgerEntry(
        agent_id="agt_horizon_prod_8829",
        cardholder_mandate="$1,000 Trip Protection Mandate (Active)",
        intent_token="tok_intent_a3b72d4",
        intent_details=f"Service={route_info.get('booking_type', 'FLIGHT')}, Dest={route_info.get('destination', 'NYC')}, Concierge Override",
        vcn="3782 •••••• 6633",
        authorized_amount=route_info["cost"],
        protection_status="Amex Agent Purchase Protection™ Active ($0 Cardholder Liability)",
        booking_type=route_info.get("booking_type", "FLIGHT"),
        booking_title=route_info.get("booking_title", f"Rebooking: {route_info.get('flight_number', selected_route)}"),
        booking_category=route_info.get("booking_category", "Commercial Aviation · Business Class"),
        merchant=route_info.get("merchant", "American Express Global Business Travel"),
        pnr_or_confirmation=f"PNR: {route_info.get('pnr', 'AEX9845')}",
    )

    await log_and_broadcast(
        event_id, scenario, "ACE", "FULFILL",
        f"[AMEX ACE™] New VCN issued: {new_ace.vcn} | ${new_ace.authorized_amount:.2f} for {selected_route}",
        broadcast_fn, db,
    )
    await asyncio.sleep(0.6)

    await broadcast_fn({"type": "ace_ledger_update", "ledger": new_ace.model_dump()})

    new_booking = BookingDetails(
        pnr=route_info.get("pnr", "AEX9845"),
        vcn=new_ace.vcn,
        cost=route_info["cost"],
        out_of_pocket=0.00,
        flight_number=route_info.get("flight_number", selected_route),
        carrier=route_info.get("carrier", "Carrier"),
        origin=route_info.get("origin", "ORD"),
        destination=route_info.get("destination", "EWR"),
        departure_time=route_info.get("departure_time", "08:45 AM"),
        arrival_time=route_info.get("arrival_time", "11:55 AM"),
        gate=route_info.get("gate", "C18"),
        seat=route_info.get("seat", "2B"),
        cabin_class=route_info.get("cabin_class", "Business"),
        ace_intent_token=new_ace.intent_token,
        ace_agent_id=new_ace.agent_id,
        updated_by_concierge=True,
    )
    active_pipelines[event_id]["booking"] = new_booking

    await log_and_broadcast(
        event_id, scenario, "ACE", "BOOKING",
        f"[AMEX ACE™] Reroute confirmed! PNR: {new_booking.pnr} | {new_booking.flight_number} Gate {new_booking.gate} Seat {new_booking.seat}",
        broadcast_fn, db,
    )
    await asyncio.sleep(0.5)

    await broadcast_fn({"type": "booking_confirmed", "booking": new_booking.model_dump()})
    await broadcast_fn({
        "type": "plan_modified",
        "booking": new_booking.model_dump(),
        "message": f"Concierge Marcus updated booking to {new_booking.carrier} {new_booking.flight_number} ({new_booking.origin} → {new_booking.destination}).",
    })

    await log_and_broadcast(
        event_id, scenario, "SYSTEM", "COMPLETE",
        "[SYSTEM] Concierge plan modification complete. Notification pushed to cardholder. New boarding pass ready.",
        broadcast_fn, db,
    )

    pipeline["status"] = "completed"
    await broadcast_fn({"type": "pipeline_status", "event_id": event_id, "status": "completed"})
