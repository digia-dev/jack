import { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";

interface DropdownItem {
  label: string;
  value: string;
  icon?: React.ReactNode;
  danger?: boolean;
  disabled?: boolean;
  separator?: boolean;
}

interface DropdownProps {
  trigger: React.ReactNode;
  items: DropdownItem[];
  onSelect?: (value: string) => void;
  selected?: string;
  align?: "left" | "right";
}

export function Dropdown({ trigger, items, onSelect, selected, align = "left" }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative inline-block">
      <div onClick={() => setOpen((v) => !v)}>{trigger}</div>

      <AnimatePresence>
        {open && (
          <motion.div
            className={[
              "absolute z-50 mt-1.5 min-w-[180px] rounded-xl material-popover border border-[rgba(84,84,88,0.35)] shadow-lg-apple py-1.5 overflow-hidden",
              align === "right" ? "right-0" : "left-0",
            ].join(" ")}
            initial={{ opacity: 0, scale: 0.95, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4 }}
            transition={{ duration: 0.12 }}
          >
            {items.map((item, i) => (
              item.separator ? (
                <div key={i} className="my-1 h-px bg-[rgba(84,84,88,0.35)]" />
              ) : (
                <button
                  key={item.value}
                  disabled={item.disabled}
                  onClick={() => { if (!item.disabled) { onSelect?.(item.value); setOpen(false); } }}
                  className={[
                    "flex w-full items-center gap-2.5 px-4 py-[7px] text-subheadline transition-colors",
                    item.danger
                      ? "text-[#FF453A] hover:bg-[rgba(255,69,58,0.12)]"
                      : "text-white hover:bg-[rgba(120,120,128,0.24)]",
                    item.disabled ? "opacity-40 pointer-events-none" : "",
                  ].join(" ")}
                >
                  {item.icon && <span className="shrink-0">{item.icon}</span>}
                  <span className="flex-1 text-left">{item.label}</span>
                  {selected === item.value && <Check size={14} className="text-[#0A84FF]" />}
                </button>
              )
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Select Dropdown ───────────────────────────────────────────────────────────

interface SelectProps {
  value: string;
  onChange: (v: string) => void;
  options: { label: string; value: string }[];
  placeholder?: string;
}

export function Select({ value, onChange, options, placeholder = "Select…" }: SelectProps) {
  const selected = options.find((o) => o.value === value);
  return (
    <Dropdown
      selected={value}
      onSelect={onChange}
      items={options}
      trigger={
        <button className="flex h-9 items-center gap-2 rounded-[10px] bg-[rgba(118,118,128,0.24)] border border-[rgba(84,84,88,0.35)] px-3 text-subheadline text-white transition-all hover:border-[rgba(84,84,88,0.65)]">
          <span className="flex-1 text-left">{selected?.label ?? <span className="text-[rgba(235,235,245,0.30)]">{placeholder}</span>}</span>
          <ChevronDown size={14} className="text-[rgba(235,235,245,0.30)]" />
        </button>
      }
    />
  );
}
