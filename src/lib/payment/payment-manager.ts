import type { PaymentProviderInterface } from "./types";
import { MockPaymentProvider } from "./mock-provider";

const globalForPayment = globalThis as unknown as {
  paymentProvider?: PaymentProviderInterface;
};

/**
 * Factory centralisée — le provider actif est défini par PAYMENT_PROVIDER (.env).
 * Singleton sur globalThis pour survivre au hot-reload en dev.
 */
export function getPaymentProvider(): PaymentProviderInterface {
  if (globalForPayment.paymentProvider) {
    return globalForPayment.paymentProvider;
  }

  const name = process.env.PAYMENT_PROVIDER ?? "mock";

  switch (name) {
    case "mock":
      globalForPayment.paymentProvider = new MockPaymentProvider();
      break;
    default:
      throw new Error(
        `Payment provider "${name}" non configuré. Voir docs/PAYMENT_PROVIDER.md`,
      );
  }

  return globalForPayment.paymentProvider;
}
