import { Link } from "react-router-dom";
import { TargetBridgeMark } from "./Navbar";

export function Footer() {
  return (
    <footer className="border-t border-[#E2E8F0] bg-[#FFFFFF]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 py-10 md:grid-cols-3">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <TargetBridgeMark size={20} />
            <span className="font-display text-sm font-bold tracking-tight text-[#0F172A]">
              ARJUN SETU
            </span>
          </div>
          <p className="max-w-xs text-xs leading-relaxed text-[#64748B]">
            Evidence-backed hackathon intelligence engine mapping repositories,
            research papers, and post-mortems to surface real whitespace.
          </p>
        </div>

        <div className="space-y-2.5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Workspace
          </p>
          <ul className="space-y-1.5 text-xs font-medium text-[#0F172A]">
            <li>
              <Link to="/search" className="hover:text-[#D97706]">
                Search &amp; Gap Matrix
              </Link>
            </li>
            <li>
              <Link to="/submit" className="hover:text-[#D97706]">
                Submit Project
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:text-[#D97706]">
                Judge &amp; Analytics Dashboard
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="hover:text-[#D97706]">
                Privacy &amp; Source Attribution
              </Link>
            </li>
            <li>
              <Link to="/takedown" className="hover:text-[#D97706]">
                Request Takedown
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 md:text-right">
          <p className="text-[11px] text-[#64748B]">
            Every claim is linked to primary source documentation.
          </p>
        </div>
      </div>
    </footer>
  );
}
