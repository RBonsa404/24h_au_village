import type { PaymentMethod, PaymentStatus } from "@/generated/prisma/client";

export interface PaymentSession {
  sessionId: string;
  orderId: string;
  amount: number;
  provider: string;
  redirectUrl?: string;
  metadata?: Record<string, unknown>;
}

export interface PaymentResult {
  success: boolean;
  status: PaymentStatus;
  providerRef?: string;
  message?: string;
  metadata?: Record<string, unknown>;
}

export interface InitiatePaymentInput {
  orderId: string;
  amount: number;
  method: PaymentMethod;
  customerPhone: string;
  idempotencyKey?: string;
}

export interface PaymentProviderInterface {
  readonly name: string;
  initiatePayment(input: InitiatePaymentInput): Promise<PaymentSession>;
  confirmPayment(
    sessionId: string,
    options?: { simulateFailure?: boolean },
  ): Promise<PaymentResult>;
  cancelPayment(sessionId: string): Promise<void>;
}
