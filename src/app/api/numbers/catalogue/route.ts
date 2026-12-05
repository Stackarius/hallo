import { NextResponse } from "next/server";
import { getNumberCatalogue } from "@/modules/numbers/catalogue";

export async function GET() {
  const catalogue = await getNumberCatalogue();
  return NextResponse.json(catalogue, {
    headers: { "Cache-Control": "no-store" },
  });
}
