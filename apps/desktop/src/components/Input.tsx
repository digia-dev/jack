import { type InputHTMLAttributes, type TextareaHTMLAttributes, forwardRef } from "react";

// ─── Text Input ────────────────────────────────────────────────────────────────

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, icon, className = "", ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="text-footnote text-[rgba(235,235,245,0.60)] font-medium">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[rgba(235,235,245,0.30)]">
              {icon}
            </span>
          )}
          <input
            ref={ref}
            className={[
              "h-9 w-full rounded-[10px] bg-[rgba(118,118,128,0.24)] px-3 text-body text-white",
              "placeholder:text-[rgba(235,235,245,0.30)]",
              "border border-[rgba(84,84,88,0.35)]",
              "focus:outline-none focus:border-[#0A84FF] focus:ring-[3px] focus:ring-[rgba(10,132,255,0.35)]",
              "disabled:opacity-40 disabled:pointer-events-none",
              "transition-all duration-150",
              error ? "border-[#FF453A] focus:ring-[rgba(255,69,58,0.35)]" : "",
              icon ? "pl-9" : "",
              className,
            ].join(" ")}
            {...props}
          />
        </div>
        {error && <p className="text-caption-1 text-[#FF453A]">{error}</p>}
        {hint && !error && <p className="text-caption-1 text-[rgba(235,235,245,0.30)]">{hint}</p>}
      </div>
    );
  }
);
Input.displayName = "Input";

// ─── Textarea ──────────────────────────────────────────────────────────────────

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, className = "", ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="text-footnote text-[rgba(235,235,245,0.60)] font-medium">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          className={[
            "w-full rounded-[10px] bg-[rgba(118,118,128,0.24)] px-3 py-2 text-body text-white",
            "placeholder:text-[rgba(235,235,245,0.30)] resize-none",
            "border border-[rgba(84,84,88,0.35)]",
            "focus:outline-none focus:border-[#0A84FF] focus:ring-[3px] focus:ring-[rgba(10,132,255,0.35)]",
            "disabled:opacity-40 disabled:pointer-events-none",
            "transition-all duration-150",
            error ? "border-[#FF453A]" : "",
            className,
          ].join(" ")}
          rows={4}
          {...props}
        />
        {error && <p className="text-caption-1 text-[#FF453A]">{error}</p>}
        {hint && !error && <p className="text-caption-1 text-[rgba(235,235,245,0.30)]">{hint}</p>}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";
