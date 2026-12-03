"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  Gem,
  Lock,
  Menu,
  ShieldCheck,
  X,
  Zap,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { InstallPromptModal } from "@/components/pwa/InstallPromptModal";
import { usePWAInstall } from "@/hooks/usePWAInstall";
import { AEVUM_EXPLORER_URL, AEVUM_FAUCET_URL } from "@/lib/blockchain/aevum";

export default function LandingPage() {
  const pwa = usePWAInstall();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#050807] text-[#F5F7F6] overflow-x-hidden">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#1B3029]/70 bg-[#050807]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="focus:outline-none">
            <BrandLogo size="md" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            <Link
              href="/"
              className="relative py-1 text-[#00D997] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-[#00D997]"
            >
              Home
            </Link>
            <Link
              href="#features"
              className="text-[#99A6A0] transition hover:text-[#F5F7F6]"
            >
              Features
            </Link>
            <Link
              href="#how-it-works"
              className="text-[#99A6A0] transition hover:text-[#F5F7F6]"
            >
              How It Works
            </Link>
            <Link
              href="/dashboard"
              className="text-[#99A6A0] transition hover:text-[#F5F7F6]"
            >
              App
            </Link>
            <Link
              href="/docs"
              className="text-[#99A6A0] transition hover:text-[#F5F7F6]"
            >
              Docs
            </Link>
            <Link
              href="/faq"
              className="text-[#99A6A0] transition hover:text-[#F5F7F6]"
            >
              FAQ
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => pwa.triggerInstall()}
              className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[#1B3029] bg-[#0B1210] px-4 py-2 text-xs font-semibold text-[#F5F7F6] transition hover:border-[#00D997]/60 hover:text-[#00D997]"
            >
              <span>{pwa.isInstalled ? "App Installed" : "Install App"}</span>
              <Download className="h-3.5 w-3.5 text-[#00D997]" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-lg border border-[#1B3029] bg-[#0B1210] text-[#F5F7F6]"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#1B3029] bg-[#0B1210] px-4 py-4 md:hidden">
            <div className="flex flex-col space-y-3 text-sm font-medium">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#00D997]"
              >
                Home
              </Link>
              <Link
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#99A6A0]"
              >
                Features
              </Link>
              <Link
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#99A6A0]"
              >
                How It Works
              </Link>
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#99A6A0]"
              >
                App
              </Link>
              <Link
                href="/docs"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#99A6A0]"
              >
                Docs
              </Link>
              <Link
                href="/faq"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#99A6A0]"
              >
                FAQ
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  pwa.triggerInstall();
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#00D997] px-4 py-2.5 text-xs font-semibold text-[#050807]"
              >
                <Download className="h-3.5 w-3.5" />
                Install PAYEID App
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
        {/* Glowing green planet horizon */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[-10%] top-8 h-[420px] w-[620px] rounded-full opacity-40 blur-3xl"
          style={{
            background:
              "radial-gradient(circle at 50% 40%, rgba(0, 217, 151, 0.35), rgba(11, 18, 16, 0) 70%)",
          }}
        />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
          {/* Hero Left */}
          <div className="lg:col-span-5 space-y-6 relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#1B3029] bg-[#0B1210] px-3.5 py-1.5 text-xs font-medium text-[#F5F7F6]">
              <span className="h-2 w-2 rounded-full bg-[#00D997]" />
              <span>Aevum Builder Challenge #1</span>
            </div>

            <h1 className="font-heading text-4xl font-bold tracking-tight text-[#F5F7F6] sm:text-5xl lg:text-[54px] lg:leading-[1.06]">
              Verified Payments.
              <br />
              <span className="text-[#00D997]">Zero</span> Guesswork.
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-[#99A6A0] sm:text-lg">
              PAYEID lets you create, verify and receive stablecoin payments with
              complete confidence — on Aevum.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => pwa.triggerInstall()}
                className="inline-flex items-center gap-2 rounded-full bg-[#00D997] px-6 py-3.5 text-sm font-semibold text-[#050807] shadow-[0_0_24px_rgba(0,217,151,0.3)] transition hover:bg-[#20E6A0]"
              >
                <Download className="h-4 w-4" />
                <span>{pwa.isInstalled ? "PAYEID Installed" : "Install PAYEID App"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full border border-[#1B3029] bg-[#0B1210] px-6 py-3.5 text-sm font-semibold text-[#F5F7F6] transition hover:border-[#00D997]/60"
              >
                <span>Explore Web App</span>
                <ExternalLink className="h-4 w-4 text-[#99A6A0]" />
              </Link>
            </div>

            <div className="flex items-center gap-3.5 pt-2">
              <div className="flex -space-x-2.5">
                {["GD", "AK", "ML", "SR"].map((initials, idx) => (
                  <div
                    key={initials}
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#050807] text-[10px] font-bold text-[#050807]"
                    style={{
                      backgroundColor:
                        idx % 2 === 0 ? "#00D997" : idx === 1 ? "#20E6A0" : "#99A6A0",
                    }}
                  >
                    {initials}
                  </div>
                ))}
              </div>
              <p className="text-xs leading-snug text-[#99A6A0]">
                Built for builders, creators
                <br />
                and businesses on QDay Aevum.
              </p>
            </div>
          </div>

          {/* Hero Right — Product Preview Mockups */}
          <div className="lg:col-span-7 relative flex items-center justify-center">
            {/* Glowing Planet Rim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-8 right-6 h-64 w-64 rounded-full border border-[#00D997]/25 bg-gradient-to-b from-[#00D997]/15 to-transparent blur-[1px]"
            />

            <div className="relative w-full max-w-2xl">
              {/* Laptop Dashboard Frame */}
              <div className="rounded-2xl border border-[#1B3029] bg-[#0B1210] p-2.5 shadow-2xl">
                <div className="rounded-xl border border-[#1B3029] bg-[#050807] overflow-hidden">
                  <div className="grid grid-cols-12">
                    {/* Mini Sidebar */}
                    <div className="hidden sm:flex col-span-3 flex-col justify-between border-r border-[#1B3029] bg-[#0B1210] p-3">
                      <div className="space-y-3">
                        <BrandLogo size="sm" />
                        <div className="space-y-1 text-[11px]">
                          <div className="rounded-lg bg-[#00D997]/15 border border-[#00D997]/30 px-2.5 py-1.5 font-medium text-[#00D997]">
                            Dashboard
                          </div>
                          {["Invoices", "Transactions", "Identity", "Settings"].map(
                            (label) => (
                              <div
                                key={label}
                                className="px-2.5 py-1.5 text-[#99A6A0]"
                              >
                                {label}
                              </div>
                            )
                          )}
                        </div>
                      </div>
                      <div className="rounded-lg border border-[#1B3029] bg-[#050807] p-2 text-[10px]">
                        <div className="flex items-center gap-1.5 text-[#00D997] font-medium">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#00D997]" />
                          Connected
                        </div>
                        <p className="text-[#99A6A0] mt-0.5">Aevum Testnet</p>
                      </div>
                    </div>

                    {/* Mini Dashboard Body */}
                    <div className="col-span-12 sm:col-span-9 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="font-heading text-sm font-bold text-[#F5F7F6]">
                            Welcome back, Great!
                          </p>
                          <p className="text-[10px] text-[#99A6A0]">
                            Here&apos;s what&apos;s happening with your payments.
                          </p>
                        </div>
                        <span className="rounded-full border border-[#1B3029] bg-[#0D1714] px-2.5 py-1 text-[10px] font-medium text-[#F5F7F6]">
                          0x82A...91D2
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div className="rounded-xl border border-[#1B3029] bg-[#0D1714] p-2.5">
                          <p className="text-[10px] text-[#99A6A0]">Total Received</p>
                          <p className="mt-1 font-heading text-sm font-bold text-[#F5F7F6]">
                            $1,240.00
                          </p>
                          <p className="text-[10px] text-[#00D997]">↑ tUSD8</p>
                        </div>
                        <div className="rounded-xl border border-[#1B3029] bg-[#0D1714] p-2.5">
                          <p className="text-[10px] text-[#99A6A0]">Paid Invoices</p>
                          <p className="mt-1 font-heading text-sm font-bold text-[#F5F7F6]">
                            12
                          </p>
                          <p className="text-[10px] text-[#00D997]">Verified</p>
                        </div>
                        <div className="rounded-xl border border-[#1B3029] bg-[#0D1714] p-2.5">
                          <p className="text-[10px] text-[#99A6A0]">Pending</p>
                          <p className="mt-1 font-heading text-sm font-bold text-[#F5F7F6]">
                            3
                          </p>
                          <p className="text-[10px] text-[#99A6A0]">On-chain</p>
                        </div>
                      </div>

                      {/* Mini Revenue Overview Chart */}
                      <div className="rounded-xl border border-[#1B3029] bg-[#0D1714] p-3">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-medium text-[#F5F7F6]">
                            Revenue Overview
                          </span>
                          <span className="rounded border border-[#1B3029] bg-[#050807] px-2 py-0.5 text-[#99A6A0]">
                            Last 7 days
                          </span>
                        </div>
                        <svg
                          viewBox="0 0 320 76"
                          className="mt-2 w-full h-16"
                          aria-hidden="true"
                        >
                          <defs>
                            <linearGradient id="heroArea" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#00D997" stopOpacity="0.35" />
                              <stop offset="100%" stopColor="#00D997" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          <path
                            d="M0 62 C 45 55, 70 40, 110 46 C 145 52, 185 18, 225 22 C 260 26, 285 45, 320 34 L 320 76 L 0 76 Z"
                            fill="url(#heroArea)"
                          />
                          <path
                            d="M0 62 C 45 55, 70 40, 110 46 C 145 52, 185 18, 225 22 C 260 26, 285 45, 320 34"
                            fill="none"
                            stroke="#00D997"
                            strokeWidth="2.5"
                          />
                          <circle cx="225" cy="22" r="4" fill="#20E6A0" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Overlapping Mobile Phone Preview */}
              <div className="hidden sm:flex flex-col justify-between absolute -bottom-6 -right-3 w-44 rounded-[26px] border-2 border-[#1B3029] bg-[#050807] p-3.5 shadow-2xl payeid-glow">
                <div className="text-center space-y-1 pt-2">
                  <div className="flex justify-center">
                    <BrandLogo size="sm" showWordmark={false} />
                  </div>
                  <p className="font-heading text-xs font-bold tracking-wide">
                    PAYEID
                  </p>
                  <p className="text-[10px] text-[#99A6A0]">
                    Secure. Simple. On-Chain.
                  </p>
                </div>

                <div className="my-5 flex justify-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#00D997]/40 bg-[#00D997]/10">
                    <ShieldCheck className="h-7 w-7 text-[#00D997]" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Link
                    href="/dashboard"
                    className="flex w-full items-center justify-center gap-1 rounded-full bg-[#00D997] py-2 text-[11px] font-semibold text-[#050807] transition hover:bg-[#20E6A0]"
                  >
                    Get Started <ArrowRight className="h-3 w-3" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => pwa.triggerInstall()}
                    className="flex w-full items-center justify-center gap-1 text-[10px] text-[#99A6A0] hover:text-[#F5F7F6]"
                  >
                    <Download className="h-3 w-3 text-[#00D997]" />
                    Install the App
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Feature Strip */}
      <section
        id="features"
        className="border-y border-[#1B3029] bg-[#0B1210]/60 py-10"
      >
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#1B3029] bg-[#0D1714] text-[#00D997]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-heading text-sm font-bold text-[#F5F7F6]">
                Verified Recipients
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#99A6A0]">
                Make sure you&apos;re paying the right person.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#1B3029] bg-[#0D1714] text-[#00D997]">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-heading text-sm font-bold text-[#F5F7F6]">
                Instant Stablecoin Payments
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#99A6A0]">
                Send and receive tUSD8 directly on Aevum.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#1B3029] bg-[#0D1714] text-[#00D997]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-heading text-sm font-bold text-[#F5F7F6]">
                Transparent Transaction Records
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#99A6A0]">
                Built with on-chain trust and verifiable receipts.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#1B3029] bg-[#0D1714] text-[#00D997]">
              <Gem className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-heading text-sm font-bold text-[#F5F7F6]">
                One Seamless Payment Flow
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#99A6A0]">
                From invoice creation to on-chain confirmation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* The Complete Solution Section */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-2xl border border-[#1B3029] bg-[#0B1210] p-8 text-center payeid-glow">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#00D997] text-[#050807] shadow-[0_0_24px_rgba(0,217,151,0.45)]">
                <Check className="h-7 w-7 stroke-[3]" />
              </div>
              <h3 className="mt-5 font-heading text-xl font-bold text-[#F5F7F6]">
                Payment Successful!
              </h3>
              <p className="mt-1.5 text-sm text-[#99A6A0]">
                Your transaction has been confirmed on Aevum.
              </p>
              <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#1B3029] bg-[#050807] px-3.5 py-1.5 text-xs text-[#00D997]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Direct tUSD8 Settlement • Chain ID 44005
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <span className="inline-block rounded-full border border-[#00D997]/40 bg-[#00D997]/10 px-3.5 py-1 text-[11px] font-semibold tracking-wider text-[#00D997] uppercase">
              THE COMPLETE SOLUTION
            </span>
            <div className="border-l-2 border-[#00D997] pl-5">
              <h2 className="font-heading text-3xl font-bold tracking-tight text-[#F5F7F6] sm:text-4xl">
                Create. Pay. Confirm.
              </h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-[#99A6A0]">
                From invoices to confirmations, PAYEID makes stablecoin payments
                simple, secure and verifiable.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-t border-[#1B3029] bg-[#0B1210]/40 py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-heading text-2xl font-bold text-[#F5F7F6] sm:text-3xl">
              How PAYEID Works
            </h2>
            <p className="mt-2 text-sm text-[#99A6A0]">
              One end-to-end payment flow on QDay Aevum Testnet.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              {
                step: "01",
                title: "Create Invoice",
                desc: "Register your @handle and create an exact tUSD8 invoice on-chain.",
              },
              {
                step: "02",
                title: "Share Payment Link",
                desc: "Send a public /pay/[id] link or QR code to your customer.",
              },
              {
                step: "03",
                title: "Verify Recipient",
                desc: "Customer sees your @handle matched against the snapshotted wallet.",
              },
              {
                step: "04",
                title: "Pay",
                desc: "Approve exact tUSD8 amount and settle directly to the merchant.",
              },
              {
                step: "05",
                title: "Receive Confirmation",
                desc: "Both parties get an immutable Aevum transaction hash and receipt.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-5"
              >
                <span className="font-heading text-xs font-bold text-[#00D997]">
                  {item.step}
                </span>
                <h3 className="mt-2 font-heading text-base font-bold text-[#F5F7F6]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#99A6A0]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Install App & Security Sections */}
      <section id="download" className="border-t border-[#1B3029] py-16">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-7 space-y-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#00D997]">
              Installable Web Application
            </span>
            <h2 className="font-heading text-2xl font-bold text-[#F5F7F6]">
              Install PAYEID Directly From Your Browser
            </h2>
            <p className="text-sm leading-relaxed text-[#99A6A0]">
              PAYEID is a Progressive Web App (PWA). Install it from Chrome, Edge,
              Brave, or Safari Add to Home Screen to launch it in standalone app
              mode on desktop or mobile.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => pwa.triggerInstall()}
                className="inline-flex items-center gap-2 rounded-full bg-[#00D997] px-5 py-2.5 text-xs font-semibold text-[#050807] transition hover:bg-[#20E6A0]"
              >
                <Download className="h-4 w-4" />
                {pwa.isInstalled ? "Already Installed" : "Install PAYEID App"}
              </button>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full border border-[#1B3029] bg-[#0B1210] px-5 py-2.5 text-xs font-semibold text-[#F5F7F6] transition hover:border-[#00D997]/50"
              >
                Open Web App <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div
            id="security"
            className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-7 space-y-4"
          >
            <span className="text-xs font-semibold uppercase tracking-wider text-[#00D997]">
              Security & Non-Custodial Settlement
            </span>
            <h2 className="font-heading text-2xl font-bold text-[#F5F7F6]">
              Signed by Your Wallet. Verified on Aevum.
            </h2>
            <p className="text-sm leading-relaxed text-[#99A6A0]">
              PAYEID never requests seed phrases or private keys and never holds
              custody of funds. Every invoice snapshots the recipient wallet on-chain,
              and <code className="text-[#F5F7F6]">tUSD8</code> transfers directly
              from payer to recipient on QDay Aevum Testnet (Chain ID 44005).
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
              <a
                href={AEVUM_FAUCET_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#1B3029] bg-[#0B1210] px-4 py-2 font-medium text-[#F5F7F6] hover:border-[#00D997]/50"
              >
                Get Test Tokens <ExternalLink className="h-3.5 w-3.5 text-[#00D997]" />
              </a>
              <span className="text-[#99A6A0]">
                QDay Aevum Testnet — Test Tokens Only
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1B3029] bg-[#0B1210] py-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="space-y-1.5">
            <BrandLogo size="sm" />
            <p className="text-xs text-[#99A6A0]">
              Verified Payments. Zero Guesswork. • QDay Aevum Testnet (Test Tokens Only)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-[#99A6A0]">
            <Link href="/docs#about" className="hover:text-[#F5F7F6]">
              About
            </Link>
            <Link href="/docs" className="hover:text-[#F5F7F6]">
              Documentation
            </Link>
            <a
              href="https://github.com/qday-io"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F5F7F6]"
            >
              GitHub
            </a>
            <a
              href={AEVUM_EXPLORER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F5F7F6]"
            >
              Aevum Testnet
            </a>
            <Link href="/faq" className="hover:text-[#F5F7F6]">
              FAQ
            </Link>
            <Link href="/docs#terms" className="hover:text-[#F5F7F6]">
              Terms
            </Link>
            <Link href="/docs#privacy" className="hover:text-[#F5F7F6]">
              Privacy
            </Link>
          </div>
        </div>
      </footer>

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
