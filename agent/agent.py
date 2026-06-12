import os
import sys
import time
import json
import platform
import psutil
import urllib.request
import urllib.error

CONFIG_FILE = "agent.config.json"

def load_config():
    if not os.path.exists(CONFIG_FILE):
        print(f"Error: {CONFIG_FILE} not found. Please run the install script.")
        sys.exit(1)
    with open(CONFIG_FILE, "r") as f:
        return json.load(f)

def get_system_stats():
    return {
        "cpu_percent": psutil.cpu_percent(interval=1),
        "memory_percent": psutil.virtual_memory().percent,
        "disk_percent": psutil.disk_usage('/').percent,
        "os_info": platform.platform(),
        "uptime_seconds": int(time.time() - psutil.boot_time())
    }

def send_heartbeat(config):
    url = f"{config['api_endpoint']}/api/ingest/heartbeat?token={config['server_token']}"
    stats = get_system_stats()
    data = json.dumps(stats).encode('utf-8')
    req = urllib.request.Request(url, data=data, method="POST")
    req.add_header('Content-Type', 'application/json')
    
    try:
        with urllib.request.urlopen(req) as response:
            if response.status == 200:
                print(f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] Heartbeat sent successfully.")
    except urllib.error.URLError as e:
        print(f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] Connection Error: {e}")

def main():
    print("Starting SentinelNode Agent Daemon...")
    config = load_config()
    
    while True:
        try:
            send_heartbeat(config)
        except Exception as e:
            print(f"Unexpected error: {e}")
        
        # Sleep for 60 seconds before next heartbeat
        time.sleep(60)

if __name__ == "__main__":
    main()
