from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime
import secrets

import models, schemas, auth
from database import engine, get_db

# Create DB Tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="VaultWatch Enterprise API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# ORGANIZATION SETUP (Post-Supabase Signup)
# ==========================================
@app.post("/api/org/setup", response_model=schemas.UserResponse)
def setup_organization(
    company_name: str, 
    full_name: str, 
    current_user: dict = Depends(auth.get_current_user), 
    db: Session = Depends(get_db)
):
    """Called by frontend once after Supabase registration"""
    user_email = current_user.get("email")
    supabase_id = current_user.get("id")
    
    # Check if already setup
    existing = db.query(models.User).filter(models.User.email == user_email).first()
    if existing:
        return existing
        
    # Create Organization
    new_org = models.Organization(
        name=company_name,
        domain=user_email.split("@")[1] if user_email and "@" in user_email else ""
    )
    db.add(new_org)
    db.commit()
    db.refresh(new_org)
    
    # Create User linking to Supabase ID
    new_user = models.User(
        id=supabase_id, # Use Supabase UUID
        email=user_email,
        password_hash="SUPABASE_AUTH", # No longer needed
        full_name=full_name,
        org_id=new_org.id,
        role="OWNER"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Set org owner
    new_org.owner_id = new_user.id
    db.commit()
    
    return new_user

@app.get("/api/auth/me", response_model=schemas.UserResponse)
def read_users_me(current_user: dict = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.id == current_user["id"]).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User profile not found in local DB")
    return db_user

# ==========================================
# SERVER ROUTES
# ==========================================

@app.get("/api/servers", response_model=list[schemas.ServerResponse])
def get_servers(current_user: dict = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.id == current_user["id"]).first()
    return db.query(models.Server).filter(models.Server.org_id == db_user.org_id).all()

@app.post("/api/servers", response_model=schemas.ServerResponse)
def create_server(server: schemas.ServerCreate, current_user: dict = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.id == current_user["id"]).first()
    agent_token = secrets.token_hex(32)
    
    new_server = models.Server(
        org_id=db_user.org_id,
        name=server.name,
        ip_address=server.ip_address,
        os_type=server.os_type,
        region=server.region,
        agent_token=agent_token
    )
    db.add(new_server)
    db.commit()
    db.refresh(new_server)
    return new_server

# ==========================================
# INGEST ROUTES (AGENT)
# ==========================================

def get_server_from_token(token: str, db: Session):
    server = db.query(models.Server).filter(models.Server.agent_token == token).first()
    if not server:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid Agent Token")
    return server

@app.post("/api/ingest/heartbeat")
def ingest_heartbeat(payload: schemas.AgentHeartbeat, token: str, db: Session = Depends(get_db)):
    server = get_server_from_token(token, db)
    server.status = "ONLINE"
    server.last_seen = datetime.now()
    db.commit()
    return {"status": "ok"}

@app.post("/api/ingest/event")
def ingest_event(event: schemas.AgentEvent, token: str, db: Session = Depends(get_db)):
    server = get_server_from_token(token, db)
    
    new_event = models.SecurityEvent(
        server_id=server.id,
        org_id=server.org_id,
        event_type=event.event_type,
        severity=event.severity,
        description=event.description,
        source_ip=event.source_ip,
        raw_payload=event.raw_payload
    )
    db.add(new_event)
    db.commit()
    return {"status": "ingested", "event_id": new_event.id}

# ==========================================
# DASHBOARD READ ROUTES
# ==========================================

@app.get("/api/events")
def get_events(limit: int = 50, current_user: dict = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.id == current_user["id"]).first()
    events = db.query(models.SecurityEvent).filter(
        models.SecurityEvent.org_id == db_user.org_id
    ).order_by(models.SecurityEvent.occurred_at.desc()).limit(limit).all()
    return events

@app.get("/api/dashboard/stats")
def get_dashboard_stats(current_user: dict = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.id == current_user["id"]).first()
    servers = db.query(models.Server).filter(models.Server.org_id == db_user.org_id).all()
    
    total_servers = len(servers)
    online_servers = len([s for s in servers if s.status == "ONLINE"])
    
    critical_events = db.query(models.SecurityEvent).filter(
        models.SecurityEvent.org_id == db_user.org_id,
        models.SecurityEvent.severity == "CRITICAL"
    ).count()

    return {
        "total_servers": total_servers,
        "online_servers": online_servers,
        "critical_events_24h": critical_events,
        "alerts_triggered_7d": 0 # Placeholder
    }

# ==========================================
# ALERTS INTEGRATION
# ==========================================
from pydantic import BaseModel
import os
from twilio.rest import Client

class AlertTestRequest(BaseModel):
    phone_number: str

@app.post("/api/alerts/test")
def test_whatsapp_alert(req: AlertTestRequest, current_user: dict = Depends(auth.get_current_user)):
    # In production, these should be loaded from env vars.
    # For demo, using placeholders or relying on the user's environment.
    account_sid = os.environ.get('TWILIO_ACCOUNT_SID')
    auth_token = os.environ.get('TWILIO_AUTH_TOKEN')
    from_whatsapp_number = 'whatsapp:+14155238886' # Twilio sandbox number
    
    if not account_sid or not auth_token:
        # Fallback to mock if not configured yet, but print a strong warning
        print("WARNING: Twilio credentials not found. Sending simulated success response.")
        return {"status": "success", "message": "Simulated WhatsApp sent. Configure TWILIO_ACCOUNT_SID to send real messages."}
        
    try:
        client = Client(account_sid, auth_token)
        message = client.messages.create(
            body="🚨 *VaultWatch Test Alert*\n\nThis is a test notification from your VaultWatch dashboard. DPDP monitoring is active.",
            from_=from_whatsapp_number,
            to=f"whatsapp:{req.phone_number}"
        )
        return {"status": "success", "message_sid": message.sid}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
