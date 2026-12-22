"use client";

import { useEffect, useState } from "react";
import { strings } from "@/strings";

export function CopyLinkButton({ href, disabled }: { href: string; disabled: boolean }) {
  const texts = strings.compare;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    const address = new URL(href, window.location.origin);
    await navigator.clipboard.writeText(address.href);
    setCopied(true);
  }

  return (
    <button
      type="button"
      onClick={copy}
      disabled={disabled}
      className="h-10 w-28 cursor-pointer rounded-full border border-neutral-200 bg-white text-sm font-medium transition outline-none hover:border-neutral-300 focus-visible:ring-2 focus-visible:ring-chart-model disabled:cursor-default disabled:text-neutral-400"
    >
      <span aria-live="polite">{copied ? texts.copied : texts.copyLink}</span>
    </button>
  );
}
