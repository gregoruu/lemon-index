import { NextResponse, type NextRequest } from "next/server";
import { getFaultSubgroups } from "@/lib/api/models";
import { isSlug } from "@/lib/slug";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const car = searchParams.get("car") ?? "";
  const groupCode = searchParams.get("group") ?? "";
  const slugs = car.split("/");
  const isCarAddress = (slugs.length === 2 || slugs.length === 3) && slugs.every(isSlug);
  const isGroupCode = /^[0-8]$/.test(groupCode);
  if (!isCarAddress || !isGroupCode) {
    return new NextResponse(null, { status: 404 });
  }
  const [makeSlug, modelSlug, generationSlug] = slugs;
  const subgroups = await getFaultSubgroups({ makeSlug, modelSlug, generationSlug }, groupCode);
  if (!subgroups) {
    return new NextResponse(null, { status: 404 });
  }
  return NextResponse.json(subgroups);
}
