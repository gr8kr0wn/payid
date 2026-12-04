"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  LogOut,
  Palette,
  Shield,
  UserCheck,
  Wallet,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { InstallPromptModal } from "@/components/pwa/InstallPromptModal";
import { useWallet } from "@/hooks/useWallet";
import { useNetwork } from "@/hooks/useNetwork";
import { useIdentity } from "@/hooks/useIdentity";
import { usePWAInstall } from "@/hooks/usePWAInstall";
import {
  AEVUM_CHAIN_ID,
  AEVUM_EXPLORER_URL,
  AEVUM_FAUCET_URL,
} from "@/lib/blockchain/aevum";
import { formatTQDAY, formatTUSD8, shortenAddress } from "@/lib/utils/token";

type SettingsTab = "identity" | "notifications" | "security" | "appearance";

export default function SettingsPage() {
  const [tab, setTab] = useState<SettingsTab>("identity");
  const [notifyPayments, setNotifyPayments] = useState(true);
  const [copiedWallet, setCopiedWallet] = useState(false);

  const {
    address,
    isConnected,
    connectInjected,
    disconnect,
    tqdayBalance,
    tusd8Balance,
  } = useWallet();
  const { isWrongNetwork, switchToAevum } = useNetwork();
  const { identity, isRegistered } = useIdentity(address);
  const pwa = usePWAInstall();

  const copyAddress = () => {
    if (!address) return;
    navigator.clipboard.writeText(address);
    setCopiedWallet(true);
    setTimeout(() => setCopiedWallet(false), 1500);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#F5F7F6]">Settings</h1>
          <p className="mt-1 text-sm text-[#99A6A0]">
            Manage your PAYEID identity, connected wallet, and network preferences.
          </p>
        </div>

        {/* Settings Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#1B3029] pb-3">
          {[
            { id: "identity", label: "Identity", icon: UserCheck },
            { id: "notifications", label: "Notifications", icon: Bell },
            { id: "security", label: "Security", icon: Shield },
            { id: "appearance", label: "Appearance", icon: Palette },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as SettingsTab)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition ${
                  active
                    ? "bg-[#00D997]/15 text-[#00D997] border border-[#00D997]/30"
                    : "text-[#99A6A0] hover:bg-[#0D1714] hover:text-[#F5F7F6]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {tab === "identity" && (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* PAYEID Identity Card */}
            <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-6 space-y-4">
              <h2 className="font-heading text-base font-bold text-[#F5F7F6]">
                PAYEID Identity
              </h2>
              {isConnected && isRegistered && identity ? (
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#00D997]/40 bg-[#050807] font-bold text-[#00D997]">
                      {identity.handle.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-[#F5F7F6]">
                          @{identity.handle}
                        </span>
                        <CheckCircle2 className="h-4 w-4 text-[#00D997]" />
                      </div>
                      <p className="text-xs text-[#00D997]">Registered • Verified</p>
                    </div>
                  </div>
                  <Link
                    href="/identity"
                    className="rounded-xl border border-[#1B3029] bg-[#050807] px-3.5 py-2 text-xs font-medium text-[#F5F7F6] hover:border-[#00D997]/50"
                  >
                    View Proof
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-[#99A6A0]">
                    {isConnected
                      ? "No PAYEID handle registered for this wallet yet."
                      : "Connect your wallet to view or register your PAYEID handle."}
                  </p>
                  <Link
                    href="/identity"
                    className="inline-flex rounded-full bg-[#00D997] px-4 py-2 text-xs font-semibold text-[#050807]"
                  >
                    {isConnected ? "Register Handle" : "Go to Identity"}
                  </Link>
                </div>
              )}
            </div>

            {/* Connected Wallet & Network Card */}
            <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-6 space-y-4">
              <h2 className="font-heading text-base font-bold text-[#F5F7F6]">
                Your Wallets & Network
              </h2>
              {isConnected && address ? (
                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between rounded-xl border border-[#1B3029] bg-[#050807] p-3.5">
                    <div className="flex items-center gap-2.5">
                      <Wallet className="h-4 w-4 text-[#00D997]" />
                      <span className="font-mono text-[#F5F7F6]">
                        {shortenAddress(address, 7, 5)}
                      </span>
                      <span className="rounded-full bg-[#00D997]/15 px-2 py-0.5 text-[10px] font-semibold text-[#00D997]">
                        Primary
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={copyAddress}
                      className="inline-flex items-center gap-1 text-[#99A6A0] hover:text-[#F5F7F6]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      {copiedWallet ? "Copied" : "Copy"}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[#1B3029] bg-[#050807] p-3">
                      <p className="text-[#99A6A0]">tUSD8 Balance</p>
                      <p className="mt-1 font-semibold text-[#F5F7F6]">
                        {formatTUSD8(tusd8Balance)} tUSD8
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#1B3029] bg-[#050807] p-3">
                      <p className="text-[#99A6A0]">tQDAY Gas</p>
                      <p className="mt-1 font-semibold text-[#F5F7F6]">
                        {formatTQDAY(tqdayBalance)} tQDAY
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-[#99A6A0]">
                      Network: QDay Aevum (Chain ID {AEVUM_CHAIN_ID})
                    </span>
                    {isWrongNetwork && (
                      <button
                        type="button"
                        onClick={switchToAevum}
                        className="text-[#00D997] underline"
                      >
                        Switch Network
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => disconnect()}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 py-2.5 text-xs font-semibold text-red-300 hover:bg-red-500/20"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Disconnect Wallet
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={connectInjected}
                  className="rounded-full bg-[#00D997] px-5 py-2.5 text-xs font-semibold text-[#050807]"
                >
                  Connect Wallet
                </button>
              )}
            </div>
          </div>
        )}

        {tab === "notifications" && (
          <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-6 space-y-4 max-w-xl">
            <h2 className="font-heading text-base font-bold">Notifications</h2>
            <label className="flex items-center justify-between gap-4 rounded-xl border border-[#1B3029] bg-[#050807] p-4 cursor-pointer">
              <div>
                <p className="text-sm font-medium text-[#F5F7F6]">
                  Payment & Invoice Alerts
                </p>
                <p className="text-xs text-[#99A6A0]">
                  Highlight newly confirmed tUSD8 settlements in your session.
                </p>
              </div>
              <input
                type="checkbox"
                checked={notifyPayments}
                onChange={(e) => setNotifyPayments(e.target.checked)}
                className="h-4 w-4 accent-[#00D997]"
              />
            </label>
          </div>
        )}

        {tab === "security" && (
          <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-6 space-y-3 max-w-2xl text-xs leading-relaxed text-[#99A6A0]">
            <h2 className="font-heading text-base font-bold text-[#F5F7F6]">
              Security & Non-Custodial Settlement
            </h2>
            <p>
              PAYEID never accesses private keys or seed phrases. Every handle
              registration, invoice creation, ERC-20 approval, and payment is signed
              explicitly by your connected wallet.
            </p>
            <p>
              Customer payments approve the exact invoice amount in{" "}
              <code className="text-[#F5F7F6]">tUSD8</code> and transfer directly to
              the snapshotted recipient address stored in{" "}
              <code className="text-[#F5F7F6]">PayEIDInvoice</code>.
            </p>
          </div>
        )}

        {tab === "appearance" && (
          <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-6 space-y-4 max-w-xl">
            <h2 className="font-heading text-base font-bold">Appearance & App</h2>
            <div className="flex items-center justify-between rounded-xl border border-[#1B3029] bg-[#050807] p-4 text-xs">
              <span className="text-[#99A6A0]">Theme</span>
              <span className="font-semibold text-[#00D997]">
                PAYEID Dark (#050807)
              </span>
            </div>
            <button
              type="button"
              onClick={() => pwa.triggerInstall()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#00D997] px-4 py-2.5 text-xs font-semibold text-[#050807]"
            >
              <Download className="h-3.5 w-3.5" />
              {pwa.isInstalled ? "App Installed" : "Install PAYEID PWA"}
            </button>
          </div>
        )}

        {/* Support & Testnet Links */}
        <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
          <span className="text-[#99A6A0]">
            QDay Aevum Testnet — Test Tokens Only
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={AEVUM_FAUCET_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#00D997] hover:underline"
            >
              Get Test Tokens <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href={AEVUM_EXPLORER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#F5F7F6] hover:underline"
            >
              Aevum Explorer <ExternalLink className="h-3 w-3" />
            </a>
            <Link href="/docs" className="text-[#99A6A0] hover:text-[#F5F7F6]">
              Documentation
            </Link>
            <Link href="/faq" className="text-[#99A6A0] hover:text-[#F5F7F6]">
              FAQ
            </Link>
          </div>
        </div>
      </div>

      <InstallPromptModal
        open={pwa.showInstructions}
        onClose={() => pwa.setShowInstructions(false)}
        isInstalled={pwa.isInstalled}
        isIOS={pwa.isIOS}
        canNativeInstall={pwa.canNativeInstall}
        onInstallClick={pwa.triggerInstall}
      />
    </AppShell>
  );
}
