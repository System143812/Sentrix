import { ChevronDown } from "lucide-react";
import { ICON_TONES } from "../styles/tones.js";

export function ExpandableRowCard({
  id,
  isExpanded = false,
  onToggle,
  title,
  subtitle,
  icon: Icon,
  iconTone = "blue",
  rightContent,
  children,
  disabled = false,
  className = "",
}) {
  return (
    <article
      className={`rounded-md transition-all duration-200 border border-slate-200/70 bg-white shadow-sm ${
        isExpanded ? "bg-slate-100/60 shadow-sm border-slate-300" : ""
      } ${className}`}
    >
      <div
        className={`group flex items-center justify-between gap-4 px-4 py-4 sm:px-6 cursor-pointer transition-all duration-200 hover:bg-slate-100/80 ${
          disabled ? "pointer-events-none opacity-60" : ""
        }`}
        onClick={() => !disabled && onToggle?.(id)}
      >
        <div className="flex items-center gap-4 min-w-0">
          <button
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-md border shadow-sm transition-all duration-300 active:scale-95 ${
              isExpanded
                ? "rotate-180 border-slate-900 bg-slate-900 text-white shadow-lg shadow-slate-900/20"
                : "border-slate-200 bg-white text-slate-400 hover:border-slate-400 hover:text-slate-900"
            }`}
            onClick={(e) => {
              e.stopPropagation();
              !disabled && onToggle?.(id);
            }}
            title={isExpanded ? "Collapse details" : "Expand details"}
            type="button"
            aria-expanded={isExpanded}
          >
            <ChevronDown
              size={18}
              strokeWidth={2.5}
              className={isExpanded ? "chevron-collapse-hint" : "chevron-hint"}
            />
          </button>

          {Icon ? (
            <span
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-md border shadow-sm ${
                ICON_TONES[iconTone] || ICON_TONES.blue
              }`}
            >
              <Icon size={20} strokeWidth={2.25} />
            </span>
          ) : null}

          <div className="min-w-0">
            <h4 className="text-base font-semibold text-slate-800 tracking-tight truncate">
              {title}
            </h4>
            {subtitle ? (
              <p className="mt-0.5 text-xs text-slate-500 truncate">
                {subtitle}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {rightContent}
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-slate-200 bg-slate-50 px-4 py-5 sm:px-6 transition-all duration-300">
          {children}
        </div>
      )}
    </article>
  );
}
