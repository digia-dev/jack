import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react";
import { create } from "zustand";

// ─── Toast Store ───────────────────────────────────────────────────────────────

type ToastType = "success" | "error" | "warning" | "info";

interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

interface ToastStore {
  toasts: Toast[];
  add: (t: Omit<Toast, "id">) => void;
  remove: (id: string) => void;
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  add: (t) => {
    const id = crypto.randomUUID();
    set((s) => ({ toasts: [...s.toasts, { ...t, id }] }));
    const duration = t.duration ?? 4000;
    if (duration > 0) setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), duration);
  },
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
}));

// Helper function for external use
export const toast = {
  success: (title: string, message?: string) => useToastStore.getState().add({ type: "success", title, message }),
  error:   (title: string, message?: string) => useToastStore.getState().add({ type: "error", title, message }),
  warning: (title: string, message?: string) => useToastStore.getState().add({ type: "warning", title, message }),
  info:    (title: string, message?: string) => useToastStore.getState().add({ type: "info", title, message }),
};

// ─── Icons & Colors ────────────────────────────────────────────────────────────

const CONFIG: Record<ToastType, { icon: React.ReactNode; border: string; iconColor: string }> = {
  success: { icon: <CheckCircle size={16} />, border: "border-[rgba(48,209,88,0.40)]",   iconColor: "text-[#30D158]" },
  error:   { icon: <XCircle size={16} />,     border: "border-[rgba(255,69,58,0.40)]",   iconColor: "text-[#FF453A]" },
  warning: { icon: <AlertTriangle size={16}/>, border: "border-[rgba(255,159,10,0.40)]",  iconColor: "text-[#FF9F0A]" },
  info:    { icon: <Info size={16} />,         border: "border-[rgba(10,132,255,0.40)]",  iconColor: "text-[#0A84FF]" },
};

// ─── Toast Item ────────────────────────────────────────────────────────────────

function ToastItem({ toast: t, onRemove }: { toast: Toast; onRemove: () => void }) {
  const cfg = CONFIG[t.type];
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className={["material-popover rounded-xl border shadow-lg-apple flex items-start gap-3 px-4 py-3 min-w-[280px] max-w-[360px]", cfg.border].join(" ")}
    >
      <span className={["shrink-0 mt-0.5", cfg.iconColor].join(" ")}>{cfg.icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-subheadline font-medium text-white">{t.title}</p>
        {t.message && <p className="mt-0.5 text-caption-1 text-[rgba(235,235,245,0.60)]">{t.message}</p>}
      </div>
      <button onClick={onRemove} className="shrink-0 text-[rgba(235,235,245,0.30)] hover:text-white transition-colors">
        <X size={14} />
      </button>
    </motion.div>
  );
}

// ─── Toast Container ───────────────────────────────────────────────────────────

export function ToastContainer() {
  const { toasts, remove } = useToastStore();
  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 items-end">
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onRemove={() => remove(t.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
}
