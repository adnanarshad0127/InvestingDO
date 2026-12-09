import { BrokerForm } from "@/components/admin/broker-form";

export default function NewBroker() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold">Add a broker</h1>
      <BrokerForm />
    </div>
  );
}
