"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  CheckCircle2,
  Download,
  FileText,
  Home,
  LayoutDashboard,
  Search,
  Settings,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { InstallPromptModal } from "@/components/pwa/InstallPromptModal";
import { WalletStatusBanner } from "@/components/wallet/WalletStatusBanner";
import { usePWAInstall } from "@/hooks/usePWAInstall";
import { useWallet } from "@/hooks/useWallet";
import { useNetwork } from "@/hooks/useNetwork";
import { useIdentity } from "@/hooks/useIdentity";
import { shortenAddress } from "@/lib/utils/token";

const DESKTOP_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/invoices", label: "Invoices", icon: FileText },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/identity", label: "Identity", icon: ShieldCheck },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

const MOBILE_NAV = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/invoices", label: "Invoices", icon: FileText },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { address, isConnected, isConnecting, connectInjected } = useWallet();
  const { isWrongNetwork, switchToAevum } = useNetwork();
  const { identity, isRegistered } = useIdentity(address);
  const pwa = usePWAInstall();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/invoices?q=${encodeURIComponent(q)}` : "/invoices");
  };

  return (
    <div className="min-h-screen bg-[#050807] text-[#F5F7F6] flex flex-col md:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-[#1B3029] bg-[#0B1210] z-30">
        <div className="flex h-16 items-center px-6 border-b border-[#1B3029]">
          <Link href="/" className="focus:outline-none">
            <BrandLogo size="md" />
          </Link>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-5 overflow-y-auto">
          {DESKTOP_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-[#00D997]/15 text-[#00D997] border border-[#00D997]/30"
                    : "text-[#99A6A0] border border-transparent hover:bg-[#0D1714] hover:text-[#F5F7F6]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 space-y-3 border-t border-[#1B3029]">
          {/* Install App Sidebar Card */}
          <div className="rounded-xl border border-[#1B3029] bg-[#0D1714] p-3.5">
            <p className="text-xs font-semibold text-[#F5F7F6]">Install App</p>
            <p className="mt-0.5 text-[11px] text-[#99A6A0]">
              Get the full standalone experience.
            </p>
            <button
              type="button"
              onClick={() => pwa.triggerInstall()}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#00D997] px-3 py-2 text-xs font-semibold text-[#050807] transition hover:bg-[#20E6A0]"
            >
              <Download className="h-3.5 w-3.5" />
              {pwa.isInstalled ? "App Installed" : "Download"}
            </button>
          </div>

          {/* Connected Identity / Wallet Footer */}
          <Link
            href="/identity"
            className="flex items-center gap-3 rounded-xl border border-[#1B3029] bg-[#050807] p-2.5 transition hover:border-[#00D997]/40"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#00D997]/15 text-xs font-bold text-[#00D997] border border-[#00D997]/30">
              {isRegistered && identity?.handle
                ? identity.handle.slice(0, 2).toUpperCase()
                : "PE"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <p className="truncate text-xs font-semibold text-[#F5F7F6]">
                  {isRegistered && identity?.handle
                    ? `@${identity.handle}`
                    : isConnected
                    ? "Unregistered"
                    : "Not Connected"}
                </p>
                {isRegistered && (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#00D997]" />
                )}
              </div>
              <p className="truncate text-[11px] text-[#99A6A0]">
                {address ? shortenAddress(address) : "Connect wallet"}
              </p>
            </div>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        {/* Desktop & Mobile Top Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[#1B3029] bg-[#050807]/90 px-4 backdrop-blur-md md:px-8">
          <div className="flex items-center gap-3 md:hidden">
            <Link href="/">
              <BrandLogo size="sm" />
            </Link>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex items-center gap-2 rounded-xl border border-[#1B3029] bg-[#0B1210] px-3 py-2 w-full max-w-sm focus-within:border-[#00D997]/50"
          >
            <Search className="h-4 w-4 text-[#99A6A0]" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Invoices..."
              className="w-full bg-transparent text-xs text-[#F5F7F6] placeholder-[#99A6A0] focus:outline-none"
            />
            <kbd className="rounded border border-[#1B3029] bg-[#050807] px-1.5 py-0.5 text-[10px] text-[#99A6A0]">
              Ctrl + K
            </kbd>
          </form>

          <div className="flex items-center gap-2.5">
            {isConnected && isWrongNetwork ? (
              <button
                type="button"
                onClick={switchToAevum}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-200 transition hover:bg-amber-500/20"
              >
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                Switch to Aevum
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1B3029] bg-[#0D1714] px-3 py-1.5 text-xs font-medium text-[#F5F7F6]">
                <span className="h-2 w-2 rounded-full bg-[#00D997]" />
                <span className="hidden sm:inline">Aevum Testnet</span>
                <span className="sm:hidden">Aevum</span>
              </span>
            )}

            <Link
              href="/transactions"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#1B3029] bg-[#0D1714] text-[#99A6A0] transition hover:border-[#00D997]/40 hover:text-[#F5F7F6]"
              aria-label="Recent on-chain activity"
            >
              <Bell className="h-4 w-4" />
            </Link>

            {isConnected && address ? (
              <Link
                href="/settings"
                className="inline-flex items-center gap-2 rounded-xl border border-[#1B3029] bg-[#0D1714] px-3 py-1.5 text-xs font-medium text-[#F5F7F6] transition hover:border-[#00D997]/40"
              >
                <Wallet className="h-3.5 w-3.5 text-[#00D997]" />
                <span>
                  {isRegistered && identity?.handle
                    ? `@${identity.handle}`
                    : shortenAddress(address)}
                </span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={connectInjected}
                disabled={isConnecting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#00D997] px-3.5 py-2 text-xs font-semibold text-[#050807] transition hover:bg-[#20E6A0] disabled:opacity-60"
              >
                <Wallet className="h-3.5 w-3.5" />
                {isConnecting ? "Connecting..." : "Connect"}
              </button>
            )}
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 px-4 py-5 pb-24 md:px-8 md:py-7 md:pb-10">
          <div className="mx-auto max-w-6xl space-y-6">
            <WalletStatusBanner />
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-[#1B3029] bg-[#050807]/95 px-2 py-2 backdrop-blur-md md:hidden"
      >
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-medium transition ${
                active ? "text-[#00D997]" : "text-[#99A6A0] hover:text-[#F5F7F6]"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
              {active && (
                <span className="absolute -bottom-2 h-0.5 w-8 rounded-full bg-[#00D997]" />
              )}
            </Link>
          );
        })}
      </nav>

      <InstallPromptModal
        open={pwa.showInstructions}
        onClose={() => pwa.setShowInstructions(false)}
        isInstalled={pwa.isInstalled}
        isIOS={pwa.isIOS}
        canNativeInstall={pwa.canNativeInstall}
        onInstallClick={pwa.triggerInstall}
      />
    </div>
  );
}
