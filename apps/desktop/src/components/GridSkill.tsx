import { useEffect, useRef } from "react";
import { create } from "zustand";
import { motion } from "framer-motion";
import {
  MessageSquare, Calculator, Languages, Mail, FileText, CheckCircle2,
  PenTool, Code, Edit2
} from "lucide-react";

// ─── Types & Data ─────────────────────────────────────────────────────────────

export interface Skill {
  id: string;
  name: string;
  desc: string;
  icon: any;
  color: string;
  uses: number;
}

export const DEMO_SKILLS: Skill[] = [
  { id: "cs",    name: "CS Responder",    desc: "Empathetic reply for customer service",   icon: MessageSquare, color: "bg-[#0A84FF]", uses: 432 },
  { id: "acc",   name: "Accountant",      desc: "Format data & audit-style checks",         icon: Calculator,    color: "bg-[#30D158]", uses: 321 },
  { id: "trans", name: "Translate (ID)",  desc: "Translate ID to natural English",          icon: Languages,     color: "bg-[#FF9F0A]", uses: 198 },
  { id: "mail",  name: "Email Polisher",  desc: "Make emails clear and professional",       icon: Mail,          color: "bg-[#5AC8FA]", uses: 167 },
  { id: "sum",   name: "Summarize",       desc: "Summarize long text into key points",      icon: FileText,      color: "bg-[#BF5AF2]", uses: 130 },
  { id: "gram",  name: "Fix Grammar",     desc: "Correct typos and grammatical errors",     icon: CheckCircle2,  color: "bg-[#FF453A]", uses: 95 },
  { id: "write", name: "Paraphrase",      desc: "Rewrite content in various tones",         icon: PenTool,       color: "bg-[#FFD60A]", uses: 72 },
  { id: "code",  name: "Code Explainer",  desc: "Explain complex snippets step-by-step",    icon: Code,          color: "bg-[#64D2FF]", uses: 48 },
];

// ─── Keyboard Focus Store ──────────────────────────────────────────────────────

interface SkillFocusState {
  focusedIndex: number | null;
  setFocusedIndex: (idx: number | null) => void;
}

export const useSkillFocusStore = create<SkillFocusState>((set) => ({
  focusedIndex: null,
  setFocusedIndex: (focusedIndex) => set({ focusedIndex }),
}));

// ─── GridSkill Component ───────────────────────────────────────────────────────

interface GridSkillProps {
  onSelect: (skill: Skill) => void;
  onEdit: (skill: Skill) => void;
}

export function GridSkill({ onSelect, onEdit }: GridSkillProps) {
  const { focusedIndex, setFocusedIndex } = useSkillFocusStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const cols = 3; // 3-column layout

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (focusedIndex === null) {
        if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "ArrowUp") {
          setFocusedIndex(0);
          e.preventDefault();
        }
        return;
      }

      let nextIndex = focusedIndex;
      const len = DEMO_SKILLS.length;

      switch (e.key) {
        case "ArrowRight":
          if (focusedIndex < len - 1) {
            nextIndex = focusedIndex + 1;
            e.preventDefault();
          }
          break;
        case "ArrowLeft":
          if (focusedIndex > 0) {
            nextIndex = focusedIndex - 1;
            e.preventDefault();
          }
          break;
        case "ArrowDown":
          if (focusedIndex + cols < len) {
            nextIndex = focusedIndex + cols;
          } else {
            nextIndex = len - 1;
          }
          e.preventDefault();
          break;
        case "ArrowUp":
          if (focusedIndex - cols >= 0) {
            nextIndex = focusedIndex - cols;
            e.preventDefault();
          }
          break;
        case "Enter":
        case " ":
          onSelect(DEMO_SKILLS[focusedIndex]);
          e.preventDefault();
          break;
        case "e":
        case "E":
          onEdit(DEMO_SKILLS[focusedIndex]);
          e.preventDefault();
          break;
        case "Escape":
          setFocusedIndex(null);
          e.preventDefault();
          break;
        default:
          break;
      }

      if (nextIndex !== focusedIndex) {
        setFocusedIndex(nextIndex);
        // Scroll card into view
        const cards = containerRef.current?.querySelectorAll(".skill-card");
        if (cards && cards[nextIndex]) {
          (cards[nextIndex] as HTMLElement).focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [focusedIndex, onSelect, onEdit, setFocusedIndex]);

  return (
    <div
      ref={containerRef}
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3"
      onMouseLeave={() => setFocusedIndex(null)}
    >
      {DEMO_SKILLS.map((skill, idx) => {
        const Icon = skill.icon;
        const isFocused = focusedIndex === idx;

        return (
          <motion.div
            key={skill.id}
            tabIndex={0}
            onClick={() => onSelect(skill)}
            onFocus={() => setFocusedIndex(idx)}
            className={[
              "skill-card flex flex-col justify-between p-4 rounded-2xl bg-[rgba(28,28,30,0.95)] border text-left outline-none transition-all cursor-default select-none",
              isFocused
                ? "border-[#0A84FF] ring-[3px] ring-[rgba(10,132,255,0.35)] shadow-lg-apple scale-[1.02]"
                : "border-[rgba(84,84,88,0.35)] hover:border-[rgba(84,84,88,0.65)] hover:scale-[1.01]",
            ].join(" ")}
            style={{ transformOrigin: "center" }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className={["flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm-apple", skill.color].join(" ")}>
                  <Icon size={18} />
                </span>
                <span className="text-caption-2 text-[rgba(235,235,245,0.30)] font-mono font-feature-settings: 'tnum'">
                  {skill.uses} uses
                </span>
              </div>
              <h3 className="text-headline font-semibold text-white mb-1 truncate">{skill.name}</h3>
              <p className="text-callout text-[rgba(235,235,245,0.60)] line-clamp-2 min-h-[40px]">{skill.desc}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-[rgba(84,84,88,0.35)] flex items-center justify-between">
              <span className="text-caption-2 text-[rgba(235,235,245,0.30)]">
                Press <span className="font-mono text-white">Enter</span> to Run
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(skill);
                }}
                className="flex items-center gap-1 text-caption-1 text-[#0A84FF] hover:text-[#409CFF] transition-colors cursor-default"
              >
                <Edit2 size={12} /> Edit
              </button>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
