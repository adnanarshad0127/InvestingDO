import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getServerUser } from "@/lib/auth-server";

/** Called by the admin screens after a save so public pages show the change immediately. */
export async function POST() {
  const user = await getServerUser();
  if (!user?.is_admin) return NextResponse.json({ detail: "Administrators only." }, { status: 403 });
  for (const tag of ["brokers", "bonuses"]) revalidateTag(tag, { expire: 0 });
  return NextResponse.json({ ok: true });
}
