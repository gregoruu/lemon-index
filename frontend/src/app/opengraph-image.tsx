import { ImageResponse } from "next/og";
import { ShareImageFrame } from "@/components/share/ShareImageFrame";
import { strings } from "@/strings";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = strings.home.description;

export default function SiteImage() {
  return new ImageResponse(
    (
      <ShareImageFrame>
        <div style={{ fontSize: 68, lineHeight: 1.2, letterSpacing: -2 }}>{strings.home.description}</div>
      </ShareImageFrame>
    ),
    size,
  );
}
