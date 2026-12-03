import React from "react";
import { ChevronDown } from "lucide-react";

export function SelectDropdown({
  options = [],
  value,
  onChange,
  placeholder = "",
  disabled = false,
  size = "md", // 'sm' | 'md' | 'lg'
  mode = "light", // 'light' | 'dark' | 'glass'
  className = "",
  icon: Icon = null,
}) {
  const modeStyles = {
    light: {
      select: "border-slate-200 bg-white text-slate-700 hover:border-slate-300 focus:border-slate-900 focus:ring-1 focus:ring-slate-900",
      icon: "text-slate-400",
      chevron: "text-slate-400",
    },
    dark: {
      select: "border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-600 focus:border-slate-500 focus:ring-1 focus:ring-slate-500",
      icon: "text-slate-500",
      chevron: "text-slate-400",
    },
    glass: {
      select: "border-white/20 bg-white/10 text-white hover:bg-white/20 focus:border-white focus:ring-1 focus:ring-white backdrop-blur-md",
      icon: "text-white/70",
      chevron: "text-white/70",
    },
  };

  const sizeStyles = {
    sm: "h-8 text-xs px-2.5",
    md: "h-10 text-xs px-3",
    lg: "h-11 text-xs px-3.5",
  };

  const currentMode = modeStyles[mode] || modeStyles.light;
  const currentSize = sizeStyles[size] || sizeStyles.md;

  return (
    <div className={`relative inline-flex items-center w-full min-w-0 ${className}`}>
      {Icon && (
        <div className={`absolute left-3 flex items-center pointer-events-none z-10 ${currentMode.icon}`}>
          <Icon size={14} strokeWidth={2} />
        </div>
      )}
      <select
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        disabled={disabled}
        aria-label={placeholder || "Select option"}
        className={`w-full appearance-none rounded-md border font-semibold outline-none transition-all duration-200 cursor-pointer shadow-sm ${currentSize} ${
          Icon ? "pl-9" : ""
        } pr-8 ${currentMode.select} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        {placeholder && (
          <option value="" disabled className="text-slate-400">
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value} className="text-slate-900 bg-white">
            {option.label}
          </option>
        ))}
      </select>
      <div className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 ${currentMode.chevron}`}>
        <ChevronDown size={14} strokeWidth={1.5} />
      </div>
    </div>
  );
}
