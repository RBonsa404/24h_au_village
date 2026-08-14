import { DeliveryStatus } from "@/generated/prisma/client";
import { updateOrderDeliveryStatus } from "@/lib/orders/admin-actions";

const DELIVERY_LABELS: Record<DeliveryStatus, string> = {
  NOT_APPLICABLE: "—",
  PENDING: "En attente",
  DELIVERED: "Livrée",
};

export function DeliveryStatusBadge({ status }: { status: DeliveryStatus }) {
  const tone =
    status === DeliveryStatus.DELIVERED
      ? "bg-success/10 text-success"
      : status === DeliveryStatus.PENDING
        ? "bg-warning/10 text-warning"
        : "bg-earth/5 text-warm-gray";

  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${tone}`}>
      {DELIVERY_LABELS[status]}
    </span>
  );
}

export function DeliveryStatusForm({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: DeliveryStatus;
}) {
  return (
    <form
      action={async (formData) => {
        "use server";
        const status = formData.get("deliveryStatus") as DeliveryStatus;
        await updateOrderDeliveryStatus(orderId, status);
      }}
      className="flex items-center gap-2"
    >
      <select
        name="deliveryStatus"
        defaultValue={currentStatus}
        className="rounded-lg border border-earth/15 bg-village-white px-2 py-1 text-xs"
      >
        <option value={DeliveryStatus.PENDING}>En attente</option>
        <option value={DeliveryStatus.DELIVERED}>Livrée</option>
      </select>
      <button
        type="submit"
        className="rounded-lg bg-earth/10 px-2 py-1 text-xs font-medium text-earth hover:bg-earth/20"
      >
        OK
      </button>
    </form>
  );
}
