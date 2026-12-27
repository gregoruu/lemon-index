import { ImageResponse } from "next/og";
import { ModelShareImage } from "@/components/share/ModelShareImage";
import { getModelFailureRates } from "@/lib/api/models";
import { isSlug } from "@/lib/slug";
import { strings } from "@/strings";

type ModelImageProps = {
  params: Promise<{ makeSlug: string; modelSlug: string }>;
};

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = strings.shareImage.alt;

export default async function ModelImage({ params }: ModelImageProps) {
  const { makeSlug, modelSlug } = await params;
  const isModelAddress = isSlug(makeSlug) && isSlug(modelSlug);
  const failureRates = isModelAddress ? await getModelFailureRates(makeSlug, modelSlug) : null;
  if (!failureRates) {
    return new Response(null, { status: 404 });
  }
  return new ImageResponse(<ModelShareImage failureRates={failureRates} />, size);
}
