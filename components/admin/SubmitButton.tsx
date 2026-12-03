"use client";

import { useFormStatus } from "react-dom";

type Props = {
  children: React.ReactNode;
  pendingLabel?: string;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  className?: string;
  name?: string;
  value?: string;
};

const VARIANTS = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  ghost: "btn-ghost",
  danger: "border border-burgundy/30 text-burgundy hover:bg-blush/40",
};

export function SubmitButton({ children, pendingLabel = "Ukládám…", variant = "primary", className = "", name, value }: Props) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" name={name} value={value} disabled={pending} className={`btn ${VARIANTS[variant]} ${className}`}>
      {pending ? pendingLabel : children}
    </button>
  );
}
