import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";

export function SelectDropdown({
  options = [],
  value,
  onChange,
  placeholder = "Select option",
  disabled = false,
  size = "md", // 'sm' | 'md' | 'lg'
  mode = "light", // 'light' | 'dark' | 'glass'
  className = "",
  icon: Icon = null,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [dropUp, setDropUp] = useState(false);
  const containerRef = useRef(null);
  const dropdownRef = useRef(null);

  const modeStyles = {
    light: {
      trigger: "border-slate-200 bg-white text-slate-700 hover:border-slate-300 focus:border-slate-900 focus:ring-1 focus:ring-slate-900",
      dropdown: "bg-white border-slate-200 text-slate-800 shadow-2xl",
      optionHover: "hover:bg-slate-50 hover:text-slate-900",
      optionSelected: "bg-slate-100 text-slate-900 font-medium",
      icon: "text-slate-400",
      chevron: "text-slate-400",
    },
    dark: {
      trigger: "border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-600 focus:border-slate-500 focus:ring-1 focus:ring-slate-500",
      dropdown: "bg-slate-900 border-slate-700 text-slate-200 shadow-2xl",
      optionHover: "hover:bg-slate-800/60 hover:text-white",
      optionSelected: "bg-slate-800 text-white font-medium",
      icon: "text-slate-500",
      chevron: "text-slate-400",
    },
    glass: {
      trigger: "border-white/20 bg-white/10 text-white hover:bg-white/20 focus:border-white focus:ring-1 focus:ring-white backdrop-blur-md",
      dropdown: "bg-slate-900/95 border-white/10 text-white shadow-2xl backdrop-blur-xl",
      optionHover: "hover:bg-white/5 hover:text-white",
      optionSelected: "bg-white/15 text-white font-medium",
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

  const selectedOption = options.find((opt) => opt.value === value);

  // Click outside to close
  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event) {
      const isInsideTrigger = containerRef.current && containerRef.current.contains(event.target);
      const isInsideDropdown = dropdownRef.current && dropdownRef.current.contains(event.target);

      if (!isInsideTrigger && !isInsideDropdown) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isOpen]);

  const handleToggle = () => {
    if (disabled) return;
    if (!isOpen && containerRef.current) {
      const triggerRect = containerRef.current.getBoundingClientRect();
      const estimatedHeight = Math.min(options.length * 36 + 16, 256);
      const spaceBelow = window.innerHeight - triggerRect.bottom;
      const headerOffset = 70;
      const spaceAbove = triggerRect.top - headerOffset;

      // If no space below and enough space above, drop up
      if (spaceBelow < estimatedHeight && spaceAbove >= estimatedHeight) {
        setDropUp(true);
      } else {
        setDropUp(false);
      }
    }
    setIsOpen((prev) => !prev);
  };

  const handleSelect = (option) => {
    if (option.disabled) return;
    onChange?.(option.value);
    setIsOpen(false);
  };

  const handleKeyDown = (e) => {
    if (disabled) return;
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
      e.preventDefault();
      handleToggle();
    } else if (e.key === "Escape" && isOpen) {
      e.preventDefault();
      setIsOpen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative inline-flex items-center w-full min-w-0 ${className}`}
    >
      {/* Trigger Button */}
      <button
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={placeholder || "Select option"}
        disabled={disabled}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        className={`w-full flex items-center justify-between rounded-md border font-semibold outline-none transition-all duration-200 cursor-pointer shadow-sm text-left ${currentSize} ${
          Icon ? "pl-9" : "pl-3"
        } pr-8 ${currentMode.trigger} ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        {Icon && (
          <div
            className={`absolute left-3 flex items-center pointer-events-none ${currentMode.icon}`}
          >
            <Icon size={14} strokeWidth={2} />
          </div>
        )}

        <span className="truncate flex-1">
          {selectedOption ? (
            <span className="flex items-center gap-2">
              {selectedOption.icon && (
                <selectedOption.icon size={14} className="shrink-0" />
              )}
              {selectedOption.label}
            </span>
          ) : (
            <span className="text-slate-400 font-normal">{placeholder}</span>
          )}
        </span>

        <div
          className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          } ${currentMode.chevron}`}
        >
          <ChevronDown size={14} strokeWidth={1.5} />
        </div>
      </button>

      {/* Pure CSS Anchored Dropdown:
          - Positioned relative to the button container.
          - Scrolls naturally with the page (never sticks to screen).
          - Respects space (drops up if no space below and space above permits). */}
      {isOpen && (
        <div
          ref={dropdownRef}
          role="listbox"
          tabIndex={-1}
          className={`absolute left-0 right-0 z-40 max-h-64 overflow-y-auto rounded-lg border py-1.5 shadow-2xl ${
            dropUp ? "bottom-full mb-1.5" : "top-full mt-1.5"
          } ${currentMode.dropdown}`}
        >
          {options.length === 0 ? (
            <div className="px-3 py-2 text-xs text-slate-400 text-center">
              No options available
            </div>
          ) : (
            options.map((option) => {
              const isSelected = option.value === value;
              const OptionIcon = option.icon;

              return (
                <div
                  key={option.value}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(option)}
                  className={`flex items-center justify-between px-3 py-2 text-xs cursor-pointer transition-colors duration-100 ${
                    option.disabled ? "opacity-40 cursor-not-allowed" : currentMode.optionHover
                  } ${isSelected ? currentMode.optionSelected : ""}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    {OptionIcon && (
                      <OptionIcon size={14} className="shrink-0 text-current opacity-80" />
                    )}
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="truncate">{option.label}</span>
                      {option.description && (
                        <span className="text-[10px] opacity-60 truncate">
                          {option.description}
                        </span>
                      )}
                    </div>
                  </div>

                  {isSelected && (
                    <Check size={14} className="shrink-0 ml-2 text-current" strokeWidth={2.5} />
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
