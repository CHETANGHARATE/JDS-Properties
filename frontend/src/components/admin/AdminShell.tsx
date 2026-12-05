"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  ExternalLink,
  FileText,
  FolderTree,
  History,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import { useAdminAuth } from "./AdminAuthProvider";

interface AdminShellProps {
  title: string;
  children: ReactNode;
}

export function AdminShell({ title, children }: AdminShellProps) {
  const { user, loading, hasPermission, logout } = useAdminAuth();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-surface-grey flex items-center justify-center">
        <div className="text-sm font-medium text-navy-primary animate-pulse">
          Loading JDS Admin CRM...
        </div>
      </div>
    );
  }

  const navItems = [
    { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, perm: "dashboard.view" },
    { href: "/admin/properties", label: "Properties", icon: Building2, perm: "properties.view" },
    { href: "/admin/enquiries", label: "Enquiry CRM", icon: MessageSquare, perm: "enquiries.view" },
    { href: "/admin/categories", label: "Categories", icon: FolderTree, perm: "categories.manage" },
    { href: "/admin/locations", label: "Locations", icon: MapPin, perm: "locations.manage" },
    { href: "/admin/content", label: "Website Content", icon: FileText, perm: "content.manage" },
    { href: "/admin/settings", label: "Settings & SMTP", icon: Settings, perm: "settings.manage" },
    { href: "/admin/users", label: "Team & Roles", icon: ShieldCheck, perm: "users.manage" },
    { href: "/admin/audit-logs", label: "Audit Logs", icon: History, perm: "audit_logs.view" },
  ].filter((item) => hasPermission(item.perm));

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-navy-primary text-white">
      <div className="p-4 border-b border-white/10 flex items-center justify-between gap-2 bg-navy-secondary">
        <div className="flex items-center gap-3 min-w-0">
          <div className="bg-white rounded-md p-1 shrink-0 border border-luxury-gold/50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/jds-logo.png"
              alt="JDS Properties"
              width={36}
              height={36}
              className="w-9 h-9 object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="font-serif text-lg font-bold text-white tracking-tight truncate">
              JDS Properties
            </div>
            <div className="text-[10px] uppercase tracking-widest text-luxury-gold font-semibold">
              Admin CRM
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1 text-white/70 hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm font-medium transition-colors ${
                active
                  ? "bg-navy-secondary text-luxury-gold border-l-2 border-luxury-gold font-semibold"
                  : "text-white/85 hover:bg-navy-hover hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-3 bg-navy-secondary/50">
        <Link
          href="/en"
          target="_blank"
          className="flex items-center justify-between px-3 py-2 rounded-md bg-navy-secondary text-xs text-white/90 hover:text-luxury-gold border border-white/10 transition-colors"
        >
          <span>View Public Website</span>
          <ExternalLink className="w-3.5 h-3.5 text-luxury-gold" />
        </Link>
        <div className="text-xs text-white/70 truncate">
          <div className="font-semibold text-white truncate">{user.name}</div>
          <div className="truncate text-luxury-gold/90">{user.roles[0]?.name ?? "Team Member"}</div>
        </div>
        <button
          type="button"
          onClick={() => void logout()}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md border border-white/25 text-xs font-semibold text-white hover:border-luxury-gold hover:text-luxury-gold transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-grey flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full">{renderSidebarContent()}</div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-border-subtle px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md text-navy-primary hover:bg-surface-grey"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-navy-primary truncate">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-3 text-xs text-ink-muted">
            <span className="hidden sm:inline">{user.email}</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
