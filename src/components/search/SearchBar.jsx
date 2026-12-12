import { useEffect, useRef, useState } from "react";
import { ArrowRight, Search } from "lucide-react";

export function SearchBar({
  initialQuery = "",
  onSearch,
  disabled = false,
  placeholder = "Enter an idea or domain (e.g., medicine reminder, AI crop disease)...",
}) {
  const [value, setValue] = useState(initialQuery);
  const inputRef = useRef(null);

  useEffect(() => {
    setValue(initialQuery);
  }, [initialQuery]);

  // Press '/' anywhere outside inputs to focus the command search bar
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (
        e.key === "/" &&
        tag !== "INPUT" &&
        tag !== "TEXTAREA" &&
        tag !== "SELECT"
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(value);
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full max-w-2xl">
      <div className="relative flex items-center rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-1.5 shadow-sm transition focus-within:border-[#F59E0B] focus-within:ring-4 focus-within:ring-[#FEF3C7]">
        <Search className="pointer-events-none ml-3 h-5 w-5 shrink-0 text-[#64748B]" />
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent px-3 py-2.5 text-sm sm:text-base text-[#0F172A] placeholder-[#94A3B8] focus:outline-none"
        />
        <kbd className="hidden sm:inline-flex mr-2 shrink-0 items-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-[11px] font-medium text-[#64748B]">
          /
        </kbd>
        <button
          type="submit"
          disabled={disabled}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#D97706] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#B45309] focus:outline-none focus:ring-2 focus:ring-[#F59E0B] disabled:opacity-50"
        >
          <span>Analyze</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
