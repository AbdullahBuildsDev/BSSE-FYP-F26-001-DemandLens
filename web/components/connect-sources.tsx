"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ShoppingBag,
  Package,
  Store,
  Sheet,
  Upload,
  Lock,
  ArrowRight,
  Check,
} from "lucide-react";
import * as XLSX from "xlsx";
import { GoogleSheetConnect } from "./google-sheet-connect";

type SourceId = "shopify" | "amazon" | "walmart" | "google" | "upload";

const SOURCES: {
  id: SourceId;
  label: string;
  icon: React.ElementType;
  tint: string;
  state: "live" | "soon";
  blurb: string;
}[] = [
  { id: "shopify", label: "Shopify", icon: ShoppingBag, tint: "#95bf47", state: "live", blurb: "Connect your store — products pulled live" },
  { id: "google", label: "Google Sheets", icon: Sheet, tint: "#0f9d58", state: "live", blurb: "Sign in and pick a sheet from your Drive" },
  { id: "upload", label: "Upload file", icon: Upload, tint: "#7c3aed", state: "live", blurb: "CSV, Excel, TSV or Markdown export" },
  { id: "amazon", label: "Amazon", icon: Package, tint: "#ff9900", state: "soon", blurb: "Seller Central — API access coming" },
  { id: "walmart", label: "Walmart", icon: Store, tint: "#0071dc", state: "soon", blurb: "Marketplace — API access coming" },
];

export function ConnectSources({
  onCsv,
  onShopify,
  onError,
  onSample,
  busy,
}: {
  onCsv: (csv: string, name: string) => void;
  onShopify: (shop: string, token: string, store: string) => void;
  onError: (msg: string) => void;
  onSample: () => void;
  busy: boolean;
}) {
  const [active, setActive] = useState<SourceId>("shopify");
  const [shop, setShop] = useState("");
  const [token, setToken] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  function cleanName(name: string) {
    return name.replace(/\.[^.]+$/, "");
  }

  function mdToCsv(md: string) {
    return md
      .split(/\r?\n/)
      .filter((l) => l.includes("|") && !/^\s*\|?[\s:|-]+\|?\s*$/.test(l))
      .map((l) =>
        l.replace(/^\s*\|/, "").replace(/\|\s*$/, "").split("|").map((c) => c.trim()).join(",")
      )
      .join("\n");
  }

  // Turn one file's bytes into audit-ready CSV text, by extension.
  // Returns the CSV string, or an error message for unsupported types.
  function bytesToCsv(ext: string, buf: ArrayBuffer): string | { error: string } {
    if (ext === "xlsx" || ext === "xls") {
      const wb = XLSX.read(buf, { type: "array" });
      const sheet = wb.Sheets["Products"] || wb.Sheets[wb.SheetNames[0]];
      return XLSX.utils.sheet_to_csv(sheet);
    }
    if (ext === "pdf" || ext === "doc" || ext === "docx") {
      return {
        error:
          "PDF and Word aren't structured product exports, so there's nothing reliable to audit. Export your catalog as CSV or Excel (.xlsx) and upload that.",
      };
    }
    const text = new TextDecoder("utf-8").decode(buf);
    return ext === "md" ? mdToCsv(text) : text;
  }

  async function onFile(f: File | undefined | null) {
    if (!f) return;
    const ext = (f.name.split(".").pop() || "").toLowerCase();
    try {
      // .zip (e.g. a Walmart Item Report export) — unzip in the browser and
      // audit the first CSV/Excel inside. Nothing is uploaded anywhere.
      if (ext === "zip") {
        const JSZip = (await import("jszip")).default;
        const zip = await JSZip.loadAsync(await f.arrayBuffer());
        const entry = Object.values(zip.files).find(
          (e) =>
            !e.dir &&
            !e.name.startsWith("__MACOSX") &&
            /\.(csv|tsv|txt|xlsx|xls|md)$/i.test(e.name)
        );
        if (!entry) {
          onError(
            "That .zip has no product export inside. It should contain a CSV or Excel (.xlsx) file — like a Walmart Item Report or Shopify export."
          );
          return;
        }
        const innerExt = (entry.name.split(".").pop() || "").toLowerCase();
        const out = bytesToCsv(innerExt, await entry.async("arraybuffer"));
        if (typeof out === "object") onError(out.error);
        else onCsv(out, cleanName(f.name));
        return;
      }

      const out = bytesToCsv(ext, await f.arrayBuffer());
      if (typeof out === "object") onError(out.error);
      else onCsv(out, cleanName(f.name));
    } catch {
      onError("Couldn't read that file. Try a CSV, Excel (.xlsx) or .zip export.");
    }
  }

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(20,18,33,0.05)]">
      <div className="mb-4">
        <h3 className="text-[14px] font-semibold text-ink">Connect your data</h3>
        <p className="mt-0.5 text-[12.5px] text-muted">
          Link a store or upload an export — we audit it in seconds. Your catalog is never stored.
        </p>
      </div>

      {/* source cards */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-2.5">
        {SOURCES.map((s) => {
          const Icon = s.icon;
          const selected = active === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setActive(s.id)}
              className={`group relative flex flex-col gap-2 rounded-xl border p-3.5 text-left transition-all ${
                selected
                  ? "border-teal bg-teal-soft/60 shadow-[0_2px_10px_rgba(124,58,237,0.12)]"
                  : "border-line bg-surface hover:border-[#d9d2ef] hover:bg-surface-2"
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-lg" style={{ background: `${s.tint}1a` }}>
                  <Icon className="size-[18px]" style={{ color: s.tint }} />
                </span>
                {s.state === "soon" ? (
                  <span className="ml-auto rounded-full bg-surface-2 px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide text-faint">
                    soon
                  </span>
                ) : (
                  selected && <Check className="ml-auto size-4 text-teal" />
                )}
              </span>
              <span className="text-[13.5px] font-semibold text-ink">{s.label}</span>
              <span className="text-[11.5px] leading-snug text-faint">{s.blurb}</span>
            </button>
          );
        })}
      </div>

      {/* action panel */}
      <div className="mt-4 rounded-xl border border-line bg-surface-2/60 p-4">
        <AnimatePresence mode="wait">
          {active === "shopify" && (
            <motion.div key="shopify" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-[12px] font-medium text-muted">Store domain</span>
                  <input
                    value={shop}
                    onChange={(e) => setShop(e.target.value)}
                    placeholder="your-store.myshopify.com"
                    className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-[13.5px] text-ink outline-none focus:border-teal"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[12px] font-medium text-muted">Admin API access token</span>
                  <input
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    type="password"
                    placeholder="shpat_••••••••••••••••"
                    className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-[13.5px] text-ink outline-none focus:border-teal"
                  />
                </label>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => onShopify(shop.trim(), token.trim(), "")}
                  disabled={busy || !shop.trim() || !token.trim()}
                  className="inline-flex items-center gap-1.5 rounded-[9px] bg-teal px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-teal-dark disabled:opacity-50"
                >
                  Connect store <ArrowRight className="size-4" />
                </button>
                <span className="inline-flex items-center gap-1.5 text-[11.5px] text-faint">
                  <Lock className="size-3.5" /> Token is used once to read products — never stored.
                </span>
              </div>
              <p className="mt-3 text-[11.5px] leading-relaxed text-faint">
                In Shopify admin: <b>Settings → Apps and sales channels → Develop apps → Create an app</b>, give it the
                <b> read_products</b> scope, install it, then copy the <b>Admin API access token</b> (starts with <code>shpat_</code>).
              </p>
            </motion.div>
          )}

          {active === "google" && (
            <motion.div key="google" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <GoogleSheetConnect onCsv={onCsv} onError={onError} />
              <p className="mt-3 text-[11.5px] leading-relaxed text-faint">
                Sign in with Google and pick a Sheet from your Drive — it must be a native Google Sheet with product
                columns (title, price, quantity…). The first tab is audited.
              </p>
            </motion.div>
          )}

          {active === "upload" && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                onFile(e.dataTransfer.files?.[0]);
              }}
              className="rounded-lg border border-dashed border-[#d9d2ef] bg-surface p-6 text-center"
            >
              <div className="mx-auto mb-2.5 grid size-11 place-items-center rounded-xl bg-teal-soft text-teal">
                <Upload className="size-5" />
              </div>
              <p className="text-[14px] font-semibold text-ink">Drop your product export here</p>
              <p className="mt-1 text-[12.5px] text-muted">CSV, Excel (.xlsx), TSV, Markdown or .zip — Shopify, eBay or Walmart.</p>
              <input
                ref={fileRef}
                type="file"
                accept=".csv,.tsv,.txt,.md,.xlsx,.xls,.zip,text/csv,application/zip"
                className="hidden"
                onChange={(e) => onFile(e.target.files?.[0])}
              />
              <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  onClick={() => fileRef.current?.click()}
                  className="rounded-[9px] bg-teal px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-teal-dark"
                >
                  Choose file
                </button>
                <button
                  onClick={onSample}
                  className="rounded-[9px] border border-line bg-surface px-5 py-2.5 text-[14px] font-semibold text-ink transition-colors hover:border-teal hover:text-teal-dark"
                >
                  Try a sample store
                </button>
              </div>
            </motion.div>
          )}

          {(active === "amazon" || active === "walmart") && (
            <motion.div
              key="soon"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-start gap-2"
            >
              <p className="text-[13px] font-semibold text-ink">
                {active === "amazon" ? "Amazon" : "Walmart"} live connect is coming
              </p>
              <p className="max-w-[60ch] text-[12.5px] leading-relaxed text-muted">
                {active === "amazon" ? "Amazon's Selling Partner API" : "Walmart's Marketplace API"} needs seller-account
                approval before it can pull listings. Until that's set up, export your listings and use{" "}
                <button onClick={() => setActive("upload")} className="font-semibold text-teal-dark underline underline-offset-2">
                  Upload file
                </button>{" "}
                — the audit works exactly the same.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
