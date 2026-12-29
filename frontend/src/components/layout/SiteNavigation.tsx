"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { NavigationSearch } from "@/components/search/NavigationSearch";
import { useSearchModels } from "@/hooks/useSearchModels";
import { compareHrefFrom } from "@/lib/compare/compare";
import { cn } from "@/lib/utils";
import { strings } from "@/strings";

export function SiteNavigation() {
  const texts = strings.siteNavigation;
  const pathname = usePathname();
  const onHomePage = pathname === "/";
  const searchModels = useSearchModels();
  return (
    <header className="site-header">
      <nav aria-label={texts.label} className="relative z-60 flex h-16 items-center justify-between text-sm max-[359px]:text-[13px] sm:h-20 sm:text-base">
        <NavigationLink href="/" className="display text-base whitespace-nowrap text-ink max-[359px]:text-sm sm:text-xl">
          {strings.title}
        </NavigationLink>
        <div className="flex items-center gap-3 max-[359px]:gap-2 sm:gap-6">
          {!onHomePage && <NavigationSearch key={pathname} searchModels={searchModels} />}
          <PageLink href={compareHrefFrom(pathname)}>{texts.compare}</PageLink>
          <PageLink href="/methodology">{texts.methodology}</PageLink>
        </div>
      </nav>
    </header>
  );
}

function PageLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <NavigationLink
      href={href}
      className="text-ink-secondary hover:text-ink aria-[current=page]:text-ink"
    >
      {children}
    </NavigationLink>
  );
}

type NavigationLinkProps = {
  href: string;
  className: string;
  children: ReactNode;
};

function NavigationLink({ href, className, children }: NavigationLinkProps) {
  const pathname = usePathname();
  const current = pathname === href ? "page" : undefined;
  return (
    <Link href={href} aria-current={current} className={cn("py-2 no-underline", className)}>
      {children}
    </Link>
  );
}
