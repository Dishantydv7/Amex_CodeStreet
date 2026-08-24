from typing import List, Dict, Any
from datetime import datetime
from app.models import CandidateRoute, ScoredCandidate

# Sarah Chen cardholder profile
CARDHOLDER = {
    "cardholder_id": "ch_sarah_9918",
    "name": "Sarah Chen",
    "tier": "Platinum",
    "member_since": 2014,
    "trip_protection_limit": 1000.00,
    "cabin_preference": "Business/First",
    "preferred_alliances": ["SkyTeam", "Star Alliance", "Oneworld"],
    "ace_mandate_active": True
}

# Original disrupted flight
ORIGINAL_FLIGHT = {
    "flight_number": "AA 1402",
    "carrier": "American Airlines",
    "origin": "ORD",
    "destination": "LGA",
    "departure_time": "07:00",
    "arrival_time": "10:10",
    "cabin_class": "Business",
    "status": "CANCELLED",
    "gate": "H4",
    "seat": "2A"
}

# Scenario 1: Standard Cancellation — ORD → LGA/JFK candidates
SCENARIO_1_CANDIDATES = [
    {
        "flight_number": "DL 882",
        "carrier": "Delta",
        "origin": "ORD",
        "destination": "LGA",
        "departure_time": "2026-08-15T08:15:00",
        "arrival_time": "2026-08-15T11:25:00",
        "cabin_class": "Business",
        "cost": 450.00,
        "gate": "B7",
        "seat": "3B"
    },
    {
        "flight_number": "UA 412",
        "carrier": "United",
        "origin": "ORD",
        "destination": "LGA",
        "departure_time": "2026-08-15T08:45:00",
        "arrival_time": "2026-08-15T12:00:00",
        "cabin_class": "Business",
        "cost": 480.00,
        "gate": "C12",
        "seat": "4A"
    },
    {
        "flight_number": "AA 1990",
        "carrier": "American",
        "origin": "ORD",
        "destination": "JFK",
        "departure_time": "2026-08-15T09:30:00",
        "arrival_time": "2026-08-15T12:45:00",
        "cabin_class": "Business",
        "cost": 520.00,
        "gate": "H11",
        "seat": "2F"
    },
    {
        "flight_number": "B6 104",
        "carrier": "JetBlue",
        "origin": "ORD",
        "destination": "JFK",
        "departure_time": "2026-08-15T10:15:00",
        "arrival_time": "2026-08-15T13:30:00",
        "cabin_class": "Economy",
        "cost": 210.00,
        "gate": "L3",
        "seat": "12C"
    }
]

# Scenario 2: Over-budget — only First Class available at $1,245
SCENARIO_2_CANDIDATES = [
    {
        "flight_number": "DL 891",
        "carrier": "Delta",
        "origin": "ORD",
        "destination": "LGA",
        "departure_time": "2026-08-15T08:30:00",
        "arrival_time": "2026-08-15T11:45:00",
        "cabin_class": "First",
        "cost": 1245.00,
        "gate": "B2",
        "seat": "2A"
    }
]

# Scenario 3: Flight blackout — zero commercial inventory (hurricane)
SCENARIO_3_CANDIDATES = []

# Scenario 4 / Concierge alternatives
SCENARIO_4_EWR_CANDIDATES = [
    {
        "flight_number": "UA 904",
        "carrier": "United",
        "origin": "ORD",
        "destination": "EWR",
        "departure_time": "2026-08-15T08:45:00",
        "arrival_time": "2026-08-15T11:55:00",
        "cabin_class": "Business",
        "cost": 420.00,
        "gate": "C18",
        "seat": "2B"
    }
]

CONCIERGE_ALTERNATIVES: Dict[str, Dict[str, Any]] = {
    "UA 904": {
        "flight_number": "UA 904",
        "carrier": "United Airlines",
        "origin": "ORD",
        "destination": "EWR",
        "departure_time": "08:45 AM",
        "arrival_time": "11:55 AM",
        "cabin_class": "Business",
        "cost": 420.00,
        "gate": "C18",
        "seat": "2B",
        "booking_type": "FLIGHT",
        "booking_title": "Flight Rebooking: United Airlines UA 904 (ORD → EWR)",
        "booking_category": "Commercial Aviation · Business Class (Direct)",
        "merchant": "United Airlines, Inc.",
        "pnr": "AEX9845",
    },
    "DL 1120": {
        "flight_number": "DL 1120",
        "carrier": "Delta Air Lines",
        "origin": "ORD",
        "destination": "JFK",
        "departure_time": "09:15 AM",
        "arrival_time": "12:30 PM",
        "cabin_class": "Business",
        "cost": 460.00,
        "gate": "B12",
        "seat": "4F",
        "booking_type": "FLIGHT",
        "booking_title": "Flight Rebooking: Delta Air Lines DL 1120 (ORD → JFK)",
        "booking_category": "Commercial Aviation · Business Class (Direct)",
        "merchant": "Delta Air Lines, Inc.",
        "pnr": "AEX9846",
    },
    "Amtrak Acela Executive (#2150)": {
        "flight_number": "Amtrak #2150",
        "carrier": "Amtrak Acela",
        "origin": "CHI",
        "destination": "NYP",
        "departure_time": "09:00 AM",
        "arrival_time": "04:30 PM",
        "cabin_class": "Executive",
        "cost": 215.00,
        "gate": "Track 4",
        "seat": "Car 1, Seat 12A",
        "booking_type": "RAIL",
        "booking_title": "Rail Rebooking: Amtrak Acela Executive (#2150)",
        "booking_category": "High-Speed Rail · Executive Class (Direct)",
        "merchant": "National Railroad Passenger Corp. (Amtrak)",
        "pnr": "AMTK-9281",
    },
    "DL 1042": {
        "flight_number": "DL 1042",
        "carrier": "Delta Air Lines",
        "origin": "ORD",
        "destination": "LGA",
        "departure_time": "Tomorrow 06:30 AM",
        "arrival_time": "Tomorrow 09:40 AM",
        "cabin_class": "Business",
        "cost": 440.00,
        "gate": "B7",
        "seat": "3B",
        "booking_type": "FLIGHT",
        "booking_title": "Next-Day Flight Rebooking: Delta Air Lines DL 1042 (ORD → LGA)",
        "booking_category": "Commercial Aviation · Next-Day AM Priority (Business Class)",
        "merchant": "Delta Air Lines, Inc.",
        "pnr": "AEX9901",
    },
    "UA 620": {
        "flight_number": "UA 620",
        "carrier": "United Airlines",
        "origin": "ORD",
        "destination": "EWR",
        "departure_time": "Tomorrow 07:15 AM",
        "arrival_time": "Tomorrow 10:25 AM",
        "cabin_class": "Business",
        "cost": 420.00,
        "gate": "C12",
        "seat": "2A",
        "booking_type": "FLIGHT",
        "booking_title": "Next-Day Flight Rebooking: United Airlines UA 620 (ORD → EWR)",
        "booking_category": "Commercial Aviation · Next-Day AM Priority (Business Class)",
        "merchant": "United Airlines, Inc.",
        "pnr": "AEX9902",
    },
    "Hyatt Regency O'Hare (Executive Suite)": {
        "flight_number": "Hyatt Regency O'Hare",
        "carrier": "Hyatt Regency",
        "origin": "ORD",
        "destination": "ORD Airport",
        "departure_time": "Immediate (24h)",
        "arrival_time": "12:00 PM Tomorrow",
        "cabin_class": "Executive Suite",
        "cost": 265.00,
        "gate": "Shuttle 2",
        "seat": "Suite 912",
        "booking_type": "HOTEL",
        "booking_title": "Hotel Rebooking: Hyatt Regency O'Hare (Executive King Suite)",
        "booking_category": "Hospitality · Executive King Suite (Airport Shuttle)",
        "merchant": "Hyatt Hotels Corporation",
        "pnr": "HYT-AEX-9921",
    },
    "The Gwen, Luxury Collection Chicago (Deluxe)": {
        "flight_number": "The Gwen Chicago",
        "carrier": "The Gwen Luxury Collection",
        "origin": "ORD",
        "destination": "Chicago Downtown",
        "departure_time": "Immediate (24h)",
        "arrival_time": "12:00 PM Tomorrow",
        "cabin_class": "Deluxe King",
        "cost": 380.00,
        "gate": "Private Car",
        "seat": "Room 1402",
        "booking_type": "HOTEL",
        "booking_title": "Hotel Rebooking: The Gwen, Luxury Collection Chicago",
        "booking_category": "Hospitality · Luxury Collection Deluxe Suite",
        "merchant": "Marriott International / The Gwen",
        "pnr": "GWN-AEX-4412",
    },
}


def score_candidates(
    candidates_data: List[Dict[str, Any]],
    target_arrival: str = "2026-08-15T10:10:00",
    budget: float = 1000.0
) -> List[ScoredCandidate]:
    """
    Scoring Engine Formula:
    S(r) = w1 * (1 - delta_t_arr / T_max) + w2 * ClassMatch(r) + w3 * ((C_budget - C(r)) / C_budget)
    w1 = 0.5, w2 = 0.3, w3 = 0.2, T_max = 24h
    """
    scored_list = []
    target_dt = datetime.fromisoformat(target_arrival)

    for c in candidates_data:
        arr_dt = datetime.fromisoformat(c["arrival_time"])
        delta_seconds = (arr_dt - target_dt).total_seconds()
        delta_hours = max(0.0, delta_seconds / 3600.0)
        
        # Time Score: w1 * (1 - delta_t / 24)
        time_score = 0.5 * (1.0 - (delta_hours / 24.0))

        # Class Match Score: w2 * ClassMatch
        cabin_lower = c["cabin_class"].lower()
        if cabin_lower in ["first", "first class"]:
            class_match = 1.0
        elif cabin_lower in ["business", "business class"]:
            class_match = 0.8
        else:
            class_match = 0.5
        class_score = 0.3 * class_match

        # Budget Score: w3 * ((1000 - cost) / 1000)
        budget_term = (budget - c["cost"]) / budget
        budget_score = 0.2 * budget_term

        total = time_score + class_score + budget_score
        total_score = round(total, 3)

        explanation = (
            f"0.5*(1-{delta_hours:.1f}/24) + 0.3*({class_match}) "
            f"+ 0.2*(({budget:.0f}-{c['cost']:.0f})/{budget:.0f}) = {total_score}"
        )

        scored_item = ScoredCandidate(
            flight_number=c["flight_number"],
            carrier=c["carrier"],
            origin=c["origin"],
            destination=c["destination"],
            departure_time=c["departure_time"],
            arrival_time=c["arrival_time"],
            cabin_class=c["cabin_class"],
            cost=c["cost"],
            gate=c["gate"],
            seat=c["seat"],
            delta_t_arr_hours=round(delta_hours, 1),
            class_match_score=class_match,
            budget_score=round(budget_term, 2),
            total_score=total_score,
            formula_explanation=explanation
        )
        scored_list.append(scored_item)

    scored_list.sort(key=lambda x: x.total_score, reverse=True)
    return scored_list
