"use client";

import React, { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, Map, LogOut, Menu, X } from "lucide-react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname(); // <-- Gets the current route
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const { data: session, status } = useSession({
    required: true,
    onUnauthenticated() {
      router.push("/login");
    },
  });

  if (status === "loading") {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-gregori-green border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const user = session?.user;

  return (
    <div className="flex h-screen overflow-hidden bg-background">

      {/* Mobile Top Bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-border flex items-center justify-between px-6 z-50">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gregori-green flex items-center justify-center">
            <span className="text-background font-serif italic">S</span>
          </div>
          <span className="text-xl font-serif tracking-tight text-gregori-green">SmartSeason</span>
        </Link>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-gregori-green">
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-border flex flex-col transform transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
      `}>
        <div className="p-8 hidden md:block">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gregori-green flex items-center justify-center">
              <span className="text-background font-serif italic">S</span>
            </div>
            <span className="text-xl font-serif tracking-tight text-gregori-green">
              SmartSeason
            </span>
          </Link>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-20 md:mt-4">
          {/* Overview: Visible to all */}
          <SidebarLink
            href="/dashboard"
            icon={<LayoutDashboard size={18} />}
            label="Overview"
            active={pathname === "/dashboard"}
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Master Directory: Admin Only */}
          {user?.role === "ADMIN" && (
            <SidebarLink
              href="/dashboard/fields"
              icon={<Map size={18} />}
              label="Master Directory"
              // Using startsWith keeps it active even if they are viewing a specific field (e.g., /dashboard/fields/5)
              active={pathname.startsWith("/dashboard/fields")}
              onClick={() => setIsMobileMenuOpen(false)}
            />
          )}
        </nav>

        {/* User Profile & Logout Bottom Section */}
        <div className="p-4 border-t border-border bg-white">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center text-gregori-green font-serif font-bold shrink-0">
              {user?.name?.[0].toUpperCase()}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-semibold text-foreground truncate">{user?.name}</span>
              <span className="text-[10px] tracking-widest uppercase text-muted">{user?.role?.replace("_", " ")}</span>
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="mt-2 w-full flex items-center gap-3 px-4 py-3 text-sm text-muted hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pt-16 md:pt-0 relative">
        <div className="max-w-7xl mx-auto p-6 md:p-12 relative z-0">
          {children}
        </div>
      </main>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-30 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
}

function SidebarLink({ href, icon, label, active = false, onClick }: { href: string, icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-sm font-medium ${active
          ? "bg-gregori-green text-white shadow-md shadow-gregori-green/20"
          : "text-muted hover:text-gregori-green hover:bg-background"
        }`}
    >
      {icon}
      {label}
    </Link>
  );
}