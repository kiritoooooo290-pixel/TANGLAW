import Link from "next/link";
import { ArrowRight } from "lucide-react";

export type ButtonVariant = "primary" | "secondary" | "ghost";

export function Button({
  children,
  href,
  variant = "primary",
  className = "",
}: {
  children: React.ReactNode;
  href?: string;
  variant?: ButtonVariant;
  className?: string;
}) {
  const base = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2";
  const styles = {
    primary: "border border-sky-200/80 bg-gradient-to-r from-sky-500 to-cyan-400 text-white shadow-[0_10px_25px_rgba(14,165,233,0.35)] hover:brightness-110",
    secondary: "border border-white/70 bg-white/35 text-slate-800 shadow-[0_10px_25px_rgba(15,23,42,0.08)] hover:bg-white/55",
    ghost: "text-slate-700 hover:bg-white/40",
  };

  const content = (
    <>
      {children}
      {href && <ArrowRight className="h-4 w-4" />}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={`${base} ${styles[variant]} ${className}`}>
        {content}
      </Link>
    );
  }

  return <button className={`${base} ${styles[variant]} ${className}`}>{content}</button>;
}
