# VaultWatch Agent

The VaultWatch Agent is a lightweight, open-source Python daemon designed to provide DPDP-compliant telemetry without compromising enterprise security. 

It is designed with **Minimal Permissions** and **Auditable Trust** at its core.

## Data Manifest (What We Collect)

VaultWatch strictly limits telemetry to essential infrastructure health and high-level security events. 

### Data We Collect
*   **System Health**: CPU utilization (%), Memory usage (%), Disk capacity (%).
*   **Network Posture**: List of currently open ports (to detect unauthorized exposed services).
*   **Log Activity**: Only specific `syslog` or `/var/log/auth.log` lines matching failed SSH attempts or critical kernel panics.

### Data We NEVER Collect ❌
*   File contents or user documents.
*   Database contents or connection strings.
*   User keystrokes or terminal history.
*   Passwords, API keys, or environment variables.

### Transit & Security
All telemetry data is encrypted in transit using **TLS 1.3** and sent exclusively to `api.vaultwatch.io` (hosted in ISO-27001 certified Indian data centers).

### Permissions
The agent runs under a dedicated, unprivileged system user (`vaultwatch-agent`). It **does not run as root**.

## Installation

Run the following command on your target server. It will create the unprivileged user, install the daemon, and start the systemd service.

```bash
curl -fsSL https://install.vaultwatch.io | bash -s -- --token YOUR_SERVER_TOKEN
```

## Uninstallation

To completely remove the agent and all associated files:

```bash
sudo systemctl stop vaultwatch-agent
sudo systemctl disable vaultwatch-agent
sudo rm -rf /opt/vaultwatch
sudo userdel vaultwatch-agent
sudo rm /etc/systemd/system/vaultwatch-agent.service
```

## License
MIT License. Every line of this agent is fully open-source and auditable.
