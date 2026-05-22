import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ping } from "./lib/ipc";
import { useUiStore } from "./store";
import SkillsPage from "./pages/SkillsPage";
import HistoryPage from "./pages/HistoryPage";
import BillingPage from "./pages/BillingPage";
import SettingsPage from "./pages/SettingsPage";

function App() {
  const processing = useUiStore((s) => s.processing);

  const { isSuccess } = useQuery({
    queryKey: ["ping"],
    queryFn: ping,
    refetchInterval: false,
  });

  return (
    <HashRouter>
      <div className="flex h-screen w-screen overflow-hidden bg-[#000000] text-white">

        {/* ── Sidebar ─────────────────────────────────────── */}
        <aside className="material-sidebar flex w-[200px] shrink-0 flex-col border-r border-[rgba(84,84,88,0.35)]">
          <div className="px-4 pt-6 pb-4">
            <p className="text-headline text-white">JACK</p>
            <p className="text-caption-1 text-[rgba(235,235,245,0.30)]">AI Assistant</p>
          </div>
          <nav className="flex flex-col gap-0.5 px-2">
            {[
              { label: "Skills", to: "/" },
              { label: "History", to: "/history" },
              { label: "Billing", to: "/billing" },
              { label: "Settings", to: "/settings" },
            ].map(({ label, to }) => (
              <a
                key={to}
                href={`#${to}`}
                className="rounded-md px-3 py-1.5 text-subheadline text-[rgba(235,235,245,0.60)] hover:bg-[rgba(120,120,128,0.18)] hover:text-white transition-colors"
              >
                {label}
              </a>
            ))}
          </nav>

          {/* IPC Status */}
          <div className="mt-auto px-4 pb-4 flex items-center gap-2">
            <span className={`h-1.5 w-1.5 rounded-full ${isSuccess ? "bg-[#30D158]" : "bg-[rgba(235,235,245,0.18)]"}`} />
            <span className="text-caption-1 text-[rgba(235,235,245,0.30)]">
              {isSuccess ? "Connected" : "Connecting…"}
            </span>
          </div>
        </aside>

        {/* ── Main Content ─────────────────────────────────── */}
        <main className="flex-1 overflow-auto">
          {processing && (
            <div className="flex items-center gap-2 border-b border-[rgba(84,84,88,0.35)] px-4 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0A84FF] animate-pulse" />
              <span className="text-caption-1 text-[#0A84FF]">Processing…</span>
            </div>
          )}
          <Routes>
            <Route path="/" element={<SkillsPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/billing" element={<BillingPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

      </div>
    </HashRouter>
  );
}

export default App;
