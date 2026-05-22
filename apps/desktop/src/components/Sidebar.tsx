import { NavLink } from "react-router-dom";
import { type LucideIcon } from "lucide-react";

interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  badge?: number;
}

interface SidebarProps {
  items: NavItem[];
  header?: React.ReactNode;
  footer?: React.ReactNode;
}

export function Sidebar({ items, header, footer }: SidebarProps) {
  return (
    <aside className="material-sidebar flex h-full w-[200px] shrink-0 flex-col border-r border-[rgba(84,84,88,0.35)]">
      {header && <div className="px-4 pt-5 pb-3">{header}</div>}

      <nav className="flex-1 overflow-y-auto px-2 py-2">
        {items.map(({ label, to, icon: Icon, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              [
                "flex items-center gap-2.5 rounded-[8px] px-3 py-[7px] text-subheadline transition-colors",
                isActive
                  ? "bg-[rgba(10,132,255,0.18)] text-white font-medium"
                  : "text-[rgba(235,235,245,0.60)] hover:bg-[rgba(120,120,128,0.18)] hover:text-white",
              ].join(" ")
            }
          >
            <Icon size={16} className="shrink-0" />
            <span className="flex-1 truncate">{label}</span>
            {badge !== undefined && badge > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0A84FF] px-1 text-[10px] font-semibold text-white tabular-nums">
                {badge > 99 ? "99+" : badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {footer && (
        <div className="border-t border-[rgba(84,84,88,0.35)] px-4 py-3">{footer}</div>
      )}
    </aside>
  );
}
