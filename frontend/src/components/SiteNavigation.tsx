"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { strings } from "@/strings";

export function SiteNavigation() {
  const texts = strings.siteNavigation;
  return (
    <header>
      <nav aria-label={texts.label} className="flex h-9 items-center justify-between text-sm">
        <NavigationLink href="/" className="font-semibold text-ink">
          {strings.title}
        </NavigationLink>
        <NavigationLink
          href="/methodology"
          className="text-ink-secondary hover:text-ink aria-[current=page]:text-ink"
        >
          {texts.methodology}
        </NavigationLink>
      </nav>
    </header>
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
