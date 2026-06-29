import React from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { Brand } from "@/components/Brand";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  TicketPlus,
  History,
  ScanLine,
  UserCircle2,
  Shield,
  LogOut,
  Menu,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, testId: "nav-dashboard" },
  { to: "/book", label: "Book Ticket", icon: TicketPlus, testId: "nav-book" },
  { to: "/history", label: "Ticket History", icon: History, testId: "nav-history" },
  { to: "/scanner", label: "Gate Scanner", icon: ScanLine, testId: "nav-scanner" },
  { to: "/profile", label: "Profile", icon: UserCircle2, testId: "nav-profile" },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const onLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="gov-accent-bar" />
      <header className="gov-header sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/dashboard" data-testid="header-brand-link"><Brand inverse /></Link>

          <div className="flex items-center gap-3">
            {user?.role === "admin" && (
              <Link
                to="/admin"
                data-testid="header-admin-link"
                className="hidden sm:inline-flex items-center gap-2 text-sm font-medium text-blue-100 hover:text-white"
              >
                <Shield className="h-4 w-4" /> Admin Console
              </Link>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  data-testid="header-user-menu"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white text-sm font-medium"
                >
                  <div className="h-7 w-7 rounded-full bg-white text-blue-900 font-semibold text-xs flex items-center justify-center">
                    {user?.name?.[0]?.toUpperCase() || "U"}
                  </div>
                  <span className="hidden sm:inline">{user?.name}</span>
                  <Menu className="h-4 w-4 sm:hidden" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="text-xs text-slate-500">
                  Signed in as<br/>
                  <span className="text-slate-900 text-sm font-semibold">{user?.email}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/profile")} data-testid="menu-profile">
                  <UserCircle2 className="h-4 w-4 mr-2" /> Profile
                </DropdownMenuItem>
                {user?.role === "admin" && (
                  <DropdownMenuItem onClick={() => navigate("/admin")} data-testid="menu-admin">
                    <Shield className="h-4 w-4 mr-2" /> Admin Console
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onLogout} data-testid="menu-logout" className="text-red-600 focus:text-red-700">
                  <LogOut className="h-4 w-4 mr-2" /> Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-3">
          <nav className="bg-white border border-slate-200 rounded-lg p-3 sticky top-24" data-testid="sidebar-nav">
            {NAV.map((n) => {
              const Icon = n.icon;
              const active = location.pathname.startsWith(n.to);
              return (
                <NavLink
                  key={n.to}
                  to={n.to}
                  data-testid={n.testId}
                  className={`nav-item ${active ? "active" : ""}`}
                >
                  <Icon className="h-4 w-4" />
                  {n.label}
                </NavLink>
              );
            })}
            {user?.role === "admin" && (
              <>
                <div className="my-2 border-t border-slate-200" />
                <NavLink
                  to="/admin"
                  data-testid="nav-admin"
                  className={`nav-item ${location.pathname.startsWith("/admin") ? "active" : ""}`}
                >
                  <Shield className="h-4 w-4" /> Admin Console
                </NavLink>
              </>
            )}
          </nav>
        </aside>

        <main className="lg:col-span-9 min-w-0" data-testid="page-main">{children}</main>
      </div>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-xs text-slate-500 flex flex-col sm:flex-row gap-2 justify-between">
          <span>© {new Date().getFullYear()} PlatformPass — Portfolio Prototype</span>
          <span>This is a concept demo. No real railway, payment, or government systems are connected.</span>
        </div>
      </footer>
    </div>
  );
}
