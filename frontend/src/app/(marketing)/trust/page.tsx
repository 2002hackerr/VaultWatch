import { ShieldCheck, Server, Lock, Github, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function TrustPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <ShieldCheck className="h-8 w-8 text-blue-600" />
              <span className="ml-2 text-xl font-bold text-slate-900">VaultWatch</span>
            </div>
            <div className="flex space-x-4">
              <Link href="/login" className="text-sm font-medium text-slate-500 hover:text-slate-900">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight sm:text-5xl">
            Built on Auditable Trust
          </h1>
          <p className="mt-4 text-xl text-slate-500 max-w-2xl mx-auto">
            VaultWatch is designed from the ground up to provide critical telemetry without compromising your enterprise security. We know trust is earned, not assumed.
          </p>
        </div>

        {/* Data Manifest Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-12">
          <div className="px-8 py-6 border-b border-slate-200 bg-slate-50">
            <h2 className="text-2xl font-bold text-slate-900 flex items-center">
              <Server className="h-6 w-6 text-blue-600 mr-3" />
              The Data Manifest
            </h2>
          </div>
          <div className="p-8">
            <p className="text-slate-600 mb-6">
              Our agent strictly limits telemetry to essential infrastructure health and high-level security events to monitor DPDP Act compliance.
            </p>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-semibold text-emerald-700 flex items-center mb-4">
                  <CheckCircle2 className="h-5 w-5 mr-2" /> What We Collect
                </h3>
                <ul className="space-y-3 text-slate-600">
                  <li className="flex items-start"><span className="mr-2">•</span> System Health (CPU, Memory, Disk %)</li>
                  <li className="flex items-start"><span className="mr-2">•</span> Network Posture (List of open ports)</li>
                  <li className="flex items-start"><span className="mr-2">•</span> High-level Auth Logs (Failed SSH attempts)</li>
                </ul>
              </div>
              <div className="bg-red-50 p-6 rounded-xl border border-red-100">
                <h3 className="text-lg font-semibold text-red-700 mb-4">What We NEVER Collect</h3>
                <ul className="space-y-3 text-red-600/80 font-medium">
                  <li className="flex items-start">✕ File contents or user documents</li>
                  <li className="flex items-start">✕ Database contents or connection strings</li>
                  <li className="flex items-start">✕ User keystrokes or terminal history</li>
                  <li className="flex items-start">✕ Passwords, API keys, or environment variables</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Open Source Agent */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-12">
          <div className="p-8 md:flex items-center justify-between">
            <div className="mb-6 md:mb-0 md:mr-8">
              <h2 className="text-2xl font-bold text-slate-900 flex items-center mb-4">
                <Github className="h-6 w-6 text-slate-900 mr-3" />
                100% Open-Source Agent
              </h2>
              <p className="text-slate-600">
                Every line of code that runs on your servers is public under the MIT License. Your security team can audit the agent directly on GitHub before installing anything. Furthermore, the agent is configured to run entirely unprivileged.
              </p>
            </div>
            <a 
              href="https://github.com/VaultWatch/agent" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-6 py-3 border border-slate-300 shadow-sm text-base font-medium rounded-lg text-slate-700 bg-white hover:bg-slate-50 transition-colors shrink-0"
            >
              Audit the Source Code
            </a>
          </div>
        </div>

        {/* DPDP & Infrastructure */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <div className="bg-blue-100 w-12 h-12 rounded-xl flex items-center justify-center mb-6">
              <Lock className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">Indian Data Centers</h3>
            <p className="text-slate-600">
              To ensure compliance with local data localization mandates, all VaultWatch telemetry is processed and stored exclusively in ISO-27001 certified AWS `ap-south-1` (Mumbai) facilities.
            </p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <div className="bg-emerald-100 w-12 h-12 rounded-xl flex items-center justify-center mb-6">
              <ShieldCheck className="h-6 w-6 text-emerald-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">DPDP Act 2023 Commitment</h3>
            <p className="text-slate-600">
              We align our entire architecture with the Digital Personal Data Protection Act. We practice strict data minimization, retaining logs for exactly 90 days before secure cryptographic destruction.
            </p>
          </div>
        </div>

      </main>
    </div>
  );
}
