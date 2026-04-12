import React from 'react';

const M3Button = ({ variant = 'primary', size = 'md', children, icon: Icon, onClick, className = "" }) => {
  const base = "inline-flex items-center justify-center font-medium transition-all active:scale-95 rounded-full gap-2";
  
  const variants = {
    primary: "bg-[#a7c957] text-[#386641] hover:bg-[#f2e8cf] shadow-lg",
    secondary: "bg-white/10 text-[#f2e8cf] hover:bg-white/20 border border-white/10",
    ghost: "text-[#a7c957] hover:bg-[#a7c957]/10",
    danger: "bg-red-500/20 text-red-200 border border-red-500/30 hover:bg-red-500/40"
  };

  const sizes = {
    sm: "px-4 py-1.5 text-xs",
    md: "px-6 py-3 text-sm",
    lg: "px-8 py-4 text-base shadow-xl"
  };

  return (
    <button 
      onClick={onClick}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {Icon && <Icon size={size === 'sm' ? 14 : 18} />}
      {children}
    </button>
  );
};

export default M3Button; // Ensure this is here!