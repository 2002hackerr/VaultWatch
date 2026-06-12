import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, ForeignKey, Text, JSON
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from database import Base

def generate_uuid():
    return str(uuid.uuid4())

class Organization(Base):
    __tablename__ = "organizations"
    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String(255), nullable=False)
    domain = Column(String(255))
    plan_tier = Column(String(50), default="FREE")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    owner_id = Column(String)  # Will be populated after owner is created

    users = relationship("User", back_populates="organization")
    servers = relationship("Server", back_populates="organization")

class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=generate_uuid)
    org_id = Column(String, ForeignKey("organizations.id"))
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(255))
    role = Column(String(50), default="VIEWER")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    organization = relationship("Organization", back_populates="users")

class Server(Base):
    __tablename__ = "servers"
    id = Column(String, primary_key=True, default=generate_uuid)
    org_id = Column(String, ForeignKey("organizations.id"))
    name = Column(String(255), nullable=False)
    ip_address = Column(String(45))
    os_type = Column(String(100))
    region = Column(String(100))
    agent_token = Column(String(255), unique=True, nullable=False)
    status = Column(String(50), default="OFFLINE")
    last_seen = Column(DateTime)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    organization = relationship("Organization", back_populates="servers")
    events = relationship("SecurityEvent", back_populates="server")

class SecurityEvent(Base):
    __tablename__ = "security_events"
    id = Column(String, primary_key=True, default=generate_uuid)
    server_id = Column(String, ForeignKey("servers.id"))
    org_id = Column(String, ForeignKey("organizations.id"))
    event_type = Column(String(100))
    severity = Column(String(50))  # CRITICAL, HIGH, MEDIUM, LOW, INFO
    description = Column(Text)
    source_ip = Column(String(45))
    occurred_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    raw_payload = Column(JSON)

    server = relationship("Server", back_populates="events")

class AlertRule(Base):
    __tablename__ = "alert_rules"
    id = Column(String, primary_key=True, default=generate_uuid)
    org_id = Column(String, ForeignKey("organizations.id"))
    rule_type = Column(String(100))
    threshold = Column(String(100))
    notification_channels = Column(JSON)
    is_active = Column(String(10), default="true")
    created_by = Column(String)

class AlertHistory(Base):
    __tablename__ = "alert_history"
    id = Column(String, primary_key=True, default=generate_uuid)
    alert_rule_id = Column(String, ForeignKey("alert_rules.id"))
    triggered_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    resolved_at = Column(DateTime)
    notified_users = Column(JSON)
    status = Column(String(50))
