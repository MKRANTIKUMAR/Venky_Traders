import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

type ButtonProps = {
  href: string;
  children: ReactNode;
  variant?: "light" | "outline" | "dark";
};

export function Button({ href, children, variant = "light" }: ButtonProps) {
  const Arrow = variant === "outline" ? ArrowUpRight : ArrowRight;
  return (
    <a className={`button button--${variant}`} href={href}>
      <span>{children}</span>
      <Arrow aria-hidden="true" size={18} strokeWidth={1.7} />
    </a>
  );
}
