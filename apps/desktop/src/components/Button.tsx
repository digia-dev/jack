import { type ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: React.ReactNode;
}

const variantStyles: Record<Variant, string> = {
  primary:   "bg-[#0A84FF] text-white hover:bg-[#409CFF] active:bg-[#0A84FF] shadow-sm-apple",
  secondary: "bg-[rgba(120,120,128,0.24)] text-white hover:bg-[rgba(120,120,128,0.36)] active:bg-[rgba(120,120,128,0.24)]",
  ghost:     "bg-transparent text-[rgba(235,235,245,0.60)] hover:bg-[rgba(120,120,128,0.18)] hover:text-white",
  danger:    "bg-[rgba(255,69,58,0.18)] text-[#FF453A] border border-[rgba(255,69,58,0.35)] hover:bg-[rgba(255,69,58,0.28)]",
  success:   "bg-[rgba(48,209,88,0.18)] text-[#30D158] border border-[rgba(48,209,88,0.35)] hover:bg-[rgba(48,209,88,0.28)]",
};

const sizeStyles: Record<Size, string> = {
  sm: "h-7 px-3 text-footnote rounded-md gap-1.5",
  md: "h-9 px-4 text-subheadline rounded-[10px] gap-2",
  lg: "h-11 px-5 text-headline rounded-xl gap-2.5",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading, icon, children, disabled, className = "", ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={[
          "inline-flex items-center justify-center font-medium transition-all duration-150",
          "disabled:opacity-40 disabled:pointer-events-none select-none",
          variantStyles[variant],
          sizeStyles[size],
          className,
        ].join(" ")}
        {...props}
      >
        {loading ? (
          <span className="h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" />
        ) : icon ? (
          <span className="shrink-0">{icon}</span>
        ) : null}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
