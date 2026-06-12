"use client";

import { CheckCircle2, AlertTriangle, XCircle, FileText, Download } from "lucide-react";
import { generateCompliancePDF } from "@/lib/pdfExport";

export default function ReportsPage() {
  const complianceItems = [
    {
      id: 1,
      clause: "Sec 4: Notice and Consent",
      requirement: "Data Principal must be given itemized notice of data processing.",
      check: "Application logs verify consent mechanism is active on all exposed ports.",
      status: "PASS"
    },
    {
      id: 2,
      clause: "Sec 6: Data Minimization",
      requirement: "Personal data must be processed only for the specified purpose.",
      check: "Log retention policy is strictly enforced to 90 days. No long-term unstructured data dumps detected on /var/log.",
      status: "PASS"
    },
    {
      id: 3,
      clause: "Sec 8.1: Access Control",
      requirement: "Reasonable security safeguards to prevent data breaches.",
      check: "Zero unauthorized SSH keys found in /root/.ssh/authorized_keys.",
      status: "PASS"
    },
    {
      id: 4,
      clause: "Sec 8.4: Security Safeguards",
      requirement: "Protection of personal data in transit and at rest.",
      check: "Warning: Port 80 (HTTP) found exposed on staging-node-01. Recommend TLS 1.3 enforcement.",
      status: "WARNING"
    },
    {
      id: 5,
      clause: "Sec 9: Personal Data Breach Reporting",
      requirement: "Intimation of data breaches to the Data Protection Board.",
      check: "No critical data exfiltration events detected in the last 30 days.",
      status: "PASS"
    },
    {
      id: 6,
      clause: "Sec 12: Right to Erasure",
      requirement: "Provide mechanism to securely delete user data.",
      check: "Database deletion scripts executed successfully 14 times this month.",
      status: "PASS"
    }
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">DPDP Act 2023 Compliance</h1>
          <p className="mt-1 text-sm text-slate-500">
            Automated verification of the Digital Personal Data Protection Act obligations against your telemetry data.
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button 
            onClick={() => generateCompliancePDF("FinPay India Pvt Ltd", 67, complianceItems)}
            className="inline-flex items-center px-4 py-2 border border-slate-300 shadow-sm text-sm font-medium rounded-lg text-slate-700 bg-white hover:bg-slate-50 focus:outline-none transition-colors"
          >
            <Download className="-ml-1 mr-2 h-4 w-4 text-slate-500" />
            Export Audit PDF
          </button>
        </div>
      </div>

      <div className="bg-white shadow-sm shadow-slate-200/50 rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center">
            <FileText className="h-5 w-5 text-blue-500 mr-2" />
            <h3 className="text-lg leading-6 font-medium text-slate-900">Compliance Audit Report</h3>
          </div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
            Status: Action Required
          </span>
        </div>
        
        <ul className="divide-y divide-slate-200">
          {complianceItems.map((item) => (
            <li key={item.id} className="p-6 hover:bg-slate-50 transition-colors">
              <div className="flex items-start">
                <div className="flex-shrink-0 mt-0.5">
                  {item.status === "PASS" && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
                  {item.status === "WARNING" && <AlertTriangle className="h-5 w-5 text-yellow-500" />}
                  {item.status === "FAIL" && <XCircle className="h-5 w-5 text-red-500" />}
                </div>
                <div className="ml-4 flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-slate-900">{item.clause}</h4>
                    <span className={`text-xs font-medium px-2 py-1 rounded-md ${
                      item.status === "PASS" ? "bg-emerald-50 text-emerald-700" :
                      item.status === "WARNING" ? "bg-yellow-50 text-yellow-700" :
                      "bg-red-50 text-red-700"
                    }`}>
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{item.requirement}</p>
                  
                  <div className={`mt-3 p-3 rounded-lg border text-sm ${
                    item.status === "PASS" ? "bg-emerald-50/50 border-emerald-100 text-emerald-800" :
                    item.status === "WARNING" ? "bg-yellow-50/50 border-yellow-100 text-yellow-800" :
                    "bg-red-50/50 border-red-100 text-red-800"
                  }`}>
                    <strong>VaultWatch Verification:</strong> {item.check}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
