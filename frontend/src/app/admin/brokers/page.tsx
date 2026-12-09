import Link from "next/link";
import { Plus } from "lucide-react";
import { BrokerAdminTable } from "@/components/admin/broker-admin-table";
import { adminGet } from "@/lib/admin-api";
import type { AdminBroker } from "@/lib/api";

export default async function AdminBrokers() {
  const brokers = await adminGet<AdminBroker[]>("/brokers");
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Brokers</h1>
          <p className="mt-1 max-w-2xl text-muted">
            Hide a broker to take it off the site without losing its history. Featured partners appear first. Visitors never see referral links; the Apply buttons use a counted redirect.
          </p>
        </div>
        <Link href="/admin/brokers/new" className="inline-flex items-center gap-2 rounded-full bg-emerald px-6 py-3 text-sm font-bold text-forest hover:bg-emerald-dark hover:text-white">
          <Plus className="h-4 w-4" aria-hidden="true" /> Add a broker
        </Link>
      </div>
      <BrokerAdminTable initial={brokers} />
    </div>
  );
}
