import uuid
import json
import asyncio
from typing import List
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session

from app.models import Base, InjectRequest, ApprovalRequest, HotelBookingRequest, ConciergeRerouteRequest, AuditLog
from app.pipeline import run_disruption_pipeline, handle_user_approval, handle_hotel_booking, handle_concierge_reroute

# SQLite Database Setup
DATABASE_URL = "sqlite:///./horizon_audit.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Create tables
Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


app = FastAPI(title="AmEx Horizon AI Backend API", version="2.0.0")

# CORS middleware for Next.js frontend on port 3000
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# WebSocket Connection Manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        print(f"[WS] Client connected. Active: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            print(f"[WS] Client disconnected. Active: {len(self.active_connections)}")

    async def broadcast(self, message: dict):
        text_data = json.dumps(message)
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_text(text_data)
            except Exception as e:
                print(f"[WS] Send failed: {e}")
                disconnected.append(connection)
        for conn in disconnected:
            self.disconnect(conn)


manager = ConnectionManager()


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "service": "AmEx Horizon AI Backend",
        "version": "2.0.0",
        "ws_connections": len(manager.active_connections),
    }


@app.post("/api/events/inject")
async def inject_event(req: InjectRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    event_id = f"evt_{uuid.uuid4().hex[:8]}"
    print(f"[API] Injecting event {event_id} → scenario '{req.scenario}'")

    background_tasks.add_task(
        run_disruption_pipeline,
        event_id,
        req.scenario,
        manager.broadcast,
        db,
    )

    return {"event_id": event_id, "scenario": req.scenario, "status": "PROCESSING"}


@app.post("/api/approve-budget")
async def approve_budget(req: ApprovalRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    print(f"[API] Budget approval for {req.event_id}: {req.action}")

    background_tasks.add_task(
        handle_user_approval,
        req.event_id,
        req.action,
        manager.broadcast,
        db,
    )

    return {"event_id": req.event_id, "action": req.action, "status": "processing"}


@app.post("/api/book-hotel")
async def book_hotel(req: HotelBookingRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    print(f"[API] 1-Tap Hotel booking for {req.event_id}: {req.action}")

    background_tasks.add_task(
        handle_hotel_booking,
        req.event_id,
        req.action or "book",
        manager.broadcast,
        db,
    )

    return {"event_id": req.event_id, "action": req.action, "status": "processing"}


@app.post("/api/concierge-reroute")
async def concierge_reroute(req: ConciergeRerouteRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    print(f"[API] Concierge reroute for {req.event_id}: route={req.selected_route}")

    background_tasks.add_task(
        handle_concierge_reroute,
        req.event_id,
        req.selected_route,
        manager.broadcast,
        db,
    )

    return {"event_id": req.event_id, "selected_route": req.selected_route, "status": "processing"}


@app.get("/api/audit-logs")
def get_audit_logs(event_id: str = None, limit: int = 100, db: Session = Depends(get_db)):
    query = db.query(AuditLog)
    if event_id:
        query = query.filter(AuditLog.event_id == event_id)
    logs = query.order_by(AuditLog.id.desc()).limit(limit).all()
    return [
        {
            "id": l.id,
            "event_id": l.event_id,
            "scenario": l.scenario,
            "agent": l.agent,
            "action": l.action,
            "details": l.details,
            "timestamp": l.timestamp.isoformat(),
        }
        for l in logs
    ]


@app.websocket("/ws/agent-stream")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            print(f"[WS Recv]: {data}")
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        print(f"[WS Error]: {e}")
        manager.disconnect(websocket)
