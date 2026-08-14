"use client";

import { useState } from "react";
import { confirm2FASetup, disable2FA, start2FASetup } from "@/lib/auth/security-actions";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export function TwoFactorSetupPanel({
  enabled,
  hasSecret,
}: {
  enabled: boolean;
  hasSecret: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [setup, setSetup] = useState<{ secret: string; qrDataUrl: string } | null>(null);
  const [disableMode, setDisableMode] = useState(false);

  async function handleStartSetup() {
    setLoading(true);
    setError(null);
    const result = await start2FASetup();
    setLoading(false);
    if ("error" in result && result.error) {
      setError(result.error);
      return;
    }
    if ("secret" in result && result.secret && result.qrDataUrl) {
      setSetup({ secret: result.secret, qrDataUrl: result.qrDataUrl });
    }
  }

  async function handleConfirmSetup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!setup) return;
    setLoading(true);
    setError(null);
    const code = new FormData(e.currentTarget).get("code") as string;
    const result = await confirm2FASetup(setup.secret, code);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setSetup(null);
    window.location.reload();
  }

  async function handleDisable(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const code = new FormData(e.currentTarget).get("code") as string;
    const result = await disable2FA(code);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setDisableMode(false);
    window.location.reload();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-earth/10 bg-beige/30 p-4 text-sm">
        <p className="font-medium text-earth">Statut actuel</p>
        <p className="mt-1 text-warm-gray">
          {enabled && hasSecret
            ? "2FA activée — obligatoire à chaque connexion Super Admin."
            : "2FA non configurée — configuration requise pour le Super Admin."}
        </p>
      </div>

      {error && <p className="text-sm text-error">{error}</p>}

      {!enabled || !hasSecret ? (
        <div className="space-y-4">
          {!setup ? (
            <Button type="button" onClick={() => void handleStartSetup()} disabled={loading}>
              {loading ? "Génération…" : "Configurer la 2FA"}
            </Button>
          ) : (
            <form onSubmit={handleConfirmSetup} className="space-y-4">
              <p className="text-sm text-warm-gray">
                Scannez ce QR avec Google Authenticator, Authy ou équivalent.
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={setup.qrDataUrl}
                alt="QR code 2FA"
                className="mx-auto rounded-lg border border-earth/10"
                width={256}
                height={256}
              />
              <p className="break-all font-mono text-xs text-warm-gray">
                Secret manuel : {setup.secret}
              </p>
              <div>
                <Label htmlFor="code">Code de vérification</Label>
                <Input
                  id="code"
                  name="code"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  className="mt-1 font-mono tracking-widest"
                />
              </div>
              <Button type="submit" disabled={loading}>
                {loading ? "Validation…" : "Activer la 2FA"}
              </Button>
            </form>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {!disableMode ? (
            <Button type="button" variant="secondary" onClick={() => setDisableMode(true)}>
              Désactiver la 2FA
            </Button>
          ) : (
            <form onSubmit={handleDisable} className="space-y-3">
              <p className="text-sm text-warning">
                La désactivation réduit la sécurité du compte. Confirmez avec un code 2FA.
              </p>
              <div>
                <Label htmlFor="disable-code">Code 2FA</Label>
                <Input
                  id="disable-code"
                  name="code"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  className="mt-1 font-mono"
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" variant="secondary" disabled={loading}>
                  Confirmer la désactivation
                </Button>
                <Button type="button" variant="outline" onClick={() => setDisableMode(false)}>
                  Annuler
                </Button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
