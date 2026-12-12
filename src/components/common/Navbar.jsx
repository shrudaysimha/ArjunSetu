import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function TargetBridgeMark({ size = 26 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Bridge arch / drawn bow */}
      <path
        d="M4.5 22.5C8.5 13.5 23.5 13.5 27.5 22.5"
        stroke="#0F172A"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      {/* Left & right bridge piers framing the gap */}
      <path
        d="M4.5 22.5V26.5M4.5 22.5H11.5M27.5 22.5V26.5M20.5 22.5H27.5"
        stroke="#0F172A"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Arjun precision arrow bridging the center gap */}
      <path
        d="M16 26.5V6"
        stroke="#F59E0B"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M11.5 10.5L16 5L20.5 10.5"
        stroke="#D97706"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Navbar() {
  const { user, role, signOut } = useAuth();

  const navLinkClass = ({ isActive }) =>
    `whitespace-nowrap px-3 sm:px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]/50 ${
      isActive
        ? "bg-[#FEF3C7] text-[#0F172A] shadow-2xs"
        : "text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100/80"
    }`;

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-2 sm:gap-4 px-4 sm:px-6">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]/50"
        >
          <TargetBridgeMark />
          <span className="font-display text-sm sm:text-base font-bold tracking-tight text-[#0F172A]">
            ARJUN SETU
          </span>
          <span className="hidden sm:inline-flex items-center rounded-full border border-amber-200 bg-[#FFFBEB] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#B45309]">
            BETA
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex min-w-0 items-center gap-1 overflow-x-auto rounded-full border border-slate-200/80 bg-[#F8FAFC]/80 p-1"
        >
          <NavLink to="/search" className={navLinkClass}>
            Search
          </NavLink>
          <NavLink to="/submit" className={navLinkClass}>
            Submit Project
          </NavLink>
          <NavLink to="/dashboard" className={navLinkClass}>
            Judge &amp; Analytics
          </NavLink>
        </nav>

        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              <span className="hidden md:inline-flex items-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 font-mono text-[11px] font-medium uppercase text-[#475569]">
                {role}
              </span>
              <button
                type="button"
                onClick={signOut}
                className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#0F172A] transition hover:bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
              >
                Sign out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-[#0F172A] px-3.5 py-1.5 text-xs sm:text-sm font-medium text-white shadow-xs transition hover:bg-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
