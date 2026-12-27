import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { SiteNavigation } from "@/components/layout/SiteNavigation";
import { VisitCounter } from "@/components/layout/VisitCounter";
import { siteUrl } from "@/lib/site";
import { strings } from "@/strings";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    template: `%s | ${strings.title}`,
    default: strings.title,
  },
  description: strings.description,
  verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const htmlClassName = `${inter.className} bg-neutral-50`;
  return (
    <html lang="en" className={htmlClassName}>
      <body className="mx-auto max-w-6xl overflow-x-clip px-4 pb-4 text-ink">
        <SiteNavigation />
        {children}
        <footer className="mt-8 text-sm">
          <a href="https://andmed.eesti.ee/datasets/maismaasoidukite-tehnoulevaatused-eestis">
            {strings.source}
          </a>
        </footer>
        <VisitCounter />
      </body>
    </html>
  );
}
