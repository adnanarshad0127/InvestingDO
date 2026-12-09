import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth-server";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

// Anyone who is not an administrator gets "not found", so the area is not advertised.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <>
      <div className="bg-forest">
        <div className="mx-auto flex max-w-[1330px] flex-wrap items-center justify-between gap-4 px-5 py-4">
          <p className="text-sm text-white/70">
            <span className="font-bold text-white">Admin</span> · signed in as {user.email}
          </p>
          <AdminNav />
        </div>
      </div>
      <div className="min-h-[60vh] bg-sage py-12">
        <div className="mx-auto max-w-[1330px] px-5">{children}</div>
      </div>
    </>
  );
}
