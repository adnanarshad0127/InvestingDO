import { Download } from "lucide-react";
import { adminGet } from "@/lib/admin-api";
import type { AdminUser } from "@/lib/api";

const fmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
const date = (iso: string | null) => (iso ? `${fmt.format(new Date(iso))} UTC` : "-");

export default async function AdminUsers() {
  const users = await adminGet<AdminUser[]>("/users");
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Members</h1>
          <p className="mt-1 text-muted">{users.length} registered. This is personal data: do not share it.</p>
        </div>
        <a href="/api-proxy/admin/users.csv" className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-bold text-white hover:bg-emerald hover:text-forest">
          <Download className="h-4 w-4" aria-hidden="true" /> Download CSV
        </a>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="bg-sage text-xs uppercase tracking-wider text-muted">
              <th scope="col" className="px-5 py-3 font-bold">Email</th>
              <th scope="col" className="px-3 py-3 font-bold">Joined</th>
              <th scope="col" className="px-3 py-3 font-bold">Last login</th>
              <th scope="col" className="px-3 py-3 font-bold">Came from</th>
              <th scope="col" className="px-5 py-3 font-bold">Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-line">
                <th scope="row" className="px-5 py-3 text-left font-semibold">{u.email}</th>
                <td className="px-3 py-3 text-muted">{date(u.created_at)}</td>
                <td className="px-3 py-3 text-muted">{date(u.last_login_at)}</td>
                <td className="px-3 py-3 text-muted">{u.source || "-"}</td>
                <td className="px-5 py-3">{u.is_admin ? "Administrator" : u.is_active ? "Member" : "Disabled"}</td>
              </tr>
            ))}
            {!users.length && (
              <tr><td colSpan={5} className="px-5 py-10 text-center text-muted">No members yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
