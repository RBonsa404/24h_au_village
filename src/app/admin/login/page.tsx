"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { checkLoginStep } from "@/lib/auth/login-actions";

type Step = "credentials" | "totp";

export default function AdminLoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("credentials");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleCredentials(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = new FormData(e.currentTarget);
    const emailVal = String(form.get("email"));
    const passwordVal = String(form.get("password"));

    const check = await checkLoginStep(emailVal, passwordVal);
    if (!check.ok) {
      setLoading(false);
      setError(check.error);
      return;
    }

    setEmail(emailVal);
    setPassword(passwordVal);

    if (check.requires2FA) {
      setStep("totp");
      setLoading(false);
      return;
    }

    const result = await signIn("credentials", {
      email: emailVal,
      password: passwordVal,
      redirect: false,
    });

    setLoading(false);
    if (result?.error) {
      setError("Connexion impossible.");
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  async function handleTotp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = new FormData(e.currentTarget);
    const totp = String(form.get("totp"));

    const result = await signIn("credentials", {
      email,
      password,
      totp,
      redirect: false,
    });

    setLoading(false);
    if (result?.error) {
      setError("Code 2FA invalide.");
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-forest-900 via-forest-700 to-earth p-4">
      <div className="hero-grain pointer-events-none absolute inset-0 opacity-10" aria-hidden />
      {step === "credentials" ? (
        <form
          onSubmit={handleCredentials}
          className="relative w-full max-w-md rounded-2xl border border-earth/8 bg-village-white p-8 shadow-2xl"
        >
          <h1 className="text-2xl font-bold text-earth">Connexion admin</h1>
          <p className="mt-2 text-sm text-warm-gray">24H AU VILLAGE — espace sécurisé</p>

          <div className="mt-6 space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required autoComplete="username" />
            </div>
            <div>
              <Label htmlFor="password">Mot de passe</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
              />
            </div>
          </div>

          {error && <p className="mt-4 text-sm text-error">{error}</p>}

          <Button type="submit" className="mt-6 w-full" disabled={loading}>
            {loading ? "Vérification…" : "Continuer"}
          </Button>
        </form>
      ) : (
        <form
          onSubmit={handleTotp}
          className="relative w-full max-w-md rounded-2xl border border-earth/8 bg-village-white p-8 shadow-2xl"
        >
          <h1 className="text-2xl font-bold text-earth">Vérification 2FA</h1>
          <p className="mt-2 text-sm text-warm-gray">
            Saisissez le code à 6 chiffres de votre application d&apos;authentification.
          </p>

          <div className="mt-6">
            <Label htmlFor="totp">Code 2FA</Label>
            <Input
              id="totp"
              name="totp"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              autoComplete="one-time-code"
              className="mt-1 text-center font-mono text-lg tracking-widest"
              autoFocus
            />
          </div>

          {error && <p className="mt-4 text-sm text-error">{error}</p>}

          <Button type="submit" className="mt-6 w-full" disabled={loading}>
            {loading ? "Connexion…" : "Se connecter"}
          </Button>
          <button
            type="button"
            className="mt-4 w-full text-sm text-warm-gray underline"
            onClick={() => {
              setStep("credentials");
              setError("");
            }}
          >
            Retour
          </button>
        </form>
      )}
    </div>
  );
}
