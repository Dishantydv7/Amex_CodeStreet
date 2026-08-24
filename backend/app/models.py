from datetime import datetime
from typing import List, Optional, Literal
from pydantic import BaseModel, Field
from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.orm import declarative_base

Base = declarative_base()

class AuditLog(Base):
    __tablename__ = 'audit_log'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    event_id = Column(String, index=True)
    scenario = Column(String)
    agent = Column(String)
    action = Column(String)
    details = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow)

class InjectRequest(BaseModel):
    scenario: Literal[
        "standard_cancellation",
        "over_budget_copay",
        "flight_blackout_hotel",
        "double_api_failure",
        "concierge_reroute_ewr"
    ]

class ApprovalRequest(BaseModel):
    event_id: str
    action: Literal["approve", "decline"]

class HotelBookingRequest(BaseModel):
    event_id: str
    action: Optional[Literal["book", "decline"]] = "book"

class ConciergeRerouteRequest(BaseModel):
    event_id: str
    selected_route: str  # e.g. "UA 904"

class Flight(BaseModel):
    flight_number: str
    carrier: str
    origin: str
    destination: str
    departure_time: str
    arrival_time: str
    cabin_class: str
    status: str
    gate: str
    seat: str

class CandidateRoute(BaseModel):
    flight_number: str
    carrier: str
    origin: str
    destination: str
    departure_time: str
    arrival_time: str
    cabin_class: str
    cost: float
    gate: str
    seat: str

class ScoredCandidate(CandidateRoute):
    delta_t_arr_hours: float
    class_match_score: float
    budget_score: float
    total_score: float
    formula_explanation: str

class BookingDetails(BaseModel):
    pnr: str
    vcn: str
    cost: float
    out_of_pocket: float
    flight_number: str
    carrier: str
    origin: str
    destination: str
    departure_time: str
    arrival_time: str
    gate: str
    seat: str
    cabin_class: str
    ace_intent_token: str = ""
    ace_agent_id: str = ""
    updated_by_concierge: Optional[bool] = False

class AceLedgerEntry(BaseModel):
    agent_id: str
    cardholder_mandate: str
    intent_token: str
    intent_details: str
    vcn: str
    authorized_amount: float
    protection_status: str
    booking_type: Optional[str] = "FLIGHT"
    booking_title: Optional[str] = ""
    booking_category: Optional[str] = ""
    merchant: Optional[str] = ""
    pnr_or_confirmation: Optional[str] = ""
