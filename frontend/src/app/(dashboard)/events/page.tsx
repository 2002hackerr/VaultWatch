"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Activity, AlertOctagon, ShieldAlert, AlertTriangle, Info, Terminal } from "lucide-react";

interface SecurityEvent {
  id: string;
  server_id: string;
  event_type: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "INFO";
  description: string;
  occurred_at: string;
}

const SeverityIcon = ({ severity }: { severity: string }) => {
  switch (severity) {
    case "CRITICAL": return <AlertOctagon className="h-5 w-5 text-red-600" />;
    case "HIGH": return <ShieldAlert className="h-5 w-5 text-orange-500" />;
    case "MEDIUM": return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
    case "LOW": return <Info className="h-5 w-5 text-blue-400" />;
    default: return <Terminal className="h-5 w-5 text-slate-400" />;
  }
};

const SeverityBadge = ({ severity }: { severity: string }) => {
  const colors = {
    CRITICAL: "bg-red-100 text-red-800",
    HIGH: "bg-orange-100 text-orange-800",
    MEDIUM: "bg-yellow-100 text-yellow-800",
    LOW: "bg-blue-100 text-blue-800",
    INFO: "bg-slate-100 text-slate-800",
  };
  // @ts-ignore
  const color = colors[severity] || colors.INFO;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${color}`}>
      {severity}
    </span>
  );
};

export default function EventsPage() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const token = localStorage.getItem("sentinel_token");
        const res = await axios.get("http://127.0.0.1:8000/api/events?limit=100", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setEvents(res.data);
      } catch (error) {
        console.error("Failed to fetch events", error);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  return (
    <div className="space-y-6">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Security Events</h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time telemetry and aggregated logs across all agents.
          </p>
        </div>
      </div>

      <div className="bg-white shadow-sm shadow-slate-200/50 rounded-xl border border-slate-200 overflow-hidden">
        <ul className="divide-y divide-slate-200">
          {loading ? (
            <li className="px-6 py-12 text-center text-slate-500">Loading events...</li>
          ) : events.length === 0 ? (
            <li className="px-6 py-12 text-center text-slate-500 flex flex-col items-center">
              <Activity className="h-10 w-10 text-slate-300 mb-3" />
              <p>No security events detected.</p>
              <p className="text-sm">Install an agent on your servers to start receiving telemetry.</p>
            </li>
          ) : (
            events.map((event) => (
              <li key={event.id} className="hover:bg-slate-50 transition-colors px-6 py-4">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <SeverityIcon severity={event.severity} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {event.event_type}
                    </p>
                    <p className="text-sm text-slate-500 truncate">
                      {event.description}
                    </p>
                  </div>
                  <div className="flex-shrink-0 flex flex-col items-end space-y-2">
                    <SeverityBadge severity={event.severity} />
                    <p className="text-xs text-slate-400">
                      {new Date(event.occurred_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
