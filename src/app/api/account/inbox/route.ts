import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { getUserInbox } from "@/lib/inbox";

export async function GET() {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const inbox = await getUserInbox(session.user.id);
  return NextResponse.json(inbox);
}
