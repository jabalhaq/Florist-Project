import React from "react";
import { CheckCircle2, Clock, Flower2, Truck } from "lucide-react";
import { OrderStatus } from "@/types/florist";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const styles: Record<OrderStatus, string> = {
    "Menunggu Konfirmasi":
      "border-amber-200 bg-amber-50 text-amber-800",
    "Sedang Dirangkai":
      "border-[#F4E7E1] bg-[#F4E7E1] text-[#2C302E]",
    "Dalam Pengiriman":
      "border-sky-200 bg-sky-50 text-sky-800",
    Selesai:
      "border-[#4A6B5D]/25 bg-[#E8EFEA] text-[#3B574B]",
  };

  const Icon =
    status === "Menunggu Konfirmasi"
      ? Clock
      : status === "Sedang Dirangkai"
        ? Flower2
        : status === "Dalam Pengiriman"
          ? Truck
          : CheckCircle2;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${styles[status]}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {status}
    </span>
  );
}
