import { motion } from "framer-motion";

interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}

export function Tabs({ items, activeId, onChange, className = "" }: TabsProps) {
  return (
    <div
      className={[
        "relative flex rounded-[10px] bg-[rgba(118,118,128,0.24)] p-0.5 border border-[rgba(84,84,88,0.15)]",
        className,
      ].join(" ")}
    >
      {items.map((tab) => {
        const isActive = tab.id === activeId;

        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={[
              "relative flex-1 flex items-center justify-center gap-1.5 h-[28px] px-3 rounded-[8px]",
              "text-subheadline font-medium transition-colors cursor-default select-none outline-none",
              isActive ? "text-white" : "text-[rgba(235,235,245,0.60)] hover:text-white",
            ].join(" ")}
          >
            {/* Sliding Highlight Indicator */}
            {isActive && (
              <motion.div
                layoutId="active-tab-indicator"
                className="absolute inset-0 bg-[rgba(120,120,128,0.24)] rounded-[8px] shadow-sm-apple border border-[rgba(255,255,255,0.10)]"
                transition={{ type: "spring", stiffness: 450, damping: 30 }}
                style={{ zIndex: 0 }}
              />
            )}
            
            {tab.icon && <span className="shrink-0 relative z-10">{tab.icon}</span>}
            <span className="relative z-10">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
