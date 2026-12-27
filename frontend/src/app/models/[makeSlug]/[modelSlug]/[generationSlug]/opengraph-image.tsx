import { ImageResponse } from "next/og";
import { ModelShareImage } from "@/components/share/ModelShareImage";
import { getGenerationFailureRates } from "@/lib/api/models";
import { isSlug } from "@/lib/slug";
import { strings } from "@/strings";

type GenerationImageProps = {
  params: Promise<{ makeSlug: string; modelSlug: string; generationSlug: string }>;
};

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = strings.shareImage.alt;

export default async function GenerationImage({ params }: GenerationImageProps) {
  const { makeSlug, modelSlug, generationSlug } = await params;
  const isGenerationAddress = isSlug(makeSlug) && isSlug(modelSlug) && isSlug(generationSlug);
  const failureRates = isGenerationAddress
    ? await getGenerationFailureRates(makeSlug, modelSlug, generationSlug)
    : null;
  if (!failureRates) {
    return new Response(null, { status: 404 });
  }
  return new ImageResponse(<ModelShareImage failureRates={failureRates} />, size);
}
