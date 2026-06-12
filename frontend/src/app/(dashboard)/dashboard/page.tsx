"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Server, Activity, AlertTriangle, ShieldCheck, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";

export default function DashboardPage() {
  const [stats, setStats] = useState({
    total_servers: 0,
    online_servers: 0,
    critical_events_24h: 0,
    alerts_triggered_7d: 0,
  });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("sentinel_token");
        const res = await axios.get("http://127.0.0.1:8000/api/dashboard/stats", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(res.data);
      } catch (error) {
        console.error("Failed to fetch dashboard stats", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Overview</h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome back, {user?.full_name?.split(" ")[0]}. Here's what's happening with your infrastructure today.
          </p>
        </div>
        <div>
          <Link href="/servers" className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition-colors">
            Manage Servers
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white overflow-hidden shadow-sm rounded-xl border border-slate-200 animate-pulse h-32"></div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* DPDP Risk Score Widget */}
          <div className="bg-white overflow-hidden shadow-sm shadow-slate-200/50 rounded-xl border border-slate-200">
            <div className="px-6 py-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h3 className="text-lg leading-6 font-medium text-slate-900 flex items-center">
                <ShieldCheck className="h-5 w-5 text-blue-600 mr-2" />
                Executive Summary: DPDP Compliance Risk
              </h3>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500 mb-1">Current Risk Score</p>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-5xl font-extrabold text-slate-900">67</span>
                    <span className="text-xl font-medium text-slate-500">/ 100</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                    Moderate Risk
                  </span>
                  <p className="mt-2 text-sm text-slate-500">Based on 12 statutory obligations</p>
                </div>
              </div>
              
              {/* Color Banding Bar */}
              <div className="mt-6 relative w-full h-4 bg-slate-100 rounded-full overflow-hidden flex">
                <div className="h-full bg-red-500" style={{ width: '30%' }}></div>
                <div className="h-full bg-yellow-400" style={{ width: '37%' }}></div>
                <div className="h-full bg-emerald-500" style={{ width: '33%' }}></div>
                
                {/* Marker at 67% */}
                <div className="absolute top-0 bottom-0 w-1 bg-slate-900 z-10" style={{ left: '67%' }}></div>
              </div>
              <div className="mt-2 flex justify-between text-xs text-slate-500 font-medium px-1">
                <span>Critical (0-30)</span>
                <span>Moderate (31-70)</span>
                <span>Compliant (71-100)</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-white overflow-hidden shadow-sm shadow-slate-200/50 rounded-xl border border-slate-200 p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-blue-100 rounded-lg p-3">
                <Server className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-slate-500 truncate">Total Servers</dt>
                  <dd className="flex items-baseline">
                    <div className="text-2xl font-semibold text-slate-900">{stats.total_servers}</div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow-sm shadow-slate-200/50 rounded-xl border border-slate-200 p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-emerald-100 rounded-lg p-3">
                <Activity className="h-6 w-6 text-emerald-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-slate-500 truncate">Online Nodes</dt>
                  <dd className="flex items-baseline">
                    <div className="text-2xl font-semibold text-slate-900">{stats.online_servers}</div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow-sm shadow-slate-200/50 rounded-xl border border-slate-200 p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-red-100 rounded-lg p-3">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-slate-500 truncate">Critical Events (24h)</dt>
                  <dd className="flex items-baseline">
                    <div className="text-2xl font-semibold text-slate-900">{stats.critical_events_24h}</div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow-sm shadow-slate-200/50 rounded-xl border border-slate-200 p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-purple-100 rounded-lg p-3">
                <ShieldCheck className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-slate-500 truncate">Alerts Triggered (7d)</dt>
                  <dd className="flex items-baseline">
                    <div className="text-2xl font-semibold text-slate-900">{stats.alerts_triggered_7d}</div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
        </div>
      )}

      {/* Placeholder for Recent Activity Feed */}
      <div className="bg-white shadow-sm shadow-slate-200/50 rounded-xl border border-slate-200">
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-lg leading-6 font-medium text-slate-900">Recent Security Events</h3>
          <Link href="/events" className="text-sm font-medium text-blue-600 hover:text-blue-500 flex items-center">
            View all <ArrowUpRight className="ml-1 h-4 w-4" />
          </Link>
        </div>
        <div className="p-6 text-center text-slate-500 py-12">
          Navigate to the Events tab to see a detailed log of all security telemetry.
        </div>
      </div>
    </div>
  );
}
