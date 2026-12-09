import { notFound } from "next/navigation";
import { BrokerForm } from "@/components/admin/broker-form";
import { adminGet } from "@/lib/admin-api";
import type { AdminBroker } from "@/lib/api";

export default async function EditBroker({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  let broker: AdminBroker;
  try {
    broker = await adminGet<AdminBroker>(`/brokers/${id}`);
  } catch {
    notFound();
  }
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold">Edit {broker.name}</h1>
      <BrokerForm broker={broker} />
    </div>
  );
}
