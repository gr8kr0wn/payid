import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

const FAQS = [
  {
    q: "What is PAYEID?",
    a: "PAYEID is an on-chain stablecoin invoicing and recipient verification app running on QDay Aevum Testnet. Merchants register a @handle, create exact tUSD8 invoices, and receive direct wallet-to-wallet payments with verifiable receipts.",
  },
  {
    q: "Does the verified badge mean KYC or government identity?",
    a: "No. The verified badge confirms that the merchant established cryptographic wallet control of that @handle via an on-chain registration transaction.",
  },
  {
    q: "Does PAYEID hold funds in escrow?",
    a: "No. PayEIDInvoice transfers exact tUSD8 directly from the customer's wallet to the invoice's snapshotted recipient wallet in a single transaction.",
  },
  {
    q: "Can an invoice be paid twice or after it expires?",
    a: "No. The smart contract rejects duplicate payments, expired invoices, and cancelled invoices.",
  },
  {
    q: "How do I install PAYEID as an app?",
    a: "Click 'Install PAYEID App' on the landing page or 'Install App' in the dashboard sidebar. Supported browsers prompt a native PWA installation; on iOS Safari, use Share → Add to Home Screen.",
  },
];

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-[#050807] text-[#F5F7F6]">
      <header className="border-b border-[#1B3029] bg-[#0B1210]">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
          <Link href="/">
            <BrandLogo size="md" />
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#00D997] px-4 py-2 text-xs font-semibold text-[#050807]"
          >
            Open Web App
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-[#99A6A0] hover:text-[#F5F7F6]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
        </Link>

        <h1 className="font-heading text-3xl font-bold">Frequently Asked Questions</h1>

        <div className="space-y-4">
          {FAQS.map((item) => (
            <div
              key={item.q}
              className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-5"
            >
              <h2 className="font-heading text-base font-bold text-[#F5F7F6]">
                {item.q}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#99A6A0]">{item.a}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
