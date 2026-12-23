import { NextResponse, type NextRequest } from "next/server";
import { getFaultSubgroups } from "@/lib/api/models";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const car = searchParams.get("car") ?? "";
  const groupCode = searchParams.get("group") ?? "";
  const [makeSlug, modelSlug, generationSlug] = car.split("/");
  if (!makeSlug || !modelSlug || !groupCode) {
    return new NextResponse(null, { status: 404 });
  }
  const subgroups = await getFaultSubgroups({ makeSlug, modelSlug, generationSlug }, groupCode);
  if (!subgroups) {
    return new NextResponse(null, { status: 404 });
  }
  return NextResponse.json(subgroups);
}
