import Link from "next/link";
import { strings } from "@/strings";

type BreadcrumbProps = {
  make: string;
  makeHref?: string;
};

export function Breadcrumb({ make, makeHref }: BreadcrumbProps) {
  const texts = strings.breadcrumb;
  return (
    <nav aria-label={texts.label} className="text-sm text-ink-secondary">
      <Link href="/" className="no-underline hover:text-ink">
        {texts.models}
      </Link>
      <span className="px-2 text-neutral-300">/</span>
      {makeHref ? (
        <Link href={makeHref} className="no-underline hover:text-ink">
          {make}
        </Link>
      ) : (
        <span>{make}</span>
      )}
    </nav>
  );
}
