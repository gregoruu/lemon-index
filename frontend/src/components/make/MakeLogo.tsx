import makeLogos from "@/lib/make/makeLogos.json";

type MakeLogoProps = {
  makeSlug: string;
  className: string;
};

export function MakeLogo({ makeSlug, className }: MakeLogoProps) {
  const logos: Record<string, string | undefined> = makeLogos;
  const path = logos[makeSlug];
  if (!path) {
    return null;
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 fill-ink ${className}`}>
      <path d={path} />
    </svg>
  );
}
