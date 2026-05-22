import { type HTMLAttributes, forwardRef } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  level?: 1 | 2 | 3;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ children, className = "", interactive = false, level = 2, ...props }, ref) => {
    const levelClasses = {
      1: "bg-[rgba(44,44,46,0.80)] backdrop-blur-[20px]",
      2: "bg-[rgba(58,58,60,0.60)] backdrop-blur-[16px]",
      3: "bg-[rgba(72,72,74,0.95)] backdrop-blur-[40px]",
    };

    return (
      <div
        ref={ref}
        className={[
          "rounded-2xl border border-[rgba(84,84,88,0.35)] p-4 text-white overflow-hidden transition-all duration-150",
          levelClasses[level],
          interactive
            ? "cursor-default hover:border-[rgba(84,84,88,0.60)] hover:scale-[1.01] active:scale-[0.99] select-none"
            : "",
          className,
        ].join(" ")}
        {...props}
      >
        {children}
      </div>
    );
  }
);
Card.displayName = "Card";

export function CardHeader({ children, className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={["border-b border-[rgba(84,84,88,0.35)] pb-3 mb-3", className].join(" ")} {...props}>
      {children}
    </div>
  );
}

export function CardBody({ children, className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={className} {...props}>{children}</div>;
}

export function CardFooter({ children, className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={["border-t border-[rgba(84,84,88,0.35)] pt-3 mt-3 flex items-center justify-end gap-3", className].join(" ")} {...props}>
      {children}
    </div>
  );
}
