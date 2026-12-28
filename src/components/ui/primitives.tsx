import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[#FF5A1F] text-zinc-950 font-semibold hover:bg-[#FF713D] shadow-[0_0_20px_rgba(255,90,31,0.22)] active:scale-[0.99]",
      secondary:
        "bg-zinc-800 text-zinc-100 hover:bg-zinc-700 border border-zinc-700/80",
      outline:
        "border border-zinc-700 bg-transparent text-zinc-200 hover:border-[#FF5A1F] hover:text-white",
      ghost: "bg-transparent text-zinc-400 hover:bg-zinc-800/70 hover:text-white",
      danger:
        "bg-red-600/90 text-white hover:bg-red-500 border border-red-500/50",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-8 px-3 text-xs rounded-lg",
      md: "h-10 px-4 text-sm rounded-xl",
      lg: "h-12 px-6 text-base rounded-xl",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-zinc-800/90 bg-[#111115] shadow-lg",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Badge({
  className,
  variant = "default",
  children,
}: {
  className?: string;
  variant?: "default" | "orange" | "success" | "warning" | "danger" | "muted";
  children: React.ReactNode;
}) {
  const variants = {
    default: "bg-zinc-800 text-zinc-200 border-zinc-700",
    orange: "bg-[#FF5A1F]/15 text-[#FF7A47] border-[#FF5A1F]/35",
    success: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    warning: "bg-amber-500/15 text-amber-400 border-amber-500/35",
    danger: "bg-red-500/15 text-red-400 border-red-500/35",
    muted: "bg-zinc-900 text-zinc-400 border-zinc-800",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "h-10 w-full rounded-xl border border-zinc-800 bg-[#0B0B0E] px-3.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-[#FF5A1F] focus:outline-none focus:ring-1 focus:ring-[#FF5A1F]/40 transition-colors",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "h-10 w-full rounded-xl border border-zinc-800 bg-[#0B0B0E] px-3.5 text-sm text-zinc-100 focus:border-[#FF5A1F] focus:outline-none focus:ring-1 focus:ring-[#FF5A1F]/40 transition-colors",
      className
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-xl bg-zinc-900/80 border border-zinc-800/70 animate-pulse",
        className
      )}
    />
  );
}

export function InfoTile({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-zinc-800/90 bg-[#0C0C10] p-3">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
        {icon}
        <span>{label}</span>
      </div>
      <div
        className={cn(
          "mt-1 text-sm font-semibold break-words",
          accent ? "text-[#FF7A47]" : "text-zinc-100"
        )}
      >
        {value}
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <Card className="p-10 sm:p-12 text-center border-dashed border-zinc-800 bg-[#0D0D12]">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900/80 text-zinc-400">
        {icon}
      </div>
      <h3 className="font-display text-xl font-bold uppercase text-white">
        {title}
      </h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-zinc-400">
        {description}
      </p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </Card>
  );
}
