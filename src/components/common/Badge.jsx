import { Check, Minus, X } from "lucide-react";

export function Badge({ status, active = false, onClick }) {
  const baseClass =
    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition";

  if (status === "checked") {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${baseClass} bg-[#ECFDF5] text-[#047857] ${
          active ? "ring-2 ring-[#047857]/40" : "hover:bg-[#D1FAE5]"
        }`}
      >
        <Check className="h-3.5 w-3.5 stroke-[2.25]" />
        <span>checked</span>
      </button>
    );
  }

  if (status === "unchecked") {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${baseClass} bg-[#FFF1F2] text-[#BE123C] ${
          active ? "ring-2 ring-[#BE123C]/40" : "hover:bg-[#FFE4E6]"
        }`}
      >
        <X className="h-3.5 w-3.5 stroke-[2.25]" />
        <span>unchecked</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${baseClass} bg-[#F1F5F9] text-[#475569] ${
        active ? "ring-2 ring-[#64748B]/40" : "hover:bg-[#E2E8F0]"
      }`}
    >
      <Minus className="h-3.5 w-3.5" />
      <span>not stated</span>
    </button>
  );
}
