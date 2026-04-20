import React from "react";

const M3Button = ({
  variant = "primary",
  size = "md",
  children,
  icon: Icon,
  onClick,
  className = "",
}) => {
  // Base styles following the Apple rounded pill aesthetic
  const base =
    "inline-flex items-center justify-center font-bold transition-all active:scale-95 rounded-full gap-2 duration-300";

  const variants = {
    // Uses the Apple Green accent; text-bank-bg ensures contrast on the bright green
    primary:
      "bg-bank-accent text-bank-bg hover:brightness-105 shadow-lg shadow-bank-accent/10",

    // Uses the system surface/hover colors
    secondary:
      "bg-bank-surface text-bank-cream hover:bg-bank-hover border border-bank-border",

    // Subtle accent text without a background
    ghost: "text-bank-accent hover:bg-bank-accent/10",

    // System-style danger (red) - remains consistent regardless of theme
    danger:
      "bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20",
  };

  const sizes = {
    sm: "px-4 py-1.5 text-[10px] uppercase tracking-wider",
    md: "px-6 py-2.5 text-xs uppercase tracking-widest",
    lg: "px-8 py-3.5 text-sm uppercase tracking-widest shadow-lg",
  };

  return (
    <button
      onClick={onClick}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {Icon && <Icon size={size === "sm" ? 14 : 18} />}
      {children}
    </button>
  );
};

export default M3Button;
