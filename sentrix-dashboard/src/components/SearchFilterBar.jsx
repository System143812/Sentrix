import { Search, X } from "lucide-react";
import { SelectDropdown } from "./SelectDropdown.jsx";

/**
 * A professional, high-end centralized search and filter bar component.
 * Features dynamic result count badges, clear buttons, filter dropdowns, and flexible mode/size parameters.
 */
export function SearchFilterBar({
  query,
  onQueryChange,
  filters = [],
  count,
  placeholder = "Search...",
  className = "",
  actionButton,
  size = "md", // 'sm' | 'md' | 'lg'
  showIcon = true,
  clearable = true,
  mode = "light", // 'light' | 'dark' | 'glass'
}) {
  const modeStyles = {
    light: {
      input: "border-slate-200 bg-white text-slate-700 placeholder:text-slate-400 focus:border-slate-900 focus:ring-1 focus:ring-slate-900",
      icon: "text-slate-400 group-focus-within:text-slate-900",
      clear: "text-slate-400 hover:bg-slate-100 hover:text-slate-900",
    },
    dark: {
      input: "border-slate-700 bg-slate-900 text-white placeholder:text-slate-500 focus:border-slate-500 focus:ring-1 focus:ring-slate-500",
      icon: "text-slate-500 group-focus-within:text-white",
      clear: "text-slate-500 hover:bg-slate-800 hover:text-white",
    },
    glass: {
      input: "border-white/20 bg-white/10 text-white placeholder:text-white/60 focus:border-white focus:ring-1 focus:ring-white backdrop-blur-md",
      icon: "text-white/60 group-focus-within:text-white",
      clear: "text-white/60 hover:bg-white/20 hover:text-white",
    },
  };

  const sizeStyles = {
    sm: "h-8 text-xs",
    md: "h-10 text-xs",
    lg: "h-11 text-xs",
  };

  const getCountTextColor = (val) => {
    if (val === 0) return "text-slate-400";
    if (val < 10) return "text-blue-600";
    return "text-emerald-600";
  };

  const currentMode = modeStyles[mode] || modeStyles.light;
  const currentSize = sizeStyles[size] || sizeStyles.md;

  return (
    <div className={`flex min-w-0 flex-wrap items-center gap-3 ${className}`}>
      {/* Search Input with Integrated Results Count and Clear Button */}
      <div className="relative group w-full sm:flex-1 sm:min-w-[280px] min-w-0">
        {showIcon && (
          <Search
            className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 transition-colors z-10 ${currentMode.icon}`}
            size={size === "sm" ? 14 : 16}
            strokeWidth={1.5}
          />
        )}
        <input
          className={`${currentSize} w-full rounded-md border font-medium outline-none transition-all duration-200 shadow-sm ${
            showIcon ? "pl-10" : "pl-3.5"
          } ${
            query && count != null ? 'pr-24 sm:pr-28' : query ? 'pr-12' : count != null ? 'pr-16 sm:pr-20' : 'pr-4'
          } ${currentMode.input}`}
          onChange={(event) => onQueryChange?.(event.target.value)}
          placeholder={placeholder}
          value={query}
        />

        {/* Right Action Cluster: Clear button + Results Badge */}
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
          {clearable && query ? (
            <button
              className={`grid h-7 w-7 place-items-center rounded transition-all ${currentMode.clear}`}
              onClick={() => onQueryChange?.("")}
              type="button"
              aria-label="Clear search"
              title="Clear search"
            >
              <X size={14} strokeWidth={2} />
            </button>
          ) : null}

          {count != null ? (
            <span
              className={`text-xs font-semibold tabular-nums px-2 select-none ${getCountTextColor(
                count,
              )}`}
              title={`${count} results found`}
            >
              {count} {count === 1 ? "result" : "results"}
            </span>
          ) : null}
        </div>
      </div>

      {/* Filter Dropdowns & Action Button - Side-cluster on desktop */}
      {(filters.length > 0 || actionButton) && (
        <div className="flex w-full sm:w-auto sm:flex-none flex-wrap items-center gap-2 min-w-0">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {filters.map((filter) => (
              <div className="w-full sm:flex-1 min-w-0" key={filter.id}>
                <SelectDropdown
                  options={filter.options}
                  value={filter.value}
                  onChange={filter.onChange}
                  size={size}
                  mode={mode}
                  icon={filter.icon}
                />
              </div>
            ))}
            {actionButton}
          </div>
        </div>
      )}
    </div>
  );
}
