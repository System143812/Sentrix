import React, { useRef, useEffect, useState } from "react";

export function SegmentedControl({
  options = [],
  value,
  onChange,
  mode = "light", // 'light' | 'dark' | 'glass'
  size = "md", // 'sm' | 'md' | 'lg'
  stretch = false,
  iconization = false, // Explicit trigger prop for icon-only collapse on mobile
  className = "",
}) {
  const containerRef = useRef(null);
  const buttonRefs = useRef({});
  const [indicatorStyle, setIndicatorStyle] = useState({
    left: 0,
    width: 0,
    opacity: 0,
  });

  useEffect(() => {
    const activeBtn = buttonRefs.current[value];
    if (activeBtn) {
      setIndicatorStyle({
        left: activeBtn.offsetLeft,
        width: activeBtn.offsetWidth,
        opacity: 1,
      });
    }
  }, [value, options]);

  const modeStyles = {
    light: {
      container:
        "bg-transparent ring-1 ring-inset ring-slate-200/80 text-slate-700",
      button: "text-slate-600 hover:text-slate-900 bg-transparent",
      active: "text-white font-bold",
      indicator: "bg-slate-900 shadow-sm",
    },
    dark: {
      container:
        "bg-transparent ring-1 ring-inset ring-slate-800 text-slate-300",
      button: "text-slate-400 hover:text-white bg-transparent",
      active: "text-slate-950 font-bold",
      indicator: "bg-white shadow-sm",
    },
    glass: {
      container:
        "bg-transparent ring-1 ring-inset ring-white/20 backdrop-blur-md text-white",
      button: "text-white/70 hover:text-white bg-transparent",
      active: "text-slate-950 font-bold",
      indicator: "bg-white shadow-md",
    },
  };

  const sizeStyles = {
    sm: "h-8 text-xs px-2.5",
    md: "h-10 text-xs px-3.5 sm:px-3.5",
    lg: "h-11 text-sm px-4",
  };

  const currentMode = modeStyles[mode] || modeStyles.light;
  const currentSize = sizeStyles[size] || sizeStyles.md;

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label="Segmented control"
      className={`relative inline-flex items-center rounded-md p-0 gap-1 overflow-hidden transition-all ${
        stretch ? "w-full max-w-lg" : "w-full sm:w-fit"
      } ${currentMode.container} ${className}`}
    >
      {/* Sliding Active Indicator Pill */}
      <div
        className={`absolute top-0 bottom-0 rounded-md transition-all duration-300 ease-in-out ${currentMode.indicator}`}
        style={{
          left: `${indicatorStyle.left}px`,
          width: `${indicatorStyle.width}px`,
          opacity: indicatorStyle.opacity,
        }}
      />

      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(el) => (buttonRefs.current[opt.value] = el)}
            role="tab"
            aria-selected={isActive}
            type="button"
            title={opt.label}
            aria-label={opt.label}
            onClick={() => onChange?.(opt.value)}
            className={`relative z-10 flex items-center justify-center rounded-md font-semibold transition-colors duration-200 cursor-pointer ${currentSize} ${
              stretch ? "flex-1" : "flex-1 sm:flex-initial"
            } ${isActive ? currentMode.active : currentMode.button}`}
          >
            {opt.icon && (
              <span
                className={
                  opt.label
                    ? iconization
                      ? "sm:mr-1.5 shrink-0"
                      : "mr-1.5 shrink-0"
                    : "shrink-0"
                }
              >
                {opt.icon}
              </span>
            )}
            {opt.label && (
              <span
                className={
                  iconization ? "hidden sm:inline truncate" : "truncate"
                }
              >
                {opt.label}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
