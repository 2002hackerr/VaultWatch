from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any
from datetime import datetime

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    company_name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    role: str
    org_id: str

    class Config:
        from_attributes = True

class ServerCreate(BaseModel):
    name: str
    ip_address: Optional[str] = None
    os_type: Optional[str] = None
    region: Optional[str] = None

class ServerResponse(BaseModel):
    id: str
    name: str
    ip_address: Optional[str] = None
    os_type: Optional[str] = None
    region: Optional[str] = None
    agent_token: str
    status: str
    last_seen: Optional[datetime] = None

    class Config:
        from_attributes = True

class AgentHeartbeat(BaseModel):
    cpu_percent: float
    memory_percent: float
    disk_percent: float
    os_info: str
    uptime_seconds: int

class AgentEvent(BaseModel):
    event_type: str
    severity: str
    description: str
    source_ip: Optional[str] = None
    raw_payload: Optional[dict] = None
