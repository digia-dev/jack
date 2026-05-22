import { useState } from "react";
import {
  LayoutDashboard, Zap, History, FileText, Settings,
  CreditCard, Store, Users, HelpCircle, Star, MoreHorizontal,
  TrendingUp, Clock, ArrowUpRight, ShoppingCart, Gift,
  ChevronRight, X, Bell, Plus
} from "lucide-react";
import { motion } from "framer-motion";

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, icon: Icon, iconColor }: {
  label: string; value: string; sub: string; icon: any; iconColor: string;
}) {
  return (
    <div className="flex-1 rounded-2xl bg-[rgba(28,28,30,0.95)] border border-[rgba(84,84,88,0.35)] p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-footnote text-[rgba(235,235,245,0.60)]">{label}</p>
        <span className={`p-1.5 rounded-lg bg-[rgba(120,120,128,0.18)] ${iconColor}`}>
          <Icon size={14} />
        </span>
      </div>
      <p className="text-title-2 font-bold tabular-nums text-white">{value}</p>
      <p className="mt-1 text-caption-1 text-[rgba(235,235,245,0.40)]">{sub}</p>
    </div>
  );
}

// ─── Simple SVG Line Chart ────────────────────────────────────────────────────
function UsageTrend() {
  const points = [120,180,160,210,190,240,280,260,300,350,310,380,420,760,680,520,490,560,610,580,640,700,720,680,750,800,760,820,790,850,900];
  const max = Math.max(...points);
  const w = 480; const h = 140;
  const pts = points.map((v, i) => `${(i / (points.length - 1)) * w},${h - (v / max) * h}`).join(" ");

  return (
    <div className="rounded-2xl bg-[rgba(28,28,30,0.95)] border border-[rgba(84,84,88,0.35)] p-5">
      <div className="flex items-center justify-between mb-4">
        <p className="text-headline font-semibold text-white">Usage Trend</p>
        <button className="flex items-center gap-1 rounded-lg bg-[rgba(120,120,128,0.24)] px-3 py-1 text-caption-1 text-[rgba(235,235,245,0.60)]">
          This Month <ChevronRight size={11} />
        </button>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[140px]">
        <defs>
          <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0A84FF" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#0A84FF" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`M0,${h} ${pts} L${w},${h} Z`} fill="url(#grad)" />
        <polyline points={pts} fill="none" stroke="#0A84FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={(14 / 30) * w} cy={h - (760 / max) * h} r="4" fill="#0A84FF" />
      </svg>
      <div className="mt-3 flex items-center gap-4">
        <div className="flex items-center gap-1.5"><span className="h-[2px] w-4 bg-[#0A84FF] rounded"/><span className="text-caption-1 text-[rgba(235,235,245,0.40)]">Transformations</span></div>
        <div className="flex items-center gap-1.5"><span className="h-[2px] w-4 bg-[rgba(90,200,250,0.6)] rounded"/><span className="text-caption-1 text-[rgba(235,235,245,0.40)]">Tokens Used</span></div>
      </div>
    </div>
  );
}

// ─── Top Skills Table ─────────────────────────────────────────────────────────
const skills = [
  { rank:1, name:"CS Responder",   desc:"Empathetic and professional reply for customer service", uses:432, color:"bg-[#0A84FF]", initial:"C" },
  { rank:2, name:"Accountant",     desc:"Format data, make summary, audit-style check",            uses:321, color:"bg-[#30D158]", initial:"A" },
  { rank:3, name:"Translate (ID→EN)", desc:"Translate Indonesian to natural English",              uses:198, color:"bg-[#FF9F0A]", initial:"T" },
  { rank:4, name:"Email Polisher", desc:"Make your email clear, concise, and professional",       uses:167, color:"bg-[#5AC8FA]", initial:"E" },
  { rank:5, name:"Summarize",      desc:"Summarize long content into key points",                  uses:130, color:"bg-[#BF5AF2]", initial:"S" },
];

function TopSkills() {
  return (
    <div className="rounded-2xl bg-[rgba(28,28,30,0.95)] border border-[rgba(84,84,88,0.35)] p-5">
      <div className="flex items-center justify-between mb-4">
        <p className="text-headline font-semibold text-white">Your Top Skills</p>
        <button className="flex items-center gap-1 text-caption-1 text-[#0A84FF]">Manage <ArrowUpRight size={11}/></button>
      </div>
      <div className="flex flex-col gap-1">
        {skills.map(s => (
          <div key={s.rank} className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-[rgba(120,120,128,0.12)] transition-colors">
            <span className="w-5 text-center text-footnote text-[rgba(235,235,245,0.30)] tabular-nums">{s.rank}</span>
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${s.color} text-white text-caption-1 font-bold`}>{s.initial}</span>
            <div className="flex-1 min-w-0">
              <p className="text-subheadline font-medium text-white truncate">{s.name}</p>
              <p className="text-caption-2 text-[rgba(235,235,245,0.30)] truncate">{s.desc}</p>
            </div>
            <span className="tabular-nums text-footnote text-[rgba(235,235,245,0.60)]">{s.uses}</span>
            <button className="text-[rgba(235,235,245,0.20)] hover:text-white transition-colors"><MoreHorizontal size={14}/></button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Tokens Panel ─────────────────────────────────────────────────────────────
function TokensPanel() {
  const balance = 12450; const limit = 20000;
  const pct = (balance / limit) * 100;
  return (
    <div className="rounded-2xl bg-[rgba(28,28,30,0.95)] border border-[rgba(84,84,88,0.35)] p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-subheadline font-semibold text-white">Your Tokens</p>
        <button className="flex items-center gap-0.5 text-caption-1 text-[#0A84FF]">View details <ChevronRight size={11}/></button>
      </div>
      <div className="token-balance mb-3">
        <span className="token-balance__value">{balance.toLocaleString("id-ID")}</span>
        <span className="token-balance__estimate">≈ 1.700 balasan CS</span>
      </div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-caption-1 text-[rgba(235,235,245,0.40)]">Active Plan: Starter</span>
        <button className="rounded-md bg-[rgba(10,132,255,0.18)] px-2 py-0.5 text-caption-2 text-[#0A84FF] font-medium">Upgrade</button>
      </div>
      <div className="mb-1 h-1.5 w-full overflow-hidden rounded-full bg-[rgba(120,120,128,0.24)]">
        <motion.div initial={{width:0}} animate={{width:`${pct}%`}} transition={{duration:1,ease:"easeOut"}}
          className="h-full rounded-full bg-gradient-to-r from-[#0A84FF] to-[#5AC8FA]" />
      </div>
      <p className="text-caption-2 text-[rgba(235,235,245,0.30)] tabular-nums mb-4">{balance.toLocaleString()} / {limit.toLocaleString()} tokens · Expires 22 Jun 2026</p>
      <div className="flex gap-2">
        <button className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0A84FF] py-2 text-caption-1 font-semibold text-white hover:bg-[#409CFF] transition-colors">
          <ShoppingCart size={12}/> Buy Tokens
        </button>
        <button className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[rgba(120,120,128,0.24)] py-2 text-caption-1 font-semibold text-white hover:bg-[rgba(120,120,128,0.36)] transition-colors">
          <Gift size={12}/> Redeem Code
        </button>
      </div>
    </div>
  );
}

// ─── Recent Activity ──────────────────────────────────────────────────────────
const activities = [
  { name:"CS Responder",       app:"Transformed text in Microsoft Excel", time:"2m ago",  color:"bg-[#0A84FF]", initial:"C" },
  { name:"Translate (ID→EN)",  app:"Transformed text in Google Docs",     time:"15m ago", color:"bg-[#FF9F0A]", initial:"T" },
  { name:"Summarize",          app:"Transformed text in Chrome",          time:"1h ago",  color:"bg-[#BF5AF2]", initial:"S" },
  { name:"Email Polisher",     app:"Transformed text in Outlook",         time:"2h ago",  color:"bg-[#5AC8FA]", initial:"E" },
  { name:"Fix Grammar",        app:"Transformed text in Notion",          time:"3h ago",  color:"bg-[#30D158]", initial:"F" },
];

function RecentActivity() {
  return (
    <div className="rounded-2xl bg-[rgba(28,28,30,0.95)] border border-[rgba(84,84,88,0.35)] p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-subheadline font-semibold text-white">Recent Activity</p>
        <button className="flex items-center gap-0.5 text-caption-1 text-[#0A84FF]">View all <ChevronRight size={11}/></button>
      </div>
      <div className="flex flex-col gap-2">
        {activities.map((a, i) => (
          <div key={i} className="flex items-center gap-2.5">
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${a.color} text-white text-caption-2 font-bold`}>{a.initial}</span>
            <div className="flex-1 min-w-0">
              <p className="text-caption-1 font-medium text-white truncate">{a.name}</p>
              <p className="text-caption-2 text-[rgba(235,235,245,0.30)] truncate">{a.app}</p>
            </div>
            <span className="text-caption-2 text-[rgba(235,235,245,0.30)] tabular-nums shrink-0">{a.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Dashboard Page ───────────────────────────────────────────────────────────
export default function DashboardPage() {
  const [showTip, setShowTip] = useState(true);

  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* ── Sidebar ── */}
      <aside className="flex h-full w-[200px] shrink-0 flex-col bg-[rgba(28,28,30,0.95)] border-r border-[rgba(84,84,88,0.35)]">
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-4 pt-5 pb-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0A84FF] shadow-md-apple">
            <Zap size={16} className="text-white" />
          </div>
          <div>
            <p className="text-subheadline font-semibold text-white">Jack</p>
            <p className="text-caption-2 text-[rgba(235,235,245,0.30)]">AI Text Assistant</p>
          </div>
        </div>

        <div className="separator mb-2" />

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-2 py-1 space-y-0.5">
          {[
            { icon: LayoutDashboard, label:"Dashboard", active: true },
            { icon: Zap,             label:"Skills" },
            { icon: History,         label:"History" },
            { icon: FileText,        label:"Templates" },
            { icon: Settings,        label:"Settings" },
          ].map(({ icon: Icon, label, active }) => (
            <button key={label} className={["flex w-full items-center gap-2.5 rounded-[10px] px-3 py-[7px] text-subheadline transition-colors",
              active ? "bg-[#0A84FF] text-white font-medium" : "text-[rgba(235,235,245,0.60)] hover:bg-[rgba(120,120,128,0.18)] hover:text-white"].join(" ")}>
              <Icon size={16} className="shrink-0" />
              {label}
            </button>
          ))}

          <div className="separator my-2" />

          {[
            { icon: CreditCard, label:"Billing & Tokens" },
            { icon: Store,      label:"Marketplace", badge:"Soon" },
            { icon: Users,      label:"Team (Workspace)", badge:"Soon" },
          ].map(({ icon: Icon, label, badge }) => (
            <button key={label} className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-[7px] text-subheadline text-[rgba(235,235,245,0.60)] hover:bg-[rgba(120,120,128,0.18)] hover:text-white transition-colors">
              <Icon size={16} className="shrink-0" />
              <span className="flex-1 text-left truncate">{label}</span>
              {badge && <span className="rounded-md bg-[rgba(120,120,128,0.24)] px-1.5 py-0.5 text-caption-2 text-[rgba(235,235,245,0.30)]">{badge}</span>}
            </button>
          ))}
        </nav>

        <div className="separator" />

        {/* Bottom items */}
        <div className="px-2 py-2 space-y-0.5">
          {[
            { icon: Bell,        label:"What's New" },
            { icon: HelpCircle,  label:"Help & Support" },
          ].map(({ icon: Icon, label }) => (
            <button key={label} className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-[7px] text-subheadline text-[rgba(235,235,245,0.60)] hover:bg-[rgba(120,120,128,0.18)] hover:text-white transition-colors">
              <Icon size={16} className="shrink-0" />{label}
            </button>
          ))}
        </div>

        {/* User Profile */}
        <div className="border-t border-[rgba(84,84,88,0.35)] px-3 py-3">
          <button className="flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 hover:bg-[rgba(120,120,128,0.18)] transition-colors">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0A84FF] to-[#5E5CE6] text-white text-caption-1 font-bold">RN</div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-caption-1 font-medium text-white truncate">Rina Nuraini</p>
              <p className="text-caption-2 text-[rgba(235,235,245,0.30)] truncate">rina@example.com</p>
            </div>
            <ChevronRight size={12} className="text-[rgba(235,235,245,0.30)]" />
          </button>
          <div className="mt-2 flex items-center gap-1.5 px-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#30D158]" />
            <span className="text-caption-2 text-[rgba(235,235,245,0.40)]">Jack is ready · v1.0.0</span>
          </div>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-[rgba(84,84,88,0.35)] px-6 py-4">
          <div>
            <h1 className="text-title-3 font-semibold text-white">Good morning, Rina! 👋</h1>
            <p className="text-callout text-[rgba(235,235,245,0.40)]">Ready to supercharge your writing with AI?</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 rounded-xl bg-[rgba(10,132,255,0.18)] border border-[rgba(10,132,255,0.35)] px-3 py-2 text-subheadline font-medium text-[#0A84FF] hover:bg-[rgba(10,132,255,0.28)] transition-colors">
              <Zap size={14}/> Quick Actions <ChevronRight size={13}/>
            </button>
            <button className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgba(120,120,128,0.24)] text-[rgba(235,235,245,0.60)] hover:text-white transition-colors">
              <Settings size={16}/>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Hero Card */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[rgba(28,28,46,0.98)] to-[rgba(20,20,40,0.98)] border border-[rgba(84,84,88,0.35)] p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-3">
                <p className="text-footnote text-[rgba(235,235,245,0.40)] uppercase tracking-wider">Press</p>
                <div className="flex items-center gap-2">
                  {["⌘","Ctrl","Alt","P"].map((k,i) => (
                    <span key={i} className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-[rgba(120,120,128,0.24)] border border-[rgba(84,84,88,0.35)] px-2 text-footnote font-mono text-white shadow-sm-apple">{k}</span>
                  ))}
                </div>
                <p className="text-subheadline text-[rgba(235,235,245,0.50)]">anywhere to activate Jack</p>
                <button className="text-callout text-[#0A84FF] hover:text-[#409CFF] transition-colors">Change hotkey</button>
              </div>
              <div className="flex flex-1 items-center justify-end gap-8">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[rgba(10,132,255,0.3)] to-[rgba(94,92,230,0.3)] border border-[rgba(10,132,255,0.2)] shadow-lg-apple">
                  <Zap size={36} className="text-[#0A84FF]" />
                </div>
                <div className="max-w-[220px] space-y-2">
                  <p className="text-title-3 font-bold text-white">Select text anywhere.<br/>Transform it instantly.</p>
                  <p className="text-callout text-[rgba(235,235,245,0.40)]">Jack works in any application. Excel, Docs, VS Code, Notion, Browser, and more.</p>
                  <button className="flex items-center gap-1 text-callout text-[#0A84FF] hover:text-[#409CFF] transition-colors">Learn how it works <ArrowUpRight size={14}/></button>
                </div>
              </div>
            </div>
          </div>

          {/* Overview */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-headline font-semibold text-white">Overview</p>
              <button className="flex items-center gap-1 rounded-lg bg-[rgba(120,120,128,0.24)] px-3 py-1 text-caption-1 text-[rgba(235,235,245,0.60)]">This Month <ChevronRight size={11}/></button>
            </div>
            <div className="flex gap-3">
              <StatCard label="Total Transformations" value="1.248" sub="↑ 18.2% from last month" icon={TrendingUp} iconColor="text-[#0A84FF]" />
              <StatCard label="Tokens Used"           value="7.550" sub="↑ 12.7% from last month" icon={Zap}        iconColor="text-[#FF9F0A]" />
              <StatCard label="Time Saved"            value="18h 32m" sub="≈ 2.5 workdays"         icon={Clock}      iconColor="text-[#30D158]" />
              <StatCard label="Favorite Skill"        value="CS Responder" sub="Used 432 times"   icon={Star}       iconColor="text-[#FFD60A]" />
            </div>
          </div>

          {/* Skills + Chart */}
          <div className="flex gap-4">
            <div className="flex-1"><TopSkills /></div>
            <div className="flex-1"><UsageTrend /></div>
          </div>

          {/* Pro Tip Banner */}
          {showTip && (
            <motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}
              className="flex items-center gap-4 rounded-2xl bg-gradient-to-r from-[rgba(255,159,10,0.12)] to-[rgba(10,132,255,0.08)] border border-[rgba(255,159,10,0.30)] p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[rgba(255,159,10,0.18)]">
                <Zap size={20} className="text-[#FF9F0A]" />
              </div>
              <div className="flex-1">
                <p className="text-subheadline font-semibold text-white">Pro Tip</p>
                <p className="text-callout text-[rgba(235,235,245,0.50)]">You can create your own Skill from any successful result.</p>
              </div>
              <button className="flex items-center gap-1.5 rounded-xl bg-[#0A84FF] px-4 py-2 text-subheadline font-medium text-white hover:bg-[#409CFF] transition-colors">
                <Plus size={14}/> Create New Skill
              </button>
              <button onClick={() => setShowTip(false)} className="text-[rgba(235,235,245,0.30)] hover:text-white transition-colors">
                <X size={16}/>
              </button>
            </motion.div>
          )}
        </div>
      </main>

      {/* ── Right Panel ── */}
      <aside className="flex h-full w-[220px] shrink-0 flex-col gap-3 overflow-y-auto border-l border-[rgba(84,84,88,0.35)] bg-[rgba(28,28,30,0.60)] p-3">
        <TokensPanel />
        <RecentActivity />
      </aside>
    </div>
  );
}
