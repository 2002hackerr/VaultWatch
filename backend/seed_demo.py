import os
import uuid
import random
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from database import SessionLocal, engine
import models

def seed_demo_data():
    db = SessionLocal()
    
    # 1. Create a Demo Organization
    demo_org_id = str(uuid.uuid4())
    org = models.Organization(
        id=demo_org_id,
        name="FinPay India Pvt Ltd",
        domain="finpay.in",
        plan_tier="BUSINESS"
    )
    db.add(org)
    
    # 2. Create a Demo User
    demo_user_id = str(uuid.uuid4()) # Mock Supabase ID
    user = models.User(
        id=demo_user_id,
        org_id=demo_org_id,
        email="admin@finpay.in",
        password_hash="MOCK",
        full_name="Rajesh Kumar",
        role="OWNER"
    )
    db.add(user)
    org.owner_id = demo_user_id

    # 3. Create Demo Servers
    server_configs = [
        {"name": "prod-api-mumbai-01", "ip": "13.232.14.5", "os": "Ubuntu 22.04 LTS", "status": "ONLINE"},
        {"name": "prod-api-mumbai-02", "ip": "13.232.14.6", "os": "Ubuntu 22.04 LTS", "status": "ONLINE"},
        {"name": "db-primary-mumbai", "ip": "10.0.1.15", "os": "RedHat Enterprise 8", "status": "ONLINE"},
        {"name": "db-replica-mumbai", "ip": "10.0.1.16", "os": "RedHat Enterprise 8", "status": "ONLINE"},
        {"name": "staging-node-01", "ip": "65.0.21.99", "os": "Ubuntu 20.04", "status": "OFFLINE"},
        {"name": "redis-cache-01", "ip": "10.0.2.5", "os": "Debian 11", "status": "ONLINE"},
        {"name": "worker-queue-mumbai", "ip": "13.232.14.22", "os": "Ubuntu 22.04 LTS", "status": "ONLINE"},
    ]

    servers = []
    for cfg in server_configs:
        srv = models.Server(
            id=str(uuid.uuid4()),
            org_id=demo_org_id,
            name=cfg["name"],
            ip_address=cfg["ip"],
            os_type=cfg["os"],
            region="ap-south-1 (Mumbai)",
            agent_token=str(uuid.uuid4().hex),
            status=cfg["status"],
            last_seen=datetime.now(timezone.utc) - timedelta(minutes=random.randint(0, 5)) if cfg["status"] == "ONLINE" else datetime.now(timezone.utc) - timedelta(days=2)
        )
        db.add(srv)
        servers.append(srv)
    
    db.commit()

    # 4. Create Demo Security Events
    event_templates = [
        ("CRITICAL", "Unauthorized SSH Key Added", "A new SSH key was added to /root/.ssh/authorized_keys on db-primary-mumbai."),
        ("CRITICAL", "Database Port Exposed", "Port 5432 is exposed to public IP 0.0.0.0/0 (DPDP Violation risk)."),
        ("HIGH", "Multiple Failed Logins", "15 failed SSH attempts from IP 45.33.2.11."),
        ("HIGH", "Kernel Panic Recovery", "Server recovered from an unexpected kernel panic."),
        ("MEDIUM", "High CPU Utilization", "CPU sustained > 95% for 15 minutes."),
        ("MEDIUM", "UFW Firewall Disabled", "Uncomplicated Firewall status changed to inactive."),
        ("LOW", "Package Updates Available", "14 security updates are available for installation."),
        ("INFO", "Agent Restarted", "VaultWatch agent daemon restarted successfully."),
        ("INFO", "Routine Backup Completed", "Database backup completed and transferred to S3."),
    ]

    for _ in range(45): # Generate 45 events
        template = random.choice(event_templates)
        server = random.choice(servers)
        
        # DPDP specific mapping logic
        payload = {}
        if "Port Exposed" in template[1]:
            payload = {"dpdp_violation_risk": True, "clause": "Security Safeguards (Sec 8.4)", "port": 5432}
        elif "SSH Key" in template[1]:
            payload = {"dpdp_violation_risk": True, "clause": "Access Control (Sec 8.1)", "user": "root"}

        evt = models.SecurityEvent(
            id=str(uuid.uuid4()),
            server_id=server.id,
            org_id=demo_org_id,
            event_type=template[1],
            severity=template[0],
            description=template[2],
            source_ip=f"10.0.{random.randint(1,5)}.{random.randint(1,250)}",
            occurred_at=datetime.now(timezone.utc) - timedelta(hours=random.randint(0, 168)), # Past 7 days
            raw_payload=payload
        )
        db.add(evt)
    
    db.commit()
    print("✅ Demo Data Seeded Successfully!")
    print(f"Mock Login Email: {user.email}")
    print(f"Mock Org ID: {demo_org_id}")

if __name__ == "__main__":
    seed_demo_data()
