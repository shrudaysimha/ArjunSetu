import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

function TargetBridgeMark() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M4.5 22.5C8.5 13.5 23.5 13.5 27.5 22.5"
        stroke="#0F172A"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      <path
        d="M4.5 22.5V26.5M4.5 22.5H11.5M27.5 22.5V26.5M20.5 22.5H27.5"
        stroke="#0F172A"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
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
    `px-3 py-1.5 rounded-md text-sm font-medium transition ${
      isActive
        ? "bg-[#FEF3C7] text-[#0F172A]"
        : "text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]"
    }`;

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-[#E2E8F0] bg-[#FFFFFF]">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-[#0F172A]"
        >
          <TargetBridgeMark />
          <span>Arjun Setu</span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          <NavLink to="/" end className={navLinkClass}>
            Search
          </NavLink>
          <NavLink to="/submit" className={navLinkClass}>
            Submit Project
          </NavLink>
          <NavLink to="/dashboard" className={navLinkClass}>
            Dashboard
          </NavLink>
        </nav>

        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              <span className="hidden sm:inline-flex items-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 font-mono text-xs font-medium text-[#475569]">
                {role}
              </span>
              <button
                type="button"
                onClick={signOut}
                className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#0F172A] transition hover:bg-[#F8FAFC]"
              >
                Sign out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-[#D97706] px-3.5 py-1.5 text-sm font-medium text-white shadow-xs transition hover:bg-[#B45309]"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
