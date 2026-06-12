"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Server, Plus, Terminal, CheckCircle2, XCircle } from "lucide-react";

interface ServerData {
  id: string;
  name: string;
  ip_address: string;
  os_type: string;
  region: string;
  status: string;
  agent_token: string;
  last_seen: string | null;
}

export default function ServersPage() {
  const [servers, setServers] = useState<ServerData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newServerName, setNewServerName] = useState("");
  const [installCmd, setInstallCmd] = useState("");

  const fetchServers = async () => {
    try {
      const token = localStorage.getItem("sentinel_token");
      const res = await axios.get("http://127.0.0.1:8000/api/servers", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setServers(res.data);
    } catch (error) {
      console.error("Failed to fetch servers", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServers();
  }, []);

  const handleCreateServer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("sentinel_token");
      const res = await axios.post("http://127.0.0.1:8000/api/servers", {
        name: newServerName,
        os_type: "Linux",
        region: "us-east-1"
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const newServer = res.data;
      setInstallCmd(`curl -sSL http://127.0.0.1:8000/install.sh | bash -s http://127.0.0.1:8000 ${newServer.agent_token}`);
      fetchServers();
      setNewServerName("");
    } catch (error) {
      console.error("Failed to create server", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Servers</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your infrastructure nodes and agent deployments.
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button
            onClick={() => { setShowAddModal(true); setInstallCmd(""); }}
            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none transition-colors"
          >
            <Plus className="-ml-1 mr-2 h-5 w-5" />
            Add Server
          </button>
        </div>
      </div>

      {showAddModal && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm shadow-slate-200/50 mb-6">
          <h3 className="text-lg font-medium text-slate-900 mb-4">Deploy New Agent</h3>
          {!installCmd ? (
            <form onSubmit={handleCreateServer} className="flex gap-4">
              <input
                type="text"
                required
                placeholder="Server Name (e.g. prod-db-01)"
                className="flex-1 appearance-none block px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                value={newServerName}
                onChange={(e) => setNewServerName(e.target.value)}
              />
              <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 text-sm font-medium">
                Generate Token
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-slate-900 rounded-lg border border-slate-800">
                <div className="flex items-center text-slate-400 mb-2 text-sm">
                  <Terminal className="h-4 w-4 mr-2" />
                  Run this command on your Linux server:
                </div>
                <code className="text-emerald-400 text-sm break-all font-mono">
                  {installCmd}
                </code>
              </div>
              <button onClick={() => setShowAddModal(false)} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 text-sm font-medium">
                Done
              </button>
            </div>
          )}
        </div>
      )}

      <div className="bg-white shadow-sm shadow-slate-200/50 rounded-xl border border-slate-200 overflow-hidden">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Server Name</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">OS & Region</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Last Seen</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {loading ? (
              <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-500">Loading servers...</td></tr>
            ) : servers.length === 0 ? (
              <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-500">No servers found. Add one to get started.</td></tr>
            ) : (
              servers.map((server) => (
                <tr key={server.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Server className="h-5 w-5 text-slate-400 mr-3" />
                      <div className="text-sm font-medium text-slate-900">{server.name}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {server.status === "ONLINE" ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                        <CheckCircle2 className="mr-1 h-3 w-3" /> Online
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                        <XCircle className="mr-1 h-3 w-3" /> Offline
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {server.os_type || "Unknown"} &middot; {server.region || "Unknown"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {server.last_seen ? new Date(server.last_seen).toLocaleString() : "Never"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
