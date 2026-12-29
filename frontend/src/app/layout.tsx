import type { Metadata } from "next";
import { Archivo, Inter } from "next/font/google";
import { SiteNavigation } from "@/components/layout/SiteNavigation";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { VisitCounter } from "@/components/layout/VisitCounter";
import { siteUrl } from "@/lib/site";
import { strings } from "@/strings";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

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
  const htmlClassName = `${inter.className} ${archivo.variable} bg-neutral-50`;
  return (
    <html lang="en" className={htmlClassName}>
      <body className="mx-auto max-w-6xl overflow-x-clip px-4 pb-4 text-ink">
        <SmoothScroll />
        <SiteNavigation />
        {children}
        <footer className="mt-12 text-sm">
          <a href="https://andmed.eesti.ee/datasets/maismaasoidukite-tehnoulevaatused-eestis">
            {strings.source}
          </a>
        </footer>
        <VisitCounter />
      </body>
    </html>
  );
}
