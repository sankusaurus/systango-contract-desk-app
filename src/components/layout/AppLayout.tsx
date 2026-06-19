import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  CheckSquare2,
  ChevronLeft,
  FileText,
  FolderKanban,
  Gauge,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

const navigation = [
  { label: "Dashboard", to: "/", icon: Gauge },
  { label: "Matters", to: "/matters", icon: FolderKanban },
  { label: "Documents", to: "/documents", icon: FileText },
  { label: "Clause Library", to: "/clauses", icon: BookOpen },
  { label: "Risk Register", to: "/risks", icon: AlertTriangle },
  { label: "Decisions", to: "/approvals", icon: ShieldCheck },
  { label: "Tasks", to: "/tasks", icon: CheckSquare2 },
  { label: "Reports", to: "/reports", icon: BarChart3 },
  { label: "Settings", to: "/settings", icon: Settings },
];

function Sidebar({
  open,
  collapsed,
  onClose,
  onToggle,
}: {
  open: boolean;
  collapsed: boolean;
  onClose: () => void;
  onToggle: () => void;
}) {
  return (
    <>
      {open ? <button aria-label="Close navigation" onClick={onClose} className="fixed inset-0 z-40 bg-ink-950/40 lg:hidden" /> : null}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-white/10 bg-ink-950 text-white transition-all duration-200 lg:translate-x-0",
          collapsed ? "lg:w-20" : "lg:w-64",
          open ? "w-72 translate-x-0" : "w-72 -translate-x-full",
        )}
      >
        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-300 ring-1 ring-teal-400/20">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className={cn("min-w-0", collapsed && "lg:hidden")}>
            <p className="truncate text-sm font-bold">Systango</p>
            <p className="truncate text-xs text-slate-400">Contract Desk</p>
          </div>
          <button aria-label="Close navigation" onClick={onClose} className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden">
            <X className="h-4 w-4" />
          </button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          {navigation.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  isActive ? "bg-white/10 text-white shadow-sm" : "text-slate-400 hover:bg-white/5 hover:text-white",
                  collapsed && "lg:justify-center",
                )
              }
              title={collapsed ? label : undefined}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              <span className={cn(collapsed && "lg:hidden")}>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 p-3">
          <button
            onClick={onToggle}
            className="hidden w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-400 hover:bg-white/5 hover:text-white lg:flex"
          >
            <ChevronLeft className={cn("h-4 w-4 transition", collapsed && "rotate-180")} />
            <span className={cn(collapsed && "hidden")}>Collapse navigation</span>
          </button>
          <div className={cn("mt-2 rounded-2xl border border-white/10 bg-white/[0.04] p-3", collapsed && "lg:hidden")}>
            <p className="text-xs font-semibold text-white">Legal control room</p>
            <p className="mt-1 text-[11px] leading-4 text-slate-400">Agreement negotiations and recovery matters, clearly separated.</p>
          </div>
        </div>
      </aside>
    </>
  );
}

function Topbar({ onMenu }: { onMenu: () => void }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!location.pathname.startsWith("/matters")) setQuery("");
  }, [location.pathname]);

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    navigate(`/matters${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`);
  };

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center gap-4 border-b border-slate-200/80 bg-white/80 px-4 shadow-[0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-xl sm:px-6 lg:px-8">
      <button aria-label="Open navigation" onClick={onMenu} className="rounded-lg border border-slate-200 p-2 text-slate-600 lg:hidden">
        <Menu className="h-5 w-5" />
      </button>
      <form onSubmit={submitSearch} className="relative hidden max-w-xl flex-1 md:block">
        <button
          type="submit"
          aria-label="Submit global search"
          className="absolute left-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
        >
          <Search className="h-4 w-4" />
        </button>
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search clients, documents, clauses, issues, risks..."
          className="border-slate-200 bg-slate-50 pl-10 focus:bg-white"
          aria-label="Global search"
        />
      </form>
      <div className="ml-auto flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-xs font-semibold text-slate-900">Legal Operations</p>
          <p className="text-[11px] text-slate-500">Local workspace</p>
        </div>
        <Button asChild variant="accent" size="sm">
          <Link to="/matters?new=1">New matter</Link>
        </Button>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-900 text-xs font-bold text-white">LO</div>
      </div>
    </header>
  );
}

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,_rgba(20,184,166,0.07),_transparent_28%),linear-gradient(to_bottom,_#f8fafc,_#f4f7fb)]">
      <Sidebar
        open={mobileOpen}
        collapsed={collapsed}
        onClose={() => setMobileOpen(false)}
        onToggle={() => setCollapsed((value) => !value)}
      />
      <div className={cn("transition-all duration-200", collapsed ? "lg:pl-20" : "lg:pl-64")}>
        <Topbar onMenu={() => setMobileOpen(true)} />
        <main className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
