"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const SCANNER_ELEMENT_ID = "24hv-qr-reader";

type ScanApiResult = {
  outcome: "accepted" | "already_used" | "rejected";
  message: string;
  ticket?: {
    code: string;
    holderName: string;
    ticketTypeName: string;
    status: string;
    usedAt: string | null;
    scannedByName?: string | null;
  };
  error?: string;
};

const OUTCOME_STYLES: Record<ScanApiResult["outcome"], string> = {
  accepted: "border-success bg-success/20 text-village-white",
  already_used: "border-warning bg-warning/20 text-village-white",
  rejected: "border-error bg-error/20 text-village-white",
};

function formatTime(iso: string | null | undefined) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("fr-FR", {
    timeStyle: "medium",
    timeZone: "Africa/Ouagadougou",
  }).format(new Date(iso));
}

export function TicketScanPanel({
  scannedToday,
  validRemaining,
}: {
  scannedToday: number;
  validRemaining: number;
}) {
  const router = useRouter();
  const [result, setResult] = useState<ScanApiResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const busyRef = useRef(false);
  const lastCodeRef = useRef("");
  const lastAtRef = useRef(0);

  const stopCamera = useCallback(async () => {
    const scanner = scannerRef.current;
    scannerRef.current = null;
    if (scanner) {
      try {
        await scanner.stop();
        scanner.clear();
      } catch {
        /* caméra déjà arrêtée */
      }
    }
    setCameraOn(false);
  }, []);

  const submitCode = useCallback(
    async (rawCode: string) => {
      const code = rawCode.trim();
      if (!code || busyRef.current) return;

      const now = Date.now();
      if (code === lastCodeRef.current && now - lastAtRef.current < 3000) {
        return;
      }

      busyRef.current = true;
      lastCodeRef.current = code;
      lastAtRef.current = now;
      setLoading(true);
      setResult(null);

      try {
        const res = await fetch("/api/admin/scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ticketCode: code }),
        });
        const data = (await res.json()) as ScanApiResult & { error?: string };
        if (!res.ok) {
          setResult({
            outcome: "rejected",
            message: data.error ?? "Erreur de scan.",
          });
        } else {
          setResult(data);
          router.refresh();
        }
      } catch {
        setResult({ outcome: "rejected", message: "Connexion impossible." });
      } finally {
        setLoading(false);
        busyRef.current = false;
      }
    },
    [router],
  );

  const startCamera = useCallback(async () => {
    setCameraError(null);
    try {
      const scanner = new Html5Qrcode(SCANNER_ELEMENT_ID);
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: "environment" },
        { fps: 8, qrbox: { width: 260, height: 260 } },
        (decoded) => {
          void submitCode(decoded);
        },
        () => {},
      );
      setCameraOn(true);
    } catch {
      setCameraError("Caméra indisponible. Utilisez la saisie manuelle.");
      await stopCamera();
    }
  }, [submitCode, stopCamera]);

  useEffect(() => {
    return () => {
      void stopCamera();
    };
  }, [stopCamera]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 text-center">
        <div className="rounded-xl border border-village-white/15 bg-village-white/5 p-4">
          <p className="text-2xl font-bold text-gold">{scannedToday}</p>
          <p className="text-xs text-sand/80">Entrées aujourd&apos;hui</p>
        </div>
        <div className="rounded-xl border border-village-white/15 bg-village-white/5 p-4">
          <p className="text-2xl font-bold">{validRemaining}</p>
          <p className="text-xs text-sand/80">Billets valides restants</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-village-white/15 bg-black/30">
        <div id={SCANNER_ELEMENT_ID} className="min-h-[240px] w-full" />
        {!cameraOn && (
          <div className="flex min-h-[120px] items-center justify-center p-6 text-center text-sm text-sand/80">
            {cameraError ?? "Activez la caméra pour scanner un QR billet."}
          </div>
        )}
      </div>

      <div className="flex gap-2">
        {!cameraOn ? (
          <Button type="button" className="flex-1" onClick={() => void startCamera()}>
            Activer la caméra
          </Button>
        ) : (
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            onClick={() => void stopCamera()}
          >
            Arrêter la caméra
          </Button>
        )}
      </div>

      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          void submitCode(String(fd.get("ticketCode") ?? ""));
          e.currentTarget.reset();
        }}
      >
        <label htmlFor="ticketCode" className="block text-sm text-sand/90">
          Ou saisir le code manuellement
        </label>
        <Input
          id="ticketCode"
          name="ticketCode"
          placeholder="24HV-XXXXXXXX"
          autoComplete="off"
          autoCapitalize="characters"
          className="border-village-white/20 bg-village-white/10 text-village-white placeholder:text-sand/50"
          disabled={loading}
        />
        <Button type="submit" variant="outline" className="w-full border-sand/40" disabled={loading}>
          {loading ? "Vérification…" : "Valider le code"}
        </Button>
      </form>

      {result && (
        <div
          className={`rounded-2xl border-2 p-6 text-center ${OUTCOME_STYLES[result.outcome]}`}
          role="status"
          aria-live="polite"
        >
          <p className="text-3xl font-bold">
            {result.outcome === "accepted" && "✓"}
            {result.outcome === "already_used" && "!"}
            {result.outcome === "rejected" && "✕"}
          </p>
          <p className="mt-2 text-lg font-semibold">{result.message}</p>
          {result.ticket && (
            <dl className="mt-4 space-y-1 text-left text-sm">
              <div className="flex justify-between gap-4">
                <dt className="opacity-80">Code</dt>
                <dd className="font-mono font-bold">{result.ticket.code}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="opacity-80">Titulaire</dt>
                <dd className="text-right font-medium">{result.ticket.holderName}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="opacity-80">Type</dt>
                <dd className="text-right">{result.ticket.ticketTypeName}</dd>
              </div>
              {result.ticket.usedAt && (
                <div className="flex justify-between gap-4">
                  <dt className="opacity-80">Utilisé à</dt>
                  <dd>{formatTime(result.ticket.usedAt)}</dd>
                </div>
              )}
              {result.ticket.scannedByName && (
                <div className="flex justify-between gap-4">
                  <dt className="opacity-80">Scanné par</dt>
                  <dd>{result.ticket.scannedByName}</dd>
                </div>
              )}
            </dl>
          )}
        </div>
      )}
    </div>
  );
}
