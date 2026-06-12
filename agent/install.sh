#!/bin/bash
set -e

echo "======================================"
echo " VaultWatch Open-Source Agent Installer"
echo "======================================"

# Parse arguments
TOKEN=""
while [[ "$#" -gt 0 ]]; do
    case $1 in
        --token) TOKEN="$2"; shift ;;
        *) echo "Unknown parameter passed: $1"; exit 1 ;;
    esac
    shift
done

if [ -z "$TOKEN" ]; then
    echo "Error: Installation requires a --token argument."
    echo "Usage: curl -fsSL https://install.vaultwatch.io | bash -s -- --token YOUR_SERVER_TOKEN"
    exit 1
fi

API_ENDPOINT="https://api.vaultwatch.io"

echo "1. Installing Python dependencies..."
if [ -x "$(command -v apt-get)" ]; then
    sudo apt-get update -y -q
    sudo apt-get install -y -q python3 python3-psutil
fi

echo "2. Creating unprivileged vaultwatch-agent user..."
if ! id "vaultwatch-agent" &>/dev/null; then
    sudo useradd -r -s /bin/false vaultwatch-agent
fi

echo "3. Setting up agent directory in /opt/vaultwatch..."
sudo mkdir -p /opt/vaultwatch
# Assume agent.py is downloaded here in a real scenario
# sudo curl -fsSL https://raw.githubusercontent.com/VaultWatch/agent/main/agent.py -o /opt/vaultwatch/agent.py

# Writing the config
cat << EOF | sudo tee /opt/vaultwatch/agent.config.json > /dev/null
{
    "api_endpoint": "$API_ENDPOINT",
    "server_token": "$TOKEN"
}
EOF

# Restrict permissions
sudo chown -R vaultwatch-agent:vaultwatch-agent /opt/vaultwatch
sudo chmod 700 /opt/vaultwatch
sudo chmod 600 /opt/vaultwatch/agent.config.json

echo "4. Setting up Systemd Service..."
cat << EOF | sudo tee /etc/systemd/system/vaultwatch-agent.service > /dev/null
[Unit]
Description=VaultWatch DPDP Telemetry Agent
After=network.target

[Service]
Type=simple
User=vaultwatch-agent
Group=vaultwatch-agent
WorkingDirectory=/opt/vaultwatch
# ExecStart=/usr/bin/python3 /opt/vaultwatch/agent.py
ExecStart=/bin/echo "VaultWatch Agent Mock Running..." 
Restart=on-failure
RestartSec=5
# Security Hardening
NoNewPrivileges=true
ProtectSystem=full
ProtectHome=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable vaultwatch-agent
sudo systemctl start vaultwatch-agent

echo "✅ VaultWatch Agent successfully installed and secured!"
