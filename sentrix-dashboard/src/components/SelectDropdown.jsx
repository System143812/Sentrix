import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, X } from "lucide-react";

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
  multiple = false,
  isPopup = false, // When true, renders a centered modal/popup overlay instead of an anchored dropdown
  transparent = false, // When true, renders with a transparent background
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [dropUp, setDropUp] = useState(false);
  const containerRef = useRef(null);
  const dropdownRef = useRef(null);

  const modeStyles = {
    light: {
      trigger:
        "border-slate-200 bg-white text-slate-700 hover:border-slate-300 focus:border-slate-900 focus:ring-1 focus:ring-slate-900",
      dropdown: "bg-white border-slate-200 text-slate-800 shadow-2xl",
      optionHover: "hover:bg-slate-50 hover:text-slate-900",
      optionSelected: "bg-slate-100 text-slate-900 font-medium",
      icon: "text-slate-400",
      chevron: "text-slate-400",
    },
    dark: {
      trigger:
        "border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-600 focus:border-slate-500 focus:ring-1 focus:ring-slate-500",
      dropdown: "bg-slate-900 border-slate-700 text-slate-200 shadow-2xl",
      optionHover: "hover:bg-slate-800/60 hover:text-white",
      optionSelected: "bg-slate-800 text-white font-medium",
      icon: "text-slate-500",
      chevron: "text-slate-400",
    },
    glass: {
      trigger:
        "border-white/20 bg-white/10 text-white hover:bg-white/20 focus:border-white focus:ring-1 focus:ring-white backdrop-blur-md",
      dropdown:
        "bg-slate-900/95 border-white/10 text-white shadow-2xl backdrop-blur-xl",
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

  const triggerStyle = transparent
    ? mode === "dark"
      ? "border-slate-700 bg-transparent text-slate-200 hover:bg-slate-800/60 focus:border-slate-500 focus:ring-1 focus:ring-slate-500"
      : mode === "glass"
      ? "border-white/20 bg-transparent text-white hover:bg-white/10 focus:border-white focus:ring-1 focus:ring-white backdrop-blur-md"
      : "border-slate-200 bg-transparent text-slate-700 hover:bg-slate-50 focus:border-slate-900 focus:ring-1 focus:ring-slate-900"
    : currentMode.trigger;

  const selectedValues = multiple ? (Array.isArray(value) ? value : []) : [];
  const selectedOption = !multiple
    ? options.find((opt) => opt.value === value)
    : null;

  // Click outside to close (only for dropdown mode)
  useEffect(() => {
    if (!isOpen || isPopup) return;

    function handleClickOutside(event) {
      const isInsideTrigger =
        containerRef.current && containerRef.current.contains(event.target);
      const isInsideDropdown =
        dropdownRef.current && dropdownRef.current.contains(event.target);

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
  }, [isOpen, isPopup]);

  const handleToggle = () => {
    if (disabled) return;
    if (!isOpen && !isPopup && containerRef.current) {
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

  const handleSelect = (option, parentOption = null) => {
    if (option.disabled) return;
    if (multiple) {
      const current = Array.isArray(value) ? [...value] : [];

      if (parentOption) {
        // Child option
        const index = current.indexOf(option.value);
        if (index > -1) {
          current.splice(index, 1);
        } else {
          current.push(option.value);
        }

        // If all children are selected, select parent; otherwise unselect parent
        const childValues = parentOption.children.map((c) => c.value);
        const allSelected = childValues.every((cv) => current.includes(cv));
        const parentIndex = current.indexOf(parentOption.value);
        if (allSelected && parentIndex === -1) {
          current.push(parentOption.value);
        } else if (!allSelected && parentIndex > -1) {
          current.splice(parentIndex, 1);
        }
        onChange?.(current);
      } else {
        // Parent or regular option
        const hasChildren = option.children && option.children.length > 0;
        const targetValues = [
          option.value,
          ...(hasChildren ? option.children.map((c) => c.value) : []),
        ];
        const isCurrentlySelected = current.includes(option.value);

        if (isCurrentlySelected) {
          const next = current.filter((v) => !targetValues.includes(v));
          onChange?.(next);
        } else {
          const next = [...new Set([...current, ...targetValues])];
          onChange?.(next);
        }
      }
    } else {
      onChange?.(option.value);
      setIsOpen(false);
    }
  };

  const renderOptionItem = (option, parentOption = null) => {
    const isSelected = multiple
      ? selectedValues.includes(option.value)
      : option.value === value;
    const OptionIcon = option.icon;
    const isChild = Boolean(parentOption);
    const hasChildren = !isChild && option.children && option.children.length > 0;

    return (
      <React.Fragment key={option.value}>
        <div
          role="option"
          aria-selected={isSelected}
          onClick={() => handleSelect(option, parentOption)}
          className={`flex items-center justify-between ${isChild ? 'pl-8 pr-3 py-2' : 'px-3 py-2'} text-xs rounded-md cursor-pointer transition-colors ${
            option.disabled
              ? "opacity-40 cursor-not-allowed"
              : currentMode.optionHover
          } ${isSelected ? currentMode.optionSelected : ""}`}
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {multiple && (
              <div
                className={`grid ${isChild ? 'h-3.5 w-3.5' : 'h-3.5 w-3.5'} shrink-0 place-items-center rounded border transition-colors ${
                  isSelected
                    ? "bg-slate-900 border-slate-900 text-white"
                    : "border-slate-300 bg-white"
                }`}
              >
                {isSelected && (
                  <Check size={10} strokeWidth={2.5} />
                )}
              </div>
            )}
            {OptionIcon && (
              <OptionIcon
                size={14}
                className={`shrink-0 ${option.iconClassName || "text-current opacity-80"}`}
              />
            )}
            <div className="flex flex-col min-w-0 flex-1">
              <span className={isChild ? "font-medium text-current text-xs whitespace-normal break-words" : "font-medium text-current text-xs whitespace-normal break-words"}>
                {option.label}
              </span>
              {!isChild && option.description && (
                <span className="text-[11px] opacity-70 mt-0.5">
                  {option.description}
                </span>
              )}
            </div>
          </div>

          {!multiple && isSelected && (
            <Check
              size={14}
              className="shrink-0 ml-3 text-current"
              strokeWidth={2.5}
            />
          )}
        </div>

        {hasChildren && option.children.map((child) => renderOptionItem(child, option))}
      </React.Fragment>
    );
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

  const parentValues = multiple ? new Set(
    options
      .filter(opt => opt.children && opt.children.length > 0)
      .map(opt => opt.value)
  ) : new Set();
  const effectiveCount = multiple ? selectedValues.filter(val => !parentValues.has(val)).length : 0;

  // Render display label for trigger
  const renderTriggerLabel = () => {
    if (multiple) {
      if (selectedValues.length === 0) {
        return (
          <span className="text-slate-400 font-normal">{placeholder}</span>
        );
      }
      return (
        <span className="font-medium">
          {placeholder}
        </span>
      );
    }

    if (selectedOption) {
      return (
        <span className="flex items-center gap-2 font-medium">
          {selectedOption.icon && (
            <selectedOption.icon
              size={14}
              className={`shrink-0 ${selectedOption.iconClassName || ""}`}
            />
          )}
          {selectedOption.label}
        </span>
      );
    }

    return <span className="text-slate-400 font-normal">{placeholder}</span>;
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
        className={`w-full flex items-center justify-between rounded-md border font-medium outline-none transition-all duration-200 cursor-pointer text-left ${currentSize} ${
          Icon ? "pl-9" : "pl-3"
        } ${multiple && effectiveCount > 0 ? "pr-14" : "pr-8"} ${triggerStyle} ${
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

        <span className="truncate flex-1">{renderTriggerLabel()}</span>

        {multiple && effectiveCount > 0 && (
          <span className="pointer-events-none absolute right-8 top-1/2 -translate-y-1/2 text-xs font-medium opacity-80 whitespace-nowrap">
            ({effectiveCount})
          </span>
        )}

        <div
          className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          } ${currentMode.chevron}`}
        >
          <ChevronDown size={14} strokeWidth={1.5} />
        </div>
      </button>

      {/* Popup Overlay Mode (Centers on screen with backdrop blur for long names / rich details) */}
      {isOpen && isPopup && (
        <div
          data-testid="select-dropdown-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsOpen(false);
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fadeIn"
        >
          <div
            ref={dropdownRef}
            role="listbox"
            tabIndex={-1}
            className={`w-full max-w-md sm:max-w-lg rounded-md border p-4 shadow-2xl ${currentMode.dropdown} space-y-3`}
          >
            <div className="flex items-center justify-between border-b pb-2 border-slate-200/80">
              <div className="flex items-center gap-2 font-medium text-xs">
                {Icon && <Icon size={15} className={currentMode.icon} />}
                <span>{placeholder}</span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="grid h-6 w-6 place-items-center rounded-md hover:bg-slate-100 transition-colors text-slate-500"
                aria-label="Close popup"
              >
                <X size={15} />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto space-y-1 pr-1">
              {options.length === 0 ? (
                <div className="py-4 text-xs text-slate-400 text-center">
                  No options available
                </div>
              ) : (
                options.map((option) => renderOptionItem(option))
              )}
            </div>

            <div className="flex justify-end pt-1.5 border-t border-slate-200/80">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-3.5 py-1.5 bg-slate-900 text-white rounded-md text-xs font-medium hover:bg-black transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Standard Anchored Dropdown Mode */}
      {isOpen && !isPopup && (
        <div
          ref={dropdownRef}
          role="listbox"
          tabIndex={-1}
          className={`absolute left-0 right-0 z-40 max-h-64 overflow-y-auto rounded-md border py-1.5 shadow-2xl ${
            dropUp ? "bottom-full mb-1.5" : "top-full mt-1.5"
          } ${currentMode.dropdown}`}
        >
          {options.length === 0 ? (
            <div className="px-3 py-2 text-xs text-slate-400 text-center">
              No options available
            </div>
          ) : (
            options.map((option) => renderOptionItem(option))
          )}
        </div>
      )}
    </div>
  );
}
