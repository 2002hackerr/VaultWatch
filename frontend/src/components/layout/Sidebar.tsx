"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { 
  ShieldCheck, 
  LayoutDashboard, 
  Server, 
  Activity, 
  BellRing, 
  FileBarChart, 
  Settings,
  LogOut
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  const { logout, user } = useAuth();

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Servers", href: "/servers", icon: Server },
    { name: "Events", href: "/events", icon: Activity },
    { name: "Alerts", href: "/alerts", icon: BellRing },
    { name: "Reports", href: "/reports", icon: FileBarChart },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  return (
    <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-slate-900 border-r border-slate-800">
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center h-16 flex-shrink-0 px-4 bg-slate-900 border-b border-slate-800">
          <ShieldCheck className="h-8 w-8 text-blue-500" />
          <span className="ml-2 text-xl font-bold text-white tracking-tight">SentinelNode</span>
        </div>
        <div className="flex-1 flex flex-col overflow-y-auto">
          <nav className="flex-1 px-3 py-4 space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`
                    group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all
                    ${isActive 
                      ? 'bg-blue-600 text-white shadow-sm' 
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }
                  `}
                >
                  <item.icon
                    className={`
                      mr-3 flex-shrink-0 h-5 w-5 transition-colors
                      ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}
                    `}
                  />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex-shrink-0 flex flex-col border-t border-slate-800 p-4">
          <div className="flex items-center mb-4">
            <div className="flex-shrink-0">
              <div className="h-9 w-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-bold border border-slate-700">
                {user?.full_name?.charAt(0) || "U"}
              </div>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-white">{user?.full_name}</p>
              <p className="text-xs font-medium text-slate-400 truncate w-36">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center w-full px-3 py-2 text-sm font-medium text-slate-400 rounded-lg hover:bg-slate-800 hover:text-white transition-all"
          >
            <LogOut className="mr-3 h-5 w-5 text-slate-500" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
