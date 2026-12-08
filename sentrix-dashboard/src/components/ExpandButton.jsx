import { ChevronDown } from "lucide-react";

export function ExpandButton({
  isExpanded = false,
  onClick,
  title,
  className = "",
  ...props
}) {
  return (
    <button
      className={`grid h-11 w-11 sm:h-10 sm:w-10 place-items-center rounded-md border shadow-sm transition-all duration-300 active:scale-95 ${
        isExpanded
          ? "rotate-180 border-slate-900 bg-slate-900 text-white shadow-lg shadow-slate-900/20"
          : "border-slate-200 bg-white text-slate-400 hover:border-slate-400 hover:text-slate-900"
      } ${className}`}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(e);
      }}
      title={title || (isExpanded ? "Collapse details" : "Expand details")}
      type="button"
      aria-expanded={isExpanded}
      {...props}
    >
      <ChevronDown
        size={18}
        strokeWidth={2.5}
        className={isExpanded ? "chevron-collapse-hint" : "chevron-hint"}
      />
    </button>
  );
}
