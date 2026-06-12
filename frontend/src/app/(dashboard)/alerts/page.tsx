"use client";

import { useState } from "react";
import { MessageCircle, BellRing, Plus, Save, Phone, Hash } from "lucide-react";

export default function AlertsPage() {
  const [waNumber, setWaNumber] = useState("");
  const [slackWebhook, setSlackWebhook] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    // Mock save to backend
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }, 1000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Alert Routing</h1>
          <p className="mt-1 text-sm text-slate-500">
            Configure how your team is notified of critical security events.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* WhatsApp Configuration */}
        <div className="bg-white shadow-sm shadow-slate-200/50 rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 bg-slate-50 flex items-center">
            <MessageCircle className="h-5 w-5 text-green-500 mr-2" />
            <h3 className="text-lg leading-6 font-medium text-slate-900">WhatsApp Alerts (India)</h3>
            <span className="ml-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              Primary Differentiator
            </span>
          </div>
          <div className="px-6 py-5 space-y-4">
            <p className="text-sm text-slate-500">
              Receive immediate WhatsApp notifications for CRITICAL and HIGH severity events. Perfect for IT teams on the go.
            </p>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                WhatsApp Phone Number
              </label>
              <div className="flex rounded-md shadow-sm">
                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-slate-300 bg-slate-50 text-slate-500 sm:text-sm">
                  +91
                </span>
                <input
                  type="tel"
                  required
                  placeholder="9876543210"
                  className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none border border-slate-300 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  value={waNumber}
                  onChange={(e) => setWaNumber(e.target.value)}
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!waNumber) return alert("Please enter a number first");
                    try {
                      const token = localStorage.getItem("sentinel_token");
                      // Add +91 prefix automatically for the test
                      const phone = `+91${waNumber.replace(/\D/g, '')}`;
                      const res = await fetch("http://127.0.0.1:8000/api/alerts/test", {
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json",
                          "Authorization": `Bearer ${token}`
                        },
                        body: JSON.stringify({ phone_number: phone })
                      });
                      const data = await res.json();
                      if (data.status === "success") {
                        alert("Test alert sent! Check your WhatsApp.");
                      } else {
                        alert("Error: " + JSON.stringify(data));
                      }
                    } catch (err) {
                      console.error(err);
                      alert("Failed to send test alert.");
                    }
                  }}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-r-md text-white bg-green-600 hover:bg-green-700 focus:outline-none"
                >
                  <BellRing className="mr-2 h-4 w-4" /> Send Test Alert
                </button>
              </div>
            </div>
            <div className="flex items-center text-sm text-slate-500">
              <Phone className="h-4 w-4 mr-1 text-slate-400" /> Test alerts will be routed via the Twilio Sandbox.
            </div>
          </div>
        </div>

        {/* Slack Configuration */}
        <div className="bg-white shadow-sm shadow-slate-200/50 rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 bg-slate-50 flex items-center">
            <Hash className="h-5 w-5 text-purple-500 mr-2" />
            <h3 className="text-lg leading-6 font-medium text-slate-900">Slack Webhook</h3>
          </div>
          <div className="px-6 py-5 space-y-4">
            <p className="text-sm text-slate-500">
              Send security event logs directly to a dedicated Slack channel.
            </p>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Webhook URL
              </label>
              <input
                type="url"
                placeholder="https://hooks.slack.com/services/YOUR_WORKSPACE_ID/YOUR_CHANNEL_ID/YOUR_TOKEN"
                className="appearance-none block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                value={slackWebhook}
                onChange={(e) => setSlackWebhook(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end items-center">
          {saved && <span className="text-sm text-emerald-600 font-medium mr-4">Preferences Saved!</span>}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center px-6 py-2.5 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all disabled:opacity-50"
          >
            {saving ? "Saving..." : (
              <>
                <Save className="mr-2 h-4 w-4" /> Save Preferences
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
