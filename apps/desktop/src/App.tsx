import { HashRouter, Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ping } from "./lib/ipc";
import { useUiStore } from "./store";
import DashboardPage from "./pages/DashboardPage";
import SkillsPage from "./pages/SkillsPage";
import HistoryPage from "./pages/HistoryPage";
import BillingPage from "./pages/BillingPage";
import SettingsPage from "./pages/SettingsPage";
import PopupsPage from "./pages/PopupsPage";
import {
  LayoutDashboard, Zap, History, Settings,
  CreditCard, Store, Users, HelpCircle, Bell, ChevronRight,
  Shield, Terminal
} from "lucide-react";
import { useState } from "react";

function NavigationSidebar() {
  const location = useLocation();
  const [privacyMode, setPrivacyMode] = useState(false);
  const { isSuccess } = useQuery({
    queryKey: ["ping"],
    queryFn: ping,
    refetchInterval: false,
  });

  const menuUmum = [
    { icon: LayoutDashboard, label: "Dashboard", to: "/dashboard" },
    { icon: Zap,             label: "Skills", to: "/skills" },
    { icon: History,         label: "History", to: "/history" },
    { icon: Terminal,        label: "Popup Gallery", to: "/popups" },
    { icon: Settings,        label: "Settings", to: "/settings" },
  ];

  const menuAkun = [
    { icon: CreditCard, label: "Billing & Tokens", to: "/billing" },
    { icon: Store,      label: "Marketplace", to: "#", badge: "Soon" },
    { icon: Users,      label: "Team (Workspace)", to: "#", badge: "Soon" },
  ];

  return (
    <aside className="flex h-full w-[240px] shrink-0 flex-col bg-[rgba(28,28,30,0.95)] border-r border-[rgba(84,84,88,0.35)] select-none">
      {/* App Branding */}
      <div className="flex items-center gap-2.5 px-4 pt-5 pb-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0A84FF] shadow-md-apple text-white">
          <Zap size={16} fill="white" />
        </div>
        <div>
          <p className="text-subheadline font-semibold text-white">Jack</p>
          <p className="text-caption-2 text-[rgba(235,235,245,0.30)]">AI Text Assistant</p>
        </div>
      </div>

      <div className="h-[1px] bg-[rgba(84,84,88,0.35)] mx-3 mb-2" />

      {/* Nav List */}
      <div className="flex-1 overflow-y-auto px-2 py-1 space-y-4">
        <div>
          <p className="px-3 text-caption-2 font-semibold text-[rgba(235,235,245,0.30)] uppercase tracking-wider mb-1">Umum</p>
          <nav className="space-y-0.5">
            {menuUmum.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={[
                    "flex items-center gap-2.5 rounded-[10px] px-3 py-[7px] text-subheadline transition-colors cursor-default",
                    isActive
                      ? "bg-[#0A84FF] text-white font-medium shadow-sm-apple"
                      : "text-[rgba(235,235,245,0.60)] hover:bg-[rgba(120,120,128,0.18)] hover:text-white"
                  ].join(" ")}
                >
                  <item.icon size={16} className="shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div>
          <p className="px-3 text-caption-2 font-semibold text-[rgba(235,235,245,0.30)] uppercase tracking-wider mb-1">Akun</p>
          <nav className="space-y-0.5">
            {menuAkun.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={[
                    "flex items-center gap-2.5 rounded-[10px] px-3 py-[7px] text-subheadline transition-colors cursor-default",
                    isActive
                      ? "bg-[#0A84FF] text-white font-medium"
                      : "text-[rgba(235,235,245,0.60)] hover:bg-[rgba(120,120,128,0.18)] hover:text-white"
                  ].join(" ")}
                >
                  <item.icon size={16} className="shrink-0" />
                  <span className="flex-1 text-left truncate">{item.label}</span>
                  {item.badge && (
                    <span className="rounded-md bg-[rgba(120,120,128,0.24)] px-1.5 py-0.5 text-caption-2 text-[rgba(235,235,245,0.30)]">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="h-[1px] bg-[rgba(84,84,88,0.35)] mx-3" />

      {/* Support & Privacy Toggle */}
      <div className="px-2 py-2 space-y-1">
        <button className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-[7px] text-subheadline text-[rgba(235,235,245,0.60)] hover:bg-[rgba(120,120,128,0.18)] hover:text-white transition-colors cursor-default">
          <Bell size={16} className="shrink-0" />
          <span>What's New</span>
        </button>
        <button className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-[7px] text-subheadline text-[rgba(235,235,245,0.60)] hover:bg-[rgba(120,120,128,0.18)] hover:text-white transition-colors cursor-default">
          <HelpCircle size={16} className="shrink-0" />
          <span>Help & Support</span>
        </button>
        <div className="flex items-center justify-between rounded-[10px] px-3 py-[7px] text-subheadline text-[rgba(235,235,245,0.60)]">
          <div className="flex items-center gap-2.5">
            <Shield size={16} className="shrink-0" />
            <span>Local Mode</span>
          </div>
          <input
            type="checkbox"
            checked={privacyMode}
            onChange={(e) => setPrivacyMode(e.target.checked)}
            className="rounded bg-white/5 border-white/10"
          />
        </div>
      </div>

      {/* User Profile Section */}
      <div className="border-t border-[rgba(84,84,88,0.35)] px-3 py-3 bg-[rgba(0,0,0,0.15)]">
        <div className="flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 hover:bg-[rgba(120,120,128,0.08)] transition-colors">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0A84FF] to-[#5E5CE6] text-white text-caption-1 font-bold">
            RN
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p className="text-caption-1 font-semibold text-white truncate">Rina Nuraini</p>
            <p className="text-caption-2 text-[rgba(235,235,245,0.30)] truncate">rina@example.com</p>
          </div>
          <ChevronRight size={12} className="text-[rgba(235,235,245,0.30)]" />
        </div>
        
        <div className="mt-2.5 flex items-center justify-between px-2 text-caption-2 text-[rgba(235,235,245,0.40)]">
          <div className="flex items-center gap-1.5">
            <span className={`h-1.5 w-1.5 rounded-full ${isSuccess ? "bg-[#30D158]" : "bg-[#FF453A]"}`} />
            <span>{isSuccess ? "Jack is ready" : "Offline"} · v1.0.0</span>
          </div>
          <span className="text-[rgba(235,235,245,0.30)]">26°C Cerah</span>
        </div>
      </div>
    </aside>
  );
}

function MainAppLayout() {
  const processing = useUiStore((s) => s.processing);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0A0A0C] text-white">
      <NavigationSidebar />

      <main className="flex-1 overflow-auto flex flex-col bg-[#0A0A0C]">
        {processing && (
          <div className="flex items-center gap-2 border-b border-[rgba(84,84,88,0.35)] px-4 py-1.5 bg-[#0A84FF]/10">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0A84FF] animate-pulse" />
            <span className="text-caption-1 text-[#0A84FF] font-medium">Processing…</span>
          </div>
        )}
        <div className="flex-1">
          <Routes>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/skills" element={<SkillsPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/billing" element={<BillingPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/popups" element={<PopupsPage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <HashRouter>
      <MainAppLayout />
    </HashRouter>
  );
}

export default App;
