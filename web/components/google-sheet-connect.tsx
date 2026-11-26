"use client";

import { useState, useCallback } from "react";
import { Sheet, Loader2 } from "lucide-react";

/**
 * Google Sheets connect — real Google sign-in + Google Picker, fully client-side.
 *
 * The user clicks Connect → Google login popup → their Drive opens in a picker →
 * they choose a Sheet → we export it as CSV and hand it back via onCsv().
 *
 * Needs (set once in web/.env.local, then rebuild):
 *   NEXT_PUBLIC_GOOGLE_CLIENT_ID = <OAuth Web client ID>
 *   NEXT_PUBLIC_GOOGLE_API_KEY   = <Browser API key>
 * These are public values (safe to ship). If they're missing the card shows a
 * friendly "setup needed" state instead of breaking.
 */

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_API_KEY || "";
const SCOPE = "https://www.googleapis.com/auth/drive.file";
const SHEET_MIME = "application/vnd.google-apps.spreadsheet";

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    google?: any;
    gapi?: any;
  }
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(s);
  });
}

export function GoogleSheetConnect({
  onCsv,
  onError,
}: {
  onCsv: (csv: string, name: string) => void;
  onError: (msg: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const configured = Boolean(CLIENT_ID && API_KEY);

  const pickCsv = useCallback(
    async (token: string) => {
      await loadScript("https://apis.google.com/js/api.js");
      await new Promise<void>((res) => window.gapi.load("picker", () => res()));

      const google = window.google;
      const view = new google.picker.DocsView(google.picker.ViewId.SPREADSHEETS)
        .setMimeTypes(SHEET_MIME)
        .setSelectFolderEnabled(false);

      const picker = new google.picker.PickerBuilder()
        .addView(view)
        .setOAuthToken(token)
        .setDeveloperKey(API_KEY)
        .setTitle("Pick a Google Sheet to audit")
        .setCallback(async (data: any) => {
          if (data.action !== google.picker.Action.PICKED) {
            if (data.action === google.picker.Action.CANCEL) setBusy(false);
            return;
          }
          const doc = data.docs?.[0];
          if (!doc) return setBusy(false);
          try {
            const r = await fetch(
              `https://www.googleapis.com/drive/v3/files/${doc.id}/export?mimeType=text/csv`,
              { headers: { Authorization: `Bearer ${token}` } }
            );
            if (!r.ok) throw new Error(`export ${r.status}`);
            const csv = await r.text();
            onCsv(csv, doc.name || "Google Sheet");
          } catch {
            onError("Couldn't read that Google Sheet. Make sure it's a Google Sheet (not an uploaded Excel file).");
          } finally {
            setBusy(false);
          }
        })
        .build();
      picker.setVisible(true);
    },
    [onCsv, onError]
  );

  const connect = useCallback(async () => {
    if (!configured) return;
    setBusy(true);
    onError("");
    try {
      await loadScript("https://accounts.google.com/gsi/client");
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPE,
        callback: (resp: any) => {
          if (resp.error || !resp.access_token) {
            setBusy(false);
            onError("Google sign-in was cancelled or failed.");
            return;
          }
          pickCsv(resp.access_token);
        },
      });
      tokenClient.requestAccessToken({ prompt: "" });
    } catch {
      setBusy(false);
      onError("Couldn't start Google sign-in. Please try again.");
    }
  }, [configured, onError, pickCsv]);

  if (!configured) {
    return (
      <div className="flex items-center gap-2 text-[12px] text-faint">
        <Sheet className="size-4 text-[#0f9d58]" />
        <span>Google Sheets — add API keys to enable</span>
      </div>
    );
  }

  return (
    <button
      onClick={connect}
      disabled={busy}
      className="inline-flex items-center gap-2 rounded-[9px] border border-line bg-surface px-4 py-2.5 text-[13.5px] font-semibold text-ink transition-colors hover:border-[#0f9d58] hover:text-[#0b8043] disabled:opacity-60"
    >
      {busy ? <Loader2 className="size-4 animate-spin" /> : <Sheet className="size-4 text-[#0f9d58]" />}
      {busy ? "Connecting…" : "Connect Google Sheets"}
    </button>
  );
}
