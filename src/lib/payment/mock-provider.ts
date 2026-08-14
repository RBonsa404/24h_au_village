import { OrderStatus, PaymentStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type {
  InitiatePaymentInput,
  PaymentProviderInterface,
  PaymentResult,
  PaymentSession,
} from "./types";

/**
 * Fournisseur de paiement simulé pour le développement et les tests.
 * Les sessions sont retrouvées via la table `transactions` (pas de cache mémoire —
 * évite « session introuvable » après rechargement Next.js / multi-workers).
 * Voir docs/PAYMENT_PROVIDER.md
 */
export class MockPaymentProvider implements PaymentProviderInterface {
  readonly name = "mock";

  async initiatePayment(input: InitiatePaymentInput): Promise<PaymentSession> {
    const sessionId = `mock_${crypto.randomUUID()}`;

    return {
      sessionId,
      orderId: input.orderId,
      amount: input.amount,
      provider: this.name,
      redirectUrl: `/checkout/paiement/${sessionId}`,
    };
  }

  async confirmPayment(
    sessionId: string,
    options?: { simulateFailure?: boolean },
  ): Promise<PaymentResult> {
    const tx = await prisma.transaction.findFirst({
      where: { providerRef: sessionId, provider: this.name },
      include: { order: true },
    });

    if (!tx) {
      return {
        success: false,
        status: PaymentStatus.FAILED,
        message: "Session de paiement introuvable ou expirée.",
      };
    }

    if (tx.status === PaymentStatus.SUCCESS) {
      return {
        success: true,
        status: PaymentStatus.SUCCESS,
        providerRef: tx.providerRef ?? sessionId,
        metadata: (tx.metadata as Record<string, unknown> | null) ?? undefined,
      };
    }

    if (tx.status === PaymentStatus.FAILED) {
      return {
        success: false,
        status: PaymentStatus.FAILED,
        providerRef: tx.providerRef ?? sessionId,
        message: "Paiement déjà refusé.",
      };
    }

    if (tx.order.status !== OrderStatus.PENDING_PAYMENT) {
      return {
        success: false,
        status: PaymentStatus.FAILED,
        message: "Cette commande ne peut plus être payée.",
      };
    }

    if (tx.order.expiresAt && tx.order.expiresAt < new Date()) {
      return {
        success: false,
        status: PaymentStatus.FAILED,
        message: "Commande expirée. Veuillez recommencer.",
      };
    }

    const shouldFail = options?.simulateFailure ?? false;

    if (shouldFail) {
      return {
        success: false,
        status: PaymentStatus.FAILED,
        providerRef: `MOCK-FAIL-${sessionId.slice(-8)}`,
        message: "Paiement refusé par l'opérateur (simulation).",
      };
    }

    return {
      success: true,
      status: PaymentStatus.SUCCESS,
      providerRef: `MOCK-OK-${sessionId.slice(-8)}`,
      metadata: { method: tx.method, simulated: true },
    };
  }

  async cancelPayment(_sessionId: string): Promise<void> {
    // La transaction reste INITIATED ; l'expiration commande gère l'abandon.
  }
}
