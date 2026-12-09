import { BonusManager } from "@/components/admin/bonus-manager";
import { adminGet } from "@/lib/admin-api";
import type { AdminBroker, Bonus } from "@/lib/api";

export default async function AdminBonuses() {
  const [bonuses, brokers] = await Promise.all([adminGet<Bonus[]>("/bonuses"), adminGet<AdminBroker[]>("/brokers")]);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">Bonuses</h1>
        <p className="mt-1 max-w-2xl text-muted">
          Add an offer only after reading its official terms. Put the date you checked them, and the end date if there is one. Expired offers leave the site by themselves.
        </p>
      </div>
      <BonusManager initial={bonuses} brokers={brokers.map((b) => ({ id: b.id, name: b.name }))} />
    </div>
  );
}
