import { connection, NextResponse } from "next/server";
import { getModelList } from "@/lib/api/models";
import { toSearchableModel } from "@/lib/search/homeSearch";

export async function GET() {
  await connection();
  const summaries = await getModelList();
  return NextResponse.json(summaries.map(toSearchableModel));
}
