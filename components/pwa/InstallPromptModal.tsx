"use client";

import React from "react";
import { CheckCircle2, Download, Share, Smartphone, X } from "lucide-react";

interface InstallPromptModalProps {
  open: boolean;
  onClose: () => void;
  isInstalled: boolean;
  isIOS: boolean;
  canNativeInstall: boolean;
  onInstallClick: () => void;
}

export function InstallPromptModal({
  open,
  onClose,
  isInstalled,
  isIOS,
  canNativeInstall,
  onInstallClick,
}: InstallPromptModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#1B3029] bg-[#0B1210] p-6 text-[#F5F7F6] shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#1B3029] bg-[#0D1714] text-[#00D997]">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h2 id="pwa-install-title" className="font-heading text-lg font-bold">
                Install PAYEID App
              </h2>
              <p className="text-xs text-[#99A6A0]">
                Progressive Web App • Standalone Mode
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#99A6A0] transition hover:bg-[#0D1714] hover:text-[#F5F7F6]"
            aria-label="Close install instructions"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm text-[#99A6A0]">
          {isInstalled ? (
            <div className="flex items-center gap-3 rounded-xl border border-[#00D997]/30 bg-[#0D1714] p-4 text-[#F5F7F6]">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#00D997]" />
              <p>
                PAYEID is already installed on this device and running in app mode.
              </p>
            </div>
          ) : canNativeInstall ? (
            <div className="space-y-4">
              <p>
                Install PAYEID directly from your browser for quick access to invoices,
                recipient verification, and on-chain receipts.
              </p>
              <button
                type="button"
                onClick={onInstallClick}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#00D997] px-5 py-3 font-semibold text-[#050807] transition hover:bg-[#20E6A0]"
              >
                <Download className="h-4 w-4" />
                Install Now
              </button>
            </div>
          ) : isIOS ? (
            <div className="space-y-3 rounded-xl border border-[#1B3029] bg-[#0D1714] p-4">
              <p className="font-medium text-[#F5F7F6]">
                Install on iPhone or iPad (Safari):
              </p>
              <ol className="list-inside list-decimal space-y-2 text-xs leading-relaxed">
                <li className="flex items-start gap-2">
                  <span>1. Tap the</span>
                  <span className="inline-flex items-center gap-1 rounded border border-[#1B3029] bg-[#050807] px-1.5 py-0.5 text-[#F5F7F6]">
                    <Share className="h-3 w-3 text-[#00D997]" /> Share
                  </span>
                  <span>button in Safari&apos;s toolbar.</span>
                </li>
                <li>2. Scroll down and tap &ldquo;Add to Home Screen&rdquo;.</li>
                <li>3. Tap &ldquo;Add&rdquo; in the top-right corner to launch PAYEID.</li>
              </ol>
            </div>
          ) : (
            <div className="space-y-3 rounded-xl border border-[#1B3029] bg-[#0D1714] p-4">
              <p className="font-medium text-[#F5F7F6]">
                Install from your browser menu:
              </p>
              <ol className="space-y-2 text-xs leading-relaxed">
                <li>
                  1. Open your browser menu (Chrome, Edge, or Brave) or look for the
                  install icon in the address bar.
                </li>
                <li>2. Select &ldquo;Install PAYEID&rdquo; or &ldquo;Install app&rdquo;.</li>
                <li>
                  3. PAYEID will launch in a standalone window. Note: wallet connections
                  and Aevum Testnet transactions still require an active internet
                  connection.
                </li>
              </ol>
            </div>
          )}

          <p className="text-[11px] text-[#99A6A0]">
            Wallet signatures, balance checks, and Aevum Testnet transactions require an
            active internet connection.
          </p>
        </div>
      </div>
    </div>
  );
}
